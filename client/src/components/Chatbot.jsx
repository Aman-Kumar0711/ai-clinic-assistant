import { useState, useRef, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';

const STORAGE_KEY = 'clinic_chat_messages';
const MAX_STORED_MESSAGES = 20;
const MAX_INPUT_LENGTH = 500;

const INITIAL_GREETING = {
  role: 'assistant',
  content: "Hi! I'm the assistant for Sunrise Family Clinic. I can answer questions about our hours, services, location, and help you book an appointment. How can I help you today?",
};

const QUICK_REPLIES_START = [
  "What are your hours?",
  "What services do you offer?",
  "Where are you located?",
  "I want to book an appointment",
];

const QUICK_REPLIES_AFTER_BOOK = ["What are your hours?", "Where are you located?"];
const QUICK_REPLIES_AFTER_INFO = ["Book an appointment", "What services do you offer?"];

function wantsToBook(text) {
  const t = text.toLowerCase();
  return /book|appointment|schedule|reserve|slot|available time/i.test(t);
}

/** Local fallback when Gemini API fails (quota, network, etc.) – answers common questions. */
function getLocalFallbackReply(userMessage) {
  const t = userMessage.toLowerCase().trim();
  if (/hour|time|open|when|close|weekend/i.test(t)) {
    return "We're open 9 AM – 6 PM, Monday to Friday. We're closed on weekends. Would you like to book an appointment?";
  }
  if (/service|offer|what do you do|vaccination|blood test|consultation|child/i.test(t)) {
    return "We offer:\n\n• General consultation\n• Child care\n• Vaccinations\n• Blood tests\n\nWould you like to book a visit?";
  }
  if (/where|location|address|find|directions/i.test(t)) {
    return "We're at 123 Health Street, Suite 100. Phone: (555) 123-4567. You can also use the Book Appointment link to get in touch.";
  }
  if (/contact|phone|email|call/i.test(t)) {
    return "You can reach us at (555) 123-4567 or email contact@sunriseclinic.demo. We're here Mon–Fri, 9 AM – 6 PM.";
  }
  if (/hi|hello|hey|good morning|good afternoon/i.test(t) && t.length < 30) {
    return "Hello! How can I help you today? I can tell you about our hours, services, location, or help you book an appointment.";
  }
  return null;
}

function getContextualReplies(messages) {
  if (messages.length <= 1) return QUICK_REPLIES_START;
  const lastBot = [...messages].reverse().find((m) => m.role === 'assistant');
  if (!lastBot) return QUICK_REPLIES_START;
  const c = (lastBot.content || '').toLowerCase();
  if (c.includes('slot') || c.includes('book') || c.includes('appointment')) return QUICK_REPLIES_AFTER_BOOK;
  return QUICK_REPLIES_AFTER_INFO;
}

export default function Chatbot() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    return [INITIAL_GREETING];
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(scrollToBottom, [messages, loading]);

  useEffect(() => {
    if (messages.length === 0) return;
    try {
      const toStore = messages.slice(-MAX_STORED_MESSAGES);
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
    } catch (_) {}
  }, [messages]);

  if (location.pathname === '/admin') return null;

  const clearChat = () => {
    setMessages([INITIAL_GREETING]);
    setError(null);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const sendMessage = async (text) => {
    const userMessage = text.trim().slice(0, MAX_INPUT_LENGTH);
    if (!userMessage) return;
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setInput('');
    setLoading(true);
    setError(null);

    if (wantsToBook(userMessage)) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: "We have slots available on weekdays (9 AM – 6 PM).\n\n• Morning: 9:00, 9:30, 10:00, 10:30, 11:00, 11:30\n• Afternoon: 2:00, 2:30, 3:00, 3:30, 4:00, 4:30, 5:00\n\nUse the button below to open the booking form.",
          showBookButton: true,
        },
      ]);
      setLoading(false);
      return;
    }

    try {
      const history = [...messages, { role: 'user', content: userMessage }].map(
        ({ role, content }) => ({ role, content: content || '' })
      );
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error?.message || 'Chat failed');
      setMessages((prev) => [...prev, { role: 'assistant', content: data.message }]);
    } catch (err) {
      const localReply = getLocalFallbackReply(userMessage);
      if (localReply) {
        setMessages((prev) => [...prev, { role: 'assistant', content: localReply }]);
        setError(null);
      } else {
        setError(err.message?.slice(0, 80) || 'Connection failed');
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: "I'm having trouble connecting right now (the AI service may be busy). For common questions: we're open Mon–Fri 9 AM–6 PM; we offer general consultation, child care, vaccinations, and blood tests; we're at 123 Health Street. Call (555) 123-4567 or use the Contact page to book.",
            isError: true,
          },
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const contextualReplies = getContextualReplies(messages);
  const showQuickReplies = !loading && messages.length >= 1 && messages.length <= 8;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {open && (
        <div
          className="absolute bottom-14 right-0 w-[380px] max-w-[calc(100vw-2rem)] h-[520px] max-h-[75vh] flex flex-col rounded-2xl bg-white border border-clinic-200 shadow-2xl overflow-hidden"
          style={{ animation: 'chatPanelIn 0.25s ease-out' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-clinic-600 to-clinic-700 text-white shrink-0">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-sm">🏥</span>
              <div>
                <span className="font-semibold block">Sunrise Family Clinic</span>
                <span className="text-xs text-clinic-100">Online assistant</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearChat}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-white/20 transition text-sm font-medium"
                title="Start new chat"
                aria-label="Start new chat"
              >
                <span aria-hidden>✏️</span>
                <span>New chat</span>
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-2 rounded-lg hover:bg-white/15 transition"
                aria-label="Close chat"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50 to-white">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                style={{ animation: 'messageIn 0.2s ease-out' }}
              >
                {m.role === 'assistant' && (
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-clinic-100 text-clinic-600 text-xs mt-0.5">
                    🏥
                  </span>
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 ${
                    m.role === 'user'
                      ? 'bg-clinic-600 text-white rounded-br-md'
                      : m.isError
                        ? 'bg-amber-50 border border-amber-200 text-amber-900 rounded-bl-md'
                        : 'bg-white border border-clinic-100 text-gray-800 rounded-bl-md shadow-sm'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">{m.content}</p>
                  {m.showBookButton && (
                    <Link
                      to="/contact"
                      className="mt-3 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-clinic-600 text-white text-sm font-medium hover:bg-clinic-700 transition"
                      onClick={() => setOpen(false)}
                    >
                      Book Appointment →
                    </Link>
                  )}
                </div>
                {m.role === 'user' && (
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-clinic-500 text-white text-xs font-medium mt-0.5" title="You">
                    U
                  </span>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex gap-2 justify-start">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-clinic-100 text-clinic-600 text-xs">
                  🏥
                </span>
                <div className="rounded-2xl rounded-bl-md px-4 py-3 bg-white border border-clinic-100 shadow-sm">
                  <span className="inline-flex gap-1.5">
                    <span className="w-2 h-2 bg-clinic-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-clinic-400 rounded-full animate-bounce" style={{ animationDelay: '120ms' }} />
                    <span className="w-2 h-2 bg-clinic-400 rounded-full animate-bounce" style={{ animationDelay: '240ms' }} />
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick replies */}
          {showQuickReplies && (
            <div className="px-4 pb-2 flex flex-wrap gap-2 shrink-0">
              {contextualReplies.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="text-xs px-3 py-2 rounded-full border border-clinic-200 text-clinic-700 hover:bg-clinic-50 hover:border-clinic-300 transition"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form onSubmit={handleSubmit} className="p-3 border-t border-clinic-100 bg-white shrink-0">
            {error && (
              <p className="text-xs text-amber-600 mb-2">Connection issue. You can try again.</p>
            )}
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value.slice(0, MAX_INPUT_LENGTH))}
                placeholder="Type your message..."
                maxLength={MAX_INPUT_LENGTH}
                disabled={loading}
                className="flex-1 px-3 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-clinic-500 focus:border-clinic-500 text-sm disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="px-4 py-2.5 rounded-xl bg-clinic-600 text-white font-medium hover:bg-clinic-700 disabled:opacity-50 transition text-sm shrink-0"
              >
                Send
              </button>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <Link
                to="/contact"
                onClick={() => setOpen(false)}
                className="text-xs text-clinic-600 hover:underline"
              >
                Book Appointment →
              </Link>
              {input.length > 400 && (
                <span className="text-xs text-gray-400">{input.length}/{MAX_INPUT_LENGTH}</span>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Toggle button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-14 h-14 rounded-full bg-clinic-600 text-white shadow-lg hover:bg-clinic-700 hover:scale-105 active:scale-95 transition flex items-center justify-center text-2xl"
        aria-label={open ? 'Close chat' : 'Open chat'}
      >
        {open ? '✕' : '💬'}
      </button>

      <style>{`
        @keyframes chatPanelIn {
          from { opacity: 0; transform: translateY(12px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes messageIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
