import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Maximize2,
  Mic,
  Plus,
  Send,
  X,
  GraduationCap,
  Calculator,
  Award,
  Calendar,
} from "lucide-react";
import { useChatWidget } from "../../hooks/ChatWidgetContext";
import { useChatSession } from "../../hooks/useChatSession";
import { useLanguage } from "../../i18n/LanguageProvider";
import { OutboxStatus } from "../../offline/Outbox";
import { MessageThread } from "./MessageThread";
import { updateConversation } from "../../lib/api";
import { getDeviceId, getDeviceSecret } from "../../lib/device";
import { fetchCollegeConfig, FALLBACK_COLLEGE_CONFIG } from "../../lib/collegeApi";

const QUICK_FLOWS = [
  { label: "Admissions", icon: GraduationCap, prompt: 'Please start the "admission-guide" guided flow for me.' },
  { label: "Fee Calc", icon: Calculator, prompt: 'Please start the "fee-calculator" guided flow for me.' },
  { label: "Scholarships", icon: Award, prompt: 'Please start the "scholarship-finder" guided flow for me.' },
  { label: "Campus Visit", icon: Calendar, prompt: 'Please start the "campus-visit-booking" guided flow for me.' },
];

const STARTERS = [
  { label: "Compare B.Tech, BCA & MBA programs", prompt: "Show me all UG and PG programs with tuition fees and placements" },
  { label: "Calculate fees with hostel & scholarship", prompt: "Calculate my first year B.Tech CSE/AI fees including hostel and mess" },
  { label: "Check scholarship eligibility", prompt: "Check which college and government scholarships I qualify for" },
  { label: "Hostel, mess & campus transport info", prompt: "Tell me about hostel facilities, mess charges, and campus bus routes" },
];

