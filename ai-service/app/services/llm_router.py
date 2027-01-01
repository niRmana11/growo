import asyncio
import logging
import time
from typing import Any

import httpx
from google import genai
from google.genai import types
from google.genai.errors import APIError as GeminiAPIError
from groq import AsyncGroq, GroqError

from app.core.config import Settings
from app.schemas.ai import LLMResult, LLMTelemetry

logger = logging.getLogger("growo.ai.router")


class LLMUnavailableError(RuntimeError):
    """Raised when all configured LLM providers fail or none are configured."""


class LLMRouter:
    """Routes LLM calls to Gemini first and falls back to Groq on transient errors."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    async def _call_gemini(
        self,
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
                model=self.settings.gemini_model,
                contents=user_prompt,
                config=config,
            )
            return (response.text or "").strip()

        text = await asyncio.to_thread(_sync_call)
        if not text:
            raise ValueError("Gemini returned an empty response")
        return text

    async def _call_groq(
        self,
        system_prompt: str,
        user_prompt: str,
        json_mode: bool = False,
    ) -> str:
        """Call Groq asynchronously using AsyncGroq."""
        client = AsyncGroq(api_key=self.settings.groq_api_key)
        kwargs: dict[str, Any] = {
            "model": self.settings.groq_model,
            "temperature": 0.4,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
        }
        if json_mode:
            kwargs["response_format"] = {"type": "json_object"}

        completion = await client.chat.completions.create(**kwargs)
        text = (completion.choices[0].message.content or "").strip()
        if not text:
            raise ValueError("Groq returned an empty response")
        return text

    async def generate(
        self,
        system_prompt: str,
        user_prompt: str,
        json_mode: bool = False,
    ) -> LLMResult:
        """Try primary provider (Gemini), then automatically fall back to Groq if needed."""
        errors: list[str] = []
        attempted_primary = False

        # 1. Try Primary Provider: Google Gemini
        if self.settings.gemini_api_key:
            attempted_primary = True
            start = time.perf_counter()
            try:
                text = await self._call_gemini(system_prompt, user_prompt, json_mode=json_mode)
                latency_ms = int((time.perf_counter() - start) * 1000)
                logger.info(
                    "LLM response succeeded | provider=gemini model=%s latency_ms=%d",
                    self.settings.gemini_model,
                    latency_ms,
                )
                return LLMResult(
                    text=text,
                    telemetry=LLMTelemetry(
                        provider="gemini",
                        model=self.settings.gemini_model,
                        latency_ms=latency_ms,
                        used_fallback=False,
                    ),
                )
            except (GeminiAPIError, httpx.HTTPError, ValueError, TimeoutError, OSError) as exc:
                logger.warning("Primary provider (gemini) failed: %s", exc)
                errors.append(f"gemini: {exc}")

        # 2. Try Fallback Provider: Groq
        if self.settings.groq_api_key:
            start = time.perf_counter()
            try:
                text = await self._call_groq(system_prompt, user_prompt, json_mode=json_mode)
                latency_ms = int((time.perf_counter() - start) * 1000)
                logger.info(
                    "LLM response succeeded | provider=groq model=%s latency_ms=%d fallback=%s",
                    self.settings.groq_model,
                    latency_ms,
                    attempted_primary,
                )
                return LLMResult(
                    text=text,
                    telemetry=LLMTelemetry(
                        provider="groq",
                        model=self.settings.groq_model,
                        latency_ms=latency_ms,
                        used_fallback=attempted_primary,
                    ),
                )
            except (GroqError, httpx.HTTPError, ValueError, TimeoutError, OSError) as exc:
                logger.error("Fallback provider (groq) failed: %s", exc)
                errors.append(f"groq: {exc}")

        detail = "; ".join(errors) if errors else "No LLM API keys configured"
        raise LLMUnavailableError(f"All LLM providers failed ({detail})")
