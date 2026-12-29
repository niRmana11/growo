import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { Navbar } from '../components/layout/Navbar.jsx';
import { chatWithCoach } from '../services/aiService.js';
import { Send, User, ArrowLeft, Sparkles } from 'lucide-react';
import { UpgradeModal } from '../components/common/UpgradeModal.jsx';

const QUICK_PROMPTS = [
  'Which habit am I slipping on this week?',
  'How do I protect my longest streak?',
  'Give me a focused 7-day plan for my coding habits',
];

const MAX_MESSAGE_LENGTH = 500;
import agentWhite from '../assets/brand/agent/agent-white.svg';
import agentThinking from '../assets/brand/agent/agent-thinking.svg';
import agentTalking from '../assets/brand/agent/agent-talking.svg';
import agentHappy from '../assets/brand/agent/agent-happy.svg';
import agentSleeping from '../assets/brand/agent/agent-sleeping.svg';

export function Coach() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Starting message from the Coach
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'coach',
      text: `Hi ${user?.name || 'there'}! I'm your GrowO Coach. I've been analyzing your habit logs. What would you like to focus on today?`,
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGated, setIsGated] = useState(false);
  const [gatedMessage, setGatedMessage] = useState('');
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // automatically put the cursor back in the input box when AI finishes typing
  useEffect(() => {
    if (!isLoading && !isGated && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isLoading, isGated]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const sendMessageText = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading || isGated) return;

    const userMessage = { id: Date.now(), sender: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await chatWithCoach(userMessage.text);

      if (response.isGated) {
        setIsGated(true);
        setGatedMessage(response.message);
      } else {
        const coachMessage = { id: Date.now() + 1, sender: 'coach', text: response.data };
        setMessages((prev) => [...prev, coachMessage]);
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage = {
        id: Date.now() + 1,
        sender: 'coach',
        text: 'Sorry, I am having trouble connecting to my servers right now.',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    await sendMessageText(input);
  };

  return (
    <div className="min-h-screen bg-brand-paper dark:bg-ink-950 flex flex-col transition-colors">
      <Navbar user={user} onLogout={handleLogout} />

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col h-[calc(100vh-80px)]">
        <div className="bg-white dark:bg-ink-900 border border-gray-200 dark:border-ink-700 rounded-2xl shadow-sm flex flex-col flex-1 overflow-hidden relative transition-colors">
          {/* Chat Header */}
          <div className="bg-gradient-to-r from-brand-forest to-brand-green p-4 flex items-center gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-white/10 hover:bg-white/20 p-2 rounded-full backdrop-blur-sm transition-colors text-white flex-shrink-0 mr-1"
              title="Back to Dashboard"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <img
              src={agentWhite}
              alt="GrowO Coach"
              className="w-11 h-11 object-contain flex-shrink-0"
            />
            <div>
              <h2 className="text-white font-bold text-lg leading-tight">GrowO Coach</h2>
              <p className="text-growo-100 text-xs font-medium">
                {isGated
                  ? 'Resting until you upgrade to Pro'
                  : isLoading
                    ? 'Thinking about your habits...'
                    : 'Powered by Google Gemini'}
              </p>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-gray-50/50 dark:bg-ink-950/60">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`flex gap-3 max-w-[80%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  {msg.sender === 'user' ? (
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-brand-forest flex items-center justify-center">
                      <User size={18} className="text-white" />
                    </div>
                  ) : (
                    <img
                      src={msg.id === 1 ? agentHappy : agentTalking}
                      alt="GrowO Coach"
                      className="flex-shrink-0 w-11 h-11 object-contain"
                    />
                  )}
                  <div
                    className={`p-4 rounded-2xl ${
                      msg.sender === 'user'
                        ? 'bg-brand-green text-white rounded-tr-sm'
                        : 'bg-white dark:bg-ink-800 border border-gray-100 dark:border-ink-700 shadow-sm text-brand-ink dark:text-slate-100 rounded-tl-sm'
                    }`}
                  >
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                  </div>
                </div>
              </div>
            ))}

            {/* Loading typing indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex gap-3 max-w-[80%]">
                  <img
                    src={agentThinking}
                    alt="GrowO Coach thinking"
                    className="flex-shrink-0 w-11 h-11 object-contain"
                  />
                  <div className="p-4 rounded-2xl bg-white dark:bg-ink-800 border border-gray-100 dark:border-ink-700 shadow-sm rounded-tl-sm flex gap-1.5 items-center h-12">
                    <div
                      className="w-2 h-2 bg-brand-green rounded-full animate-bounce"
                      style={{ animationDelay: '0ms' }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-brand-green rounded-full animate-bounce"
                      style={{ animationDelay: '150ms' }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-brand-green rounded-full animate-bounce"
                      style={{ animationDelay: '300ms' }}
                    ></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Gated Lock Screen Overlay */}
          {isGated && (
            <div className="absolute inset-0 bg-white/60 dark:bg-ink-950/70 backdrop-blur-md flex flex-col items-center justify-center z-20">
              <div className="bg-white dark:bg-ink-900 p-8 rounded-2xl shadow-xl text-center max-w-md border border-growo-200 dark:border-ink-700 mx-4">
                <img
                  src={agentSleeping}
                  alt="GrowO Coach resting"
                  className="w-20 h-20 object-contain mx-auto mb-4"
                />
                <h3 className="text-xl font-bold text-brand-ink dark:text-slate-50 mb-2">
                  Conversation Limit Reached
                </h3>
                <p className="text-brand-gray dark:text-slate-400 mb-6">{gatedMessage}</p>
                <button
                  onClick={() => setIsUpgradeOpen(true)}
                  className="w-full bg-gradient-to-r from-brand-forest to-brand-green text-white font-bold py-3 px-6 rounded-xl hover:opacity-90 transition-opacity shadow-md hover:shadow-lg"
                >
                  Upgrade to Pro
                </button>
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="p-4 bg-white dark:bg-ink-900 border-t border-gray-100 dark:border-ink-700">
            {/* Developer Quick-Prompt Starter Chips (shown before first user message) */}
            {messages.length === 1 && !isGated && (
              <div className="mb-3 flex flex-wrap gap-2">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessageText(prompt)}
                    disabled={isLoading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-growo-50 dark:bg-ink-800 hover:bg-growo-100 dark:hover:bg-brand-green/15 text-brand-forest dark:text-brand-lime border border-growo-200 dark:border-ink-700 hover:border-brand-green/50 transition-colors disabled:opacity-50"
                  >
                    <Sparkles className="w-3 h-3 shrink-0" />
                    <span>{prompt}</span>
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={handleSend} className="flex gap-2 relative">
              <input
                ref={inputRef}
                type="text"
                value={input}
                maxLength={MAX_MESSAGE_LENGTH}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask your coach anything..."
                disabled={isLoading || isGated}
                className="flex-1 px-4 py-3 bg-gray-50 dark:bg-ink-800 border border-gray-200 dark:border-ink-700 text-brand-ink dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-green focus:bg-white dark:focus:bg-ink-800 transition-colors disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading || isGated}
                aria-label="Send message"
                className="bg-brand-green text-white px-5 rounded-xl hover:bg-brand-forest transition-colors disabled:opacity-50 flex items-center justify-center"
              >
                <Send size={20} />
              </button>
            </form>

            <div className="mt-1.5 flex justify-end">
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  input.length >= MAX_MESSAGE_LENGTH - 50
                    ? 'text-amber-500'
                    : 'text-brand-gray dark:text-slate-500'
                }`}
              >
                {input.length}/{MAX_MESSAGE_LENGTH}
              </span>
            </div>
          </div>
        </div>
      </main>
      <UpgradeModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        featureName="Unlimited AI Growth Coaching"
      />
    </div>
  );
}