function stripHtml(str) {
  if (!str) return "";
  return String(str).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

export default function FloatingChatPanel() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { isOpen, closeChat, pendingIntent, clearPendingIntent } = useChatWidget();

  const [college, setCollege] = useState(FALLBACK_COLLEGE_CONFIG);
  const [input, setInput] = useState("");
  const [localMessages, setLocalMessages] = useState([]);
  const inputRef = useRef(null);
  const lastConvSaveRef = useRef({ id: null, count: 0 });

  useEffect(() => {
    fetchCollegeConfig().then(setCollege).catch(() => {});
  }, []);

  const {
    status,
    isOnline,
    isConnected,
    isProcessing,
    transcript,
    conversationId,
    connect,
    disconnect,
    sendOrQueue,
    changeLanguage,
  } = useChatSession();

  useEffect(() => {
    if (!isOnline) return;
    if (!isConnected && status !== "connecting") {
      connect({ language: language.code, config: { skipGreeting: true } });
    }
  }, [isOnline, isConnected, status, connect, language.code]);

  const firstLangRef = useRef(language.code);
  useEffect(() => {
    if (firstLangRef.current === language.code) return;
    firstLangRef.current = language.code;
    changeLanguage(language.code);
  }, [language.code, changeLanguage]);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 140);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") closeChat();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeChat]);

  const handleSend = useCallback(
    async (text) => {
      const trimmed = String(text || "").trim();
      if (!trimmed) return;

      if (isOnline && !isConnected && status !== "connecting") {
        await connect({ language: language.code, config: { skipGreeting: true } });
      }

      const result = await sendOrQueue(trimmed, language.code);
      if (result.state === "queued") {
        setLocalMessages((prev) => [
          ...prev,
          {
            key: result.clientItemId,
            speaker: "user",
            text: trimmed,
            isFinal: true,
            syncStatus: OutboxStatus.PENDING,
            timestamp: Date.now(),
          },
        ]);
      }
    },
    [isOnline, isConnected, status, connect, sendOrQueue, language.code]
  );

  const handledNonceRef = useRef(null);
  useEffect(() => {
    if (!isOpen || !pendingIntent || !isConnected) return;
    if (handledNonceRef.current === pendingIntent.nonce) return;
    handledNonceRef.current = pendingIntent.nonce;

    const msg = pendingIntent.flow
      ? `Please start the "${pendingIntent.flow}" guided flow for me.`
      : pendingIntent.prompt;
    clearPendingIntent();
    if (msg) {
      handleSend(msg);
    }
  }, [isOpen, pendingIntent, isConnected, clearPendingIntent, handleSend]);

  const messages = useMemo(() => {
    const fromSocket = transcript
      .filter(
        (t) =>
          t.speaker === "user" ||
          t.speaker === "agent" ||
          t.speaker === "assistant" ||
          t.type === "tool_call"
      )
      .map((t, i) => ({ ...t, key: `p-${i}-${t.timestamp || 0}` }));
    return [...fromSocket, ...localMessages];
  }, [transcript, localMessages]);

  useEffect(() => {
    if (!conversationId || messages.length === 0) return;
    if (
      lastConvSaveRef.current.id === conversationId &&
      lastConvSaveRef.current.count === messages.length
    ) {
      return;
    }
    lastConvSaveRef.current = { id: conversationId, count: messages.length };

    const firstUser = messages.find((m) => m.speaker === "user" && m.text);
    const lastMsg = messages[messages.length - 1];
    const title = stripHtml(firstUser?.text || "Admissions Chat").slice(0, 50);
    const lastMessage = stripHtml(lastMsg?.text || "").slice(0, 60);

    updateConversation(getDeviceId(), getDeviceSecret(), conversationId, {
      title,
      lastMessage,
      language: language.code,
      read: true,
    }).catch(() => {});
  }, [conversationId, messages, language.code]);

  const handleResetChat = useCallback(() => {
    disconnect();
    setLocalMessages([]);
    if (isOnline) {
      connect({ language: language.code, config: { skipGreeting: true } });
    }
  }, [disconnect, isOnline, connect, language.code]);

  const handleExpand = useCallback(() => {
    closeChat();
    navigate(conversationId ? `/chat/${conversationId}` : "/chat");
  }, [closeChat, navigate, conversationId]);

  const submitInput = (e) => {
    e?.preventDefault();
    if (!input.trim()) return;
    handleSend(input);
    setInput("");
  };

  if (!isOpen) return null;

  const isThinking =
    isProcessing ||
    (status === "ready" && transcript.length > 0 && !transcript[transcript.length - 1]?.isFinal);

  return (
    <section
      role="dialog"
      aria-modal="false"
      aria-label="Admissions Chat Assistant"
      className="fixed bottom-24 right-3 left-3 sm:left-auto sm:right-6 md:bottom-24 z-[80] flex h-[min(600px,78vh)] w-auto sm:w-[410px] flex-col overflow-hidden rounded-2xl border border-line bg-paper shadow-2xl animate-slide-up"
    >
      {/* Header */}
      <div className="bg-[#123163] px-4 py-3 text-white">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/15 text-amber-300">
              <GraduationCap size={18} />
              <span
                className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#123163] ${
                  isOnline ? "bg-emerald-400" : "bg-amber-400"
                }`}
              />
            </div>
            <div className="min-w-0">
              <div className="truncate font-display text-sm font-bold leading-tight">
                {college.shortName || "HITM"} Admissions Desk
              </div>
              <div className="text-[11px] text-slate-300">
                {!isOnline
                  ? "Offline — messages queued"
                  : isConnected
                    ? "Online · Courses, Fees & Scholarships"
                    : "Connecting…"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleResetChat}
              title="New chat"
              aria-label="Start new chat"
              className="grid h-8 w-8 place-items-center rounded-lg text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              <Plus size={16} />
            </button>
            <button
              type="button"
              onClick={handleExpand}
              title="Expand to full chat"
              aria-label="Expand to full screen chat"
              className="grid h-8 w-8 place-items-center rounded-lg text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              <Maximize2 size={15} />
            </button>
            <button
              type="button"
              onClick={closeChat}
              title="Close chat"
              aria-label="Close chat popup"
              className="grid h-8 w-8 place-items-center rounded-lg text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
          {QUICK_FLOWS.map((flow) => {
            const Icon = flow.icon;
            return (
              <button
                key={flow.label}
                type="button"
                onClick={() => handleSend(flow.prompt)}
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white transition hover:bg-white hover:text-[#123163]"
              >
                <Icon size={11} />
                <span>{flow.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Messages / Empty State */}
      <MessageThread
        messages={messages}
        isThinking={isThinking}
        languageCode={language.code}
        onSend={handleSend}
        compact
        emptyState={
          <div className="flex w-full flex-col items-center text-center">
            <div className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-[#123163] text-amber-300">
              <GraduationCap size={20} />
            </div>
            <h3 className="font-display text-base font-bold text-ink">
              {college.shortName || "College"} Admissions Helpdesk
            </h3>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-3">
              Ask about courses, calculate tuition and hostel fees, check scholarships, or schedule a visit.
            </p>

            <div className="mt-4 w-full space-y-2">
              {STARTERS.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => handleSend(s.prompt)}
                  className="flex w-full items-center justify-between rounded-xl border border-line bg-white px-3 py-2.5 text-left text-xs font-medium text-ink-2 transition hover:border-[#123163] hover:text-[#123163]"
                >
                  <span>{s.label}</span>
                  <span className="text-ink-3">→</span>
                </button>
              ))}
            </div>
          </div>
        }
      />

      {/* Composer */}
      <form onSubmit={submitInput} className="border-t border-line bg-white p-2.5">
        <div className="flex items-end gap-1.5 rounded-xl border border-line bg-paper p-1.5 pl-3 focus-within:border-[#123163] focus-within:bg-white">
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submitInput();
              }
            }}
            placeholder="Ask about fees, courses, scholarships…"
            className="max-h-24 min-h-[34px] flex-1 resize-none border-0 bg-transparent py-1.5 text-xs text-ink placeholder:text-ink-3 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              closeChat();
              navigate("/voice");
            }}
            title="Switch to Voice"
            aria-label="Open Voice Assistant"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-ink-3 transition hover:bg-paper-2 hover:text-[#123163]"
          >
            <Mic size={15} />
          </button>
          <button
            type="submit"
            disabled={!input.trim()}
            aria-label="Send chat message"
            className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg transition ${
              input.trim()
                ? "bg-[#123163] text-white hover:bg-[#1B458B]"
                : "bg-paper-3 text-ink-4 cursor-not-allowed"
            }`}
          >
            <Send size={14} />
          </button>
        </div>
      </form>
    </section>
  );
}
