import { lazy, Suspense, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { MessageSquare, X } from "lucide-react";
import { useChatWidget } from "../../hooks/ChatWidgetContext";

const FloatingChatPanel = lazy(() => import("./FloatingChatPanel"));

export function FloatingChatWidget() {
  const location = useLocation();
  const { isOpen, openChat, toggleChat } = useChatWidget();
  const [hasActivated, setHasActivated] = useState(false);

  const hidden =
    location.pathname.startsWith("/chat") ||
    location.pathname.startsWith("/admin");

  useEffect(() => {
    if (isOpen && !hasActivated) {
      setHasActivated(true);
    }
  }, [isOpen, hasActivated]);

  if (hidden) return null;

  return (
    <>
      {hasActivated && (
        <Suspense
          fallback={
            isOpen ? (
              <div
                role="status"
                className="fixed bottom-24 right-6 z-[80] rounded-xl border border-line bg-white px-4 py-3 text-xs font-medium text-ink shadow-lg"
              >
                Loading chat…
              </div>
            ) : null
          }
        >
          <FloatingChatPanel />
        </Suspense>
      )}

      {/* Floating Chatbot Launcher */}
      <div className="fixed bottom-24 right-4 md:bottom-6 md:right-6 z-[75] flex items-center gap-2.5">
        {!isOpen && (
          <button
            type="button"
            onClick={() => openChat()}
            className="hidden sm:inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink shadow-md transition hover:border-[#123163] hover:text-[#123163]"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-600" />
            <span>Admissions Chat</span>
          </button>
        )}

        <button
          type="button"
          onClick={toggleChat}
          aria-expanded={isOpen}
          aria-label={isOpen ? "Close Admissions Chat" : "Open Admissions Chat"}
          className="grid h-13 w-13 h-[54px] w-[54px] place-items-center rounded-full bg-[#123163] text-white shadow-lg ring-2 ring-white transition hover:bg-[#1B458B] active:scale-95"
        >
          {isOpen ? <X size={22} /> : <MessageSquare size={22} />}
        </button>
      </div>
    </>
  );
}

export default FloatingChatWidget;
