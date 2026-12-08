import { createContext, useCallback, useContext, useState } from "react";

const ChatWidgetContext = createContext(null);

export function ChatWidgetProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [pendingIntent, setPendingIntent] = useState(null);

  const openChat = useCallback((intent = null) => {
    if (intent && (intent.prompt || intent.flow)) {
      setPendingIntent({
        prompt: intent.prompt || null,
        flow: intent.flow || null,
        nonce: Date.now(),
      });
    }
    setIsOpen(true);
  }, []);

  const closeChat = useCallback(() => {
    setIsOpen(false);
  }, []);

  const toggleChat = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  const clearPendingIntent = useCallback(() => {
    setPendingIntent(null);
  }, []);

  return (
    <ChatWidgetContext.Provider
      value={{
        isOpen,
        openChat,
        closeChat,
        toggleChat,
        pendingIntent,
        clearPendingIntent,
      }}
    >
      {children}
    </ChatWidgetContext.Provider>
  );
}

export function useChatWidget() {
  const ctx = useContext(ChatWidgetContext);
  if (!ctx) {
    return {
      isOpen: false,
      openChat: () => {},
      closeChat: () => {},
      toggleChat: () => {},
      pendingIntent: null,
      clearPendingIntent: () => {},
    };
  }
  return ctx;
}
