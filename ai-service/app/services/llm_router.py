import asyncio
import logging
import re
import time
from typing import Any, Literal

import httpx
from google import genai
from google.genai import types
from google.genai.errors import APIError as GeminiAPIError
from groq import AsyncGroq, GroqError

from app.core.config import Settings
from app.schemas.ai import LLMResult, LLMTelemetry

logger = logging.getLogger("growo.ai.router")

ProviderName = Literal["gemini", "groq"]
THINK_TAG_PATTERN = re.compile(r"<think>.*?</think>", flags=re.DOTALL)


class LLMUnavailableError(RuntimeError):
    """Raised when every model in the configured fallback chain fails."""


def _clean_model_output(raw_text: str | None) -> str:
    """Strip reasoning <think> tags (from reasoning backups like Qwen) and outer whitespace."""
    if not raw_text:
        return ""
    return THINK_TAG_PATTERN.sub("", raw_text).strip()


class LLMRouter:
    """Routes LLM calls through an ordered multi-provider, multi-model fallback chain."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    def build_candidate_chain(self) -> list[tuple[ProviderName, str]]:
        """Build ordered list of (provider, model) pairs from configured API keys and chains."""
        candidates: list[tuple[ProviderName, str]] = []
        if self.settings.gemini_api_key:
            candidates.extend(("gemini", model) for model in self.settings.gemini_model_chain)
        if self.settings.groq_api_key:
            candidates.extend(("groq", model) for model in self.settings.groq_model_chain)
        return candidates

    async def _call_gemini(
        self,
        model: str,
        system_prompt: str,
        user_prompt: str,
        json_mode: bool = False,
    ) -> str:
        """Call Google Gemini inside a worker thread so FastAPI's event loop never blocks."""

        def _sync_call() -> str:
            client = genai.Client(api_key=self.settings.gemini_api_key)
            config = types.GenerateContentConfig(
                system_instruction=system_prompt,
                temperature=0.4,
                response_mime_type="application/json" if json_mode else None,
            )
            response = client.models.generate_content(
                model=model,
                contents=user_prompt,
                config=config,
            )
            return _clean_model_output(response.text)

        text = await asyncio.to_thread(_sync_call)
        if not text:
            raise ValueError(f"Gemini ({model}) returned an empty response")
        return text

    async def _call_groq(
        self,
        model: str,
        system_prompt: str,
        user_prompt: str,
        json_mode: bool = False,
    ) -> str:
        """Call Groq asynchronously using AsyncGroq."""
        client = AsyncGroq(api_key=self.settings.groq_api_key)
        kwargs: dict[str, Any] = {
            "model": model,
            "temperature": 0.4,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
        }
        if json_mode:
            kwargs["response_format"] = {"type": "json_object"}

        completion = await client.chat.completions.create(**kwargs)
        text = _clean_model_output(completion.choices[0].message.content)
        if not text:
            raise ValueError(f"Groq ({model}) returned an empty response")
        return text

    async def generate(
        self,
        system_prompt: str,
        user_prompt: str,
        json_mode: bool = False,
    ) -> LLMResult:
        """Try each configured (provider, model) candidate in priority order until one succeeds."""
        candidates = self.build_candidate_chain()
        if not candidates:
            raise LLMUnavailableError("All LLM providers failed (No LLM API keys configured)")

        errors: list[str] = []

        for attempt, (provider, model) in enumerate(candidates, start=1):
            start = time.perf_counter()
            try:
                if provider == "gemini":
                    text = await self._call_gemini(
                        model, system_prompt, user_prompt, json_mode=json_mode
                    )
                else:
                    text = await self._call_groq(
                        model, system_prompt, user_prompt, json_mode=json_mode
                    )

                latency_ms = int((time.perf_counter() - start) * 1000)
                used_fallback = attempt > 1
                logger.info(
                    "LLM response succeeded | provider=%s model=%s attempt=%d "
                    "latency_ms=%d fallback=%s",
                    provider,
                    model,
                    attempt,
                    latency_ms,
                    used_fallback,
                )
                return LLMResult(
                    text=text,
                    telemetry=LLMTelemetry(
                        provider=provider,
                        model=model,
                        latency_ms=latency_ms,
                        used_fallback=used_fallback,
                        attempts=attempt,
                    ),
                )
            except (
                GeminiAPIError,
                GroqError,
                httpx.HTTPError,
                ValueError,
                TimeoutError,
                OSError,
            ) as exc:
                logger.warning(
                    "LLM attempt %d failed | provider=%s model=%s error=%s",
                    attempt,
                    provider,
                    model,
                    exc,
                )
                errors.append(f"{provider}:{model}: {exc}")

        raise LLMUnavailableError(f"All LLM providers failed ({'; '.join(errors)})")
