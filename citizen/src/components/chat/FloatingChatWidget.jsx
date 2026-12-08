import { lazy, Suspense, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { MessageSquare, X } from "lucide-react";
import { useChatWidget } from "../../hooks/ChatWidgetContext";

const FloatingChatPanel = lazy(() => import("./FloatingChatPanel"));

export function FloatingChatWidget() {
  const location = useLocation();
  const { isOpen, toggleChat } = useChatWidget();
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

      {/* Floating Chatbot Launcher (DocsBot-style clean circle) */}
      <div className="fixed bottom-24 right-4 md:bottom-6 md:right-6 z-[75]">
        <button
          type="button"
          onClick={toggleChat}
          aria-expanded={isOpen}
          aria-label={isOpen ? "Close Admissions Chat" : "Open Admissions Chat"}
          className="grid h-[52px] w-[52px] place-items-center rounded-full bg-[#0D9488] text-white shadow-lg ring-2 ring-white transition hover:bg-[#0F766E] active:scale-95"
        >
          {isOpen ? <X size={21} /> : <MessageSquare size={21} />}
        </button>
      </div>
    </>
  );
}

export default FloatingChatWidget;
