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
import { Logo } from "../ui/Logo";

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
      className="fixed bottom-24 right-3 left-3 sm:left-auto sm:right-6 md:bottom-24 z-[80] flex h-[min(590px,78vh)] w-auto sm:w-[390px] flex-col overflow-hidden rounded-md border border-slate-200 bg-white shadow-2xl animate-slide-up"
    >
      {/* DocsBot-Style Clean Teal Header */}
      <div className="relative bg-[#0D9488] px-5 pt-6 pb-5 text-center text-white">
        <div className="absolute right-2.5 top-2.5 flex items-center gap-0.5">
          <button
            type="button"
            onClick={handleResetChat}
            title="New chat"
            aria-label="Start new chat"
            className="grid h-7 w-7 place-items-center rounded-sm text-white/80 transition hover:bg-white/15 hover:text-white"
          >
            <Plus size={15} />
          </button>
          <button
            type="button"
            onClick={handleExpand}
            title="Expand to full chat"
            aria-label="Expand to full screen chat"
            className="grid h-7 w-7 place-items-center rounded-sm text-white/80 transition hover:bg-white/15 hover:text-white"
          >
            <Maximize2 size={14} />
          </button>
          <button
            type="button"
            onClick={closeChat}
            title="Close chat"
            aria-label="Close chat popup"
            className="grid h-7 w-7 place-items-center rounded-sm text-white/80 transition hover:bg-white/15 hover:text-white"
          >
            <X size={16} />
          </button>
        </div>

        <div className="mx-auto flex items-center justify-center gap-2">
          <Logo size={28} src={college.logoUrl} className="rounded-sm" />
          <span className="font-display text-lg font-bold tracking-tight">
            {college.shortName || "HITM"} Assistant
          </span>
        </div>
        <p className="mx-auto mt-1.5 max-w-[260px] text-xs leading-relaxed text-teal-50">
          {!isOnline
            ? "Offline — messages will sync when reconnected."
            : "Ask our AI admissions assistant about courses, fees & scholarships."}
        </p>
      </div>

      {/* Messages / DocsBot-Style Empty State */}
      <MessageThread
        messages={messages}
        isThinking={isThinking}
        languageCode={language.code}
        onSend={handleSend}
        compact
        emptyState={
          <div className="flex w-full flex-col items-start text-left">
            <span className="mb-1.5 text-[11px] font-medium text-slate-400">
              {college.shortName || "HITM"} AI
            </span>

            <div className="mb-2 max-w-[85%] rounded-md bg-slate-100 px-3.5 py-2.5 text-[13px] leading-relaxed text-slate-800">
              Hello there! It&apos;s nice to meet you.
            </div>
            <div className="mb-3.5 max-w-[92%] rounded-md bg-slate-100 px-3.5 py-2.5 text-[13px] leading-relaxed text-slate-800">
              What brings you here today? Use the quick-questions below or ask anything about admissions, fees, or scholarships.
            </div>

            <div className="flex w-full flex-col items-start gap-2">
              {QUICK_FLOWS.map((flow) => {
                const Icon = flow.icon;
                return (
                  <button
                    key={flow.label}
                    type="button"
                    onClick={() => handleSend(flow.prompt)}
                    className="inline-flex items-center gap-2 rounded-md border border-[#0D9488]/60 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-[#0D9488] hover:bg-teal-50/60 hover:text-[#0F766E]"
                  >
                    <Icon size={13} className="text-[#0D9488]" />
                    <span>{flow.label}</span>
                  </button>
                );
              })}
              {STARTERS.slice(0, 2).map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => handleSend(s.prompt)}
                  className="inline-flex items-center gap-2 rounded-md border border-[#0D9488]/60 bg-white px-3 py-1.5 text-left text-xs font-medium text-slate-700 transition hover:border-[#0D9488] hover:bg-teal-50/60 hover:text-[#0F766E]"
                >
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          </div>
        }
      />

      {/* Composer + Subtle Footer */}
      <form onSubmit={submitInput} className="border-t border-slate-100 bg-white px-3 pt-2.5 pb-2">
        <div className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1 focus-within:border-[#0D9488]">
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
            placeholder="Write a message"
            className="max-h-20 min-h-[32px] flex-1 resize-none border-0 bg-transparent py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              closeChat();
              navigate("/voice");
            }}
            title="Switch to Voice"
            aria-label="Open Voice Assistant"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-sm text-slate-400 transition hover:bg-slate-100 hover:text-[#0D9488]"
          >
            <Mic size={14} />
          </button>
          <button
            type="submit"
            disabled={!input.trim()}
            aria-label="Send chat message"
            className={`grid h-7 w-7 shrink-0 place-items-center rounded-sm transition ${
              input.trim()
                ? "text-[#0D9488] hover:bg-teal-50"
                : "text-slate-300 cursor-not-allowed"
            }`}
          >
            <Send size={15} />
          </button>
        </div>
        <div className="mt-1.5 text-center text-[10px] text-slate-400">
          Powered by <span className="font-semibold text-[#0D9488]">{college.shortName || "HITM"}</span> Admissions AI
        </div>
      </form>
    </section>
  );
}
