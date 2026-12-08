import { useEffect, useRef } from 'react';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';

export function MessageThread({ messages, isThinking, languageCode, emptyState, inlineSlot, onSend, compact = false }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isThinking]);

  if (messages.length === 0 && emptyState) {
    return (
      <div className={`flex-1 flex items-center justify-center overflow-y-auto ${compact ? 'p-4' : 'p-8'}`}>
        {emptyState}
      </div>
    );
  }

  return (
    <div
      className={`flex-1 overflow-y-auto notranslate ${compact ? 'px-3 py-3' : 'px-4 py-6'}`}
      translate="no"
      role="log"
      aria-live="polite"
      aria-label="Conversation"
    >
      <div className={`flex flex-col ${compact ? 'gap-2.5' : 'gap-4 max-w-3xl mx-auto'}`}>
        {messages.map((m, i) => {
          // If the previous message was a collecting flow step tool_call, attach its interactive options to this assistant bubble
          let attachedFlowStep = null;
          if (m.speaker === 'assistant' || m.speaker === 'agent') {
            for (let j = i - 1; j >= 0; j--) {
              const prev = messages[j];
              if (prev.speaker === 'user') break;
              if (
                prev.type === 'tool_call' &&
                (prev.toolName === 'start_custom_flow' || prev.toolName === 'answer_flow_step') &&
                prev.completed &&
                prev.result?.ok &&
                prev.result?.status === 'collecting' &&
                prev.result?.nextStep
              ) {
                attachedFlowStep = prev.result.nextStep;
                break;
              }
            }
          }
          return (
            <MessageBubble
              key={m.key || m.timestamp || i}
              message={m}
              languageCode={languageCode}
              onSend={onSend}
              compact={compact}
              flowStep={attachedFlowStep}
            />
          );
        })}
        {isThinking && <TypingIndicator />}
        {inlineSlot}
        <div ref={endRef} />
      </div>
    </div>
  );
}

export default MessageThread;
