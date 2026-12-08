import { useState, useEffect } from 'react';
import { Pill } from '../ui/Pill';
import { useSession } from '../../hooks/useSession';
import { MarkdownRenderer } from './MarkdownRenderer';
import { StepGuideCard } from './StepGuideCard';
import { SchemeCardsCarousel } from './SchemeCardsCarousel';
import { DocumentListCard } from './DocumentListCard';
import {
  FeeBreakdownCard,
  ProgramShowcaseGrid,
  ScholarshipEligibilityGrid,
  GuidedFlowStepCard,
  RagKnowledgeCard,
} from './GenerativeCards';
import { User, Volume2, Copy, Check } from 'lucide-react';
import { Logo } from '../ui/Logo';

function ToolCallCard({ entry }) {
  return (
    <div className="rounded-md border border-line bg-paper-2 px-3 py-2 text-xs w-full max-w-sm">
      <div className="flex items-center gap-2">
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${entry.completed ? 'bg-forest-3' : 'bg-mustard'}`}
          aria-hidden="true"
        />
        <span className="font-mono text-ink-2 truncate">{entry.toolName}</span>
        {entry.completed && <Pill variant="success" className="ml-auto text-[10px]">done</Pill>}
        {!entry.completed && <Pill variant="warning" className="ml-auto text-[10px]">running</Pill>}
      </div>
    </div>
  );
}

export function MessageBubble({ message, languageCode = 'en', onSend, compact = false, flowStep = null }) {
  const { playAudioChunks } = useSession();
  const [copied, setCopied] = useState(false);
  const [stepData, setStepData] = useState(null);
  const [stepLoading, setStepLoading] = useState(false);

  const isSearchSchemesTool = message.type === 'tool_call' && message.toolName === 'search_schemes';
  const isStepsTool = message.type === 'tool_call' && message.toolName === 'get_application_steps';
  const isEligibilityTool = message.type === 'tool_call' && [
    'answer_eligibility_question',
    'start_eligibility_check',
    'check_scheme_eligibility',
    'evaluate_all_eligibility'
  ].includes(message.toolName);

  const extractSchemesFromMessage = (msg) => {
    if (!msg || !msg.result) return [];
    const r = msg.result;
    if (Array.isArray(r.schemes) && r.schemes.length > 0) return r.schemes;
    if (Array.isArray(r.potentiallyRelevantSchemes) && r.potentiallyRelevantSchemes.length > 0) return r.potentiallyRelevantSchemes;
    if (Array.isArray(r) && r.length > 0 && (r[0]?.name || r[0]?.id)) return r;
    const evalRes = r.evaluationResults || r.results;
    if (evalRes) {
      if (Array.isArray(evalRes.schemes) && evalRes.schemes.length > 0) return evalRes.schemes;
      if (Array.isArray(evalRes.potentiallyRelevantSchemes) && evalRes.potentiallyRelevantSchemes.length > 0) return evalRes.potentiallyRelevantSchemes;
      const combined = [
        ...(evalRes.potentiallyEligible || []).map(x => x.scheme || x),
        ...(evalRes.moreInformationRequired || []).map(x => x.scheme || x)
      ].filter(s => s && (s.name || s.id));
      if (combined.length > 0) return combined;
      if (evalRes.scheme) return [evalRes.scheme];
    }
    if (r.scheme) return [r.scheme];
    return [];
  };

  const stepsSchemeId = isStepsTool && message.completed ? message.result?.schemeId : null;

  // Fetch steps when a stepsSchemeId is present and not yet loaded
  useEffect(() => {
    if (!stepsSchemeId || stepData || stepLoading) return;
    setStepLoading(true);
    fetch(`/api/schemes/${stepsSchemeId}/steps`)
      .then(r => {
        if (!r.ok) return fetch(`http://localhost:8083/api/schemes/${stepsSchemeId}/steps`).then(r2 => r2.ok ? r2.json() : null);
        return r.json();
      })
      .then(data => { if (data) setStepData(data); setStepLoading(false); })
      .catch(() => setStepLoading(false));
  }, [stepsSchemeId]);

  // If this is search_schemes or eligibility tool with schemes, render SchemeCardsCarousel
  if (isSearchSchemesTool || isEligibilityTool) {
    if (!message.completed) {
      return (
        <div id={message.key ? `msg-${message.key}` : undefined} className="flex justify-start w-full my-1 pl-11">
          <ToolCallCard entry={message} />
        </div>
      );
    }
    const schemes = extractSchemesFromMessage(message);
    if (schemes.length > 0) {
      const title = isEligibilityTool
        ? 'Potentially Relevant Services & Schemes'
        : 'Explore Government Schemes';
      return (
        <div id={message.key ? `msg-${message.key}` : undefined} className="flex justify-start w-full my-2 pl-11 pr-4">
          <SchemeCardsCarousel schemes={schemes} title={title} onSelectScheme={onSend} />
        </div>
      );
    }
    if (isEligibilityTool) {
      return (
        <div id={message.key ? `msg-${message.key}` : undefined} className="flex justify-start w-full my-1 pl-11">
          <ToolCallCard entry={message} />
        </div>
      );
    }
  }

  // College AI rich Generative UI tool cards (Programs, Fee Calculator, Scholarships, RAG Citations, Custom Flows)
  if (message.type === 'tool_call') {
    const r = message.result || {};
    const isCollegeTool = [
      'search_programs',
      'calculate_fees',
      'evaluate_scholarships',
      'search_college_knowledge',
      'start_custom_flow',
      'answer_flow_step',
      'save_admission_inquiry',
    ].includes(message.toolName);

    const indentCls = compact ? 'pl-0 pr-0' : 'pl-11 pr-4';

    if (isCollegeTool) {
      if (!message.completed) {
        return (
          <div id={message.key ? `msg-${message.key}` : undefined} className={`flex justify-start w-full my-1 ${compact ? '' : 'pl-11'}`}>
            <ToolCallCard entry={message} />
          </div>
        );
      }

      if (message.toolName === 'search_programs' && Array.isArray(r.programs) && r.programs.length > 0) {
        return (
          <div id={message.key ? `msg-${message.key}` : undefined} className={`flex justify-start w-full my-2 ${indentCls}`}>
            <ProgramShowcaseGrid programs={r.programs} onSend={onSend} compact={compact} />
          </div>
        );
      }

      const feeData = message.toolName === 'calculate_fees'
        ? r
        : r.actionType === 'fee_calculate'
          ? r.actionResult
          : null;

      if (feeData && feeData.found && feeData.breakdown) {
        return (
          <div id={message.key ? `msg-${message.key}` : undefined} className={`flex justify-start w-full my-2 ${indentCls}`}>
            <FeeBreakdownCard feeData={feeData} onSend={onSend} compact={compact} />
          </div>
        );
      }

      const schols = message.toolName === 'evaluate_scholarships'
        ? (r.matched || [])
        : r.actionType === 'scholarship_match'
          ? (r.actionResult?.matchedScholarships || [])
          : [];

      if (schols.length > 0) {
        return (
          <div id={message.key ? `msg-${message.key}` : undefined} className={`flex justify-start w-full my-2 ${indentCls}`}>
            <ScholarshipEligibilityGrid scholarships={schols} onSend={onSend} compact={compact} />
          </div>
        );
      }

      if ((message.toolName === 'start_custom_flow' || message.toolName === 'answer_flow_step') && r.ok) {
        // Collecting steps are rendered cleanly inside the single WhatsApp-style assistant bubble (no progress bar or duplicate card)
        if (r.status === 'collecting') {
          return null;
        }
        if (r.actionType === 'save_inquiry' || r.actionType === 'book_counseling') {
          return (
            <div id={message.key ? `msg-${message.key}` : undefined} className={`flex justify-start w-full my-2 ${indentCls}`}>
              <GuidedFlowStepCard flowResult={r} onSend={onSend} compact={compact} />
            </div>
          );
        }
      }

      if (message.toolName === 'search_college_knowledge' && Array.isArray(r.results) && r.results.length > 0) {
        return (
          <div id={message.key ? `msg-${message.key}` : undefined} className={`flex justify-start w-full my-1 ${indentCls}`}>
            <RagKnowledgeCard results={r.results} />
          </div>
        );
      }

      if (message.toolName === 'save_admission_inquiry' && r.ok) {
        return (
          <div id={message.key ? `msg-${message.key}` : undefined} className={`flex justify-start w-full my-1 ${indentCls}`}>
            <div className="inline-flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
              <Check size={14} className="text-emerald-600" />
              <span>Admission inquiry saved (#{String(r.inquiryId || 'SAVED').slice(-6).toUpperCase()})</span>
            </div>
          </div>
        );
      }

      return (
        <div id={message.key ? `msg-${message.key}` : undefined} className={`flex justify-start w-full my-1 ${compact ? '' : 'pl-11'}`}>
          <ToolCallCard entry={message} />
        </div>
      );
    }
  }

  // Regular tool calls render as a system affordance, not a chat bubble.
  if (message.type === 'tool_call' && !isStepsTool && !isSearchSchemesTool && !isEligibilityTool) {
    return (
      <div id={message.key ? `msg-${message.key}` : undefined} className="flex justify-start w-full my-1 pl-11">
        <ToolCallCard entry={message} />
      </div>
    );
  }

  // If this is the steps tool call itself, just render the card without the bubble wrapper
  if (isStepsTool) {
    if (!message.completed) return null; // Wait for it to finish
    return (
      <div id={message.key ? `msg-${message.key}` : undefined} className="flex justify-start w-full my-2 pl-11 pr-4">
        <div className="w-full">
          {stepLoading && (
            <div className="flex items-center gap-2 text-indigo-500 text-sm py-2">
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              Loading guide…
            </div>
          )}
          {stepData && (
            <StepGuideCard
              schemeId={stepData.schemeId}
              schemeName={stepData.schemeName}
              siteUrl={stepData.siteUrl}
              steps={stepData.steps}
            />
          )}
        </div>
      </div>
    );
  }

  const isUser = message.speaker === 'user';
  const isFinal = message.isFinal !== false;

  let text = message.text || '';
  let pollOptions = null;
  let actionButtons = null;
  let interactiveList = null;
  let mapData = null;
  let docData = null;
  
  if (!isUser) {
    const pollMatch = text.match(/\[POLL:\s*(.+?)\]/);
    if (pollMatch) {
      pollOptions = pollMatch[1].split('|').map(o => o.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
      text = text.replace(pollMatch[0], '').trim();
    }

    const actionsMatch = text.match(/\[ACTIONS:\s*(.+?)\]/);
    if (actionsMatch) {
      actionButtons = actionsMatch[1].split('|').map(o => o.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
      text = text.replace(actionsMatch[0], '').trim();
    }

    const listMatch = text.match(/\[LIST:\s*(.+?)\]/);
    if (listMatch) {
      interactiveList = listMatch[1].split('|').map(o => o.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
      text = text.replace(listMatch[0], '').trim();
    }

    const docMatch = text.match(/\[DOCUMENTS:\s*(.+?)\]/);
    if (docMatch) {
      docData = docMatch[1].split(',').map(d => d.trim()).filter(Boolean);
      text = text.replace(docMatch[0], '').trim();
    }

    const mapMatch = text.match(/\[MAP:\s*([^,]+),\s*([^,]+),\s*(.+?)\]/);
    if (mapMatch) {
      mapData = {
        lat: mapMatch[1].trim(),
        lng: mapMatch[2].trim(),
        query: mapMatch[3].trim()
      };
      text = text.replace(mapMatch[0], '').trim();
    }

    // Ensure "Eligible Schemes" is presented as "Potentially Relevant Services & Schemes"
    text = text.replace(/Eligible Schemes\s*\((?:More Information Required|Potentially Eligible)\):?/gi, 'Potentially Relevant Services & Schemes:');
    text = text.replace(/Eligible Schemes:?/gi, 'Potentially Relevant Services & Schemes:');

    // Hide redundant empty/placeholder/summary text messages after scheme search
    const cleanText = text.trim();
    if (!cleanText || cleanText === '.' || cleanText === '...' || cleanText.toLowerCase().includes('here are some government schemes') || cleanText.toLowerCase().includes('here are the matching government schemes') || cleanText.toLowerCase().includes('here are available schemes')) {
      return null;
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeak = () => {
    if (message.audioChunks && message.audioChunks.length > 0) {
      playAudioChunks(message.audioChunks);
    } else {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = languageCode;
      window.speechSynthesis.speak(utterance);
    }
  };

  const timestamp = message.timestamp 
    ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div id={message.key ? `msg-${message.key}` : undefined} className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} ${compact ? 'gap-2 my-1.5' : 'gap-3 my-3'}`}>
      
      {/* Agent Avatar */}
      {!isUser && !compact && (
        <div className="shrink-0 mt-5">
          <Logo size={32} className="rounded-md" />
        </div>
      )}

      <div className={`${compact ? 'max-w-[92%]' : 'max-w-[85%] sm:max-w-[75%]'} flex flex-col gap-1 ${isUser ? 'items-end' : 'items-start'}`}>
        
        {/* Meta Row: Time */}
        <div className={`flex items-center gap-3 px-1 mb-0.5 text-[10px] text-ink-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
          <span>{timestamp}</span>
          {!isFinal && (
            <span className="italic">typing…</span>
          )}
          {message.syncStatus && (
            <span>
              {message.syncStatus === 'pending' && 'Saved locally'}
              {message.syncStatus === 'syncing' && 'Sending…'}
              {message.syncStatus === 'failed' && (message.syncError || 'Retry later')}
            </span>
          )}
        </div>

        {/* The Message Bubble */}
        <div
          className={`${compact ? 'px-3.5 py-2.5 text-[13.5px]' : 'px-4 py-3 text-[15px]'} leading-relaxed break-words w-full ${
            isUser
              ? 'bg-[#123163] text-white rounded-md rounded-tr-sm shadow-xs'
              : 'bg-white text-ink border border-line rounded-md rounded-tl-sm shadow-xs'
          }`}
          lang={languageCode}
        >
          <div className="flex flex-col gap-2 w-full min-w-0">
            {isUser ? (
              <span className="whitespace-pre-wrap">{text}</span>
            ) : (
              <>
                <MarkdownRenderer content={text} languageCode={languageCode} onSend={onSend} />
                {mapData && (
                  <div className="mt-2 w-full h-48 sm:h-64 rounded-md overflow-hidden border border-line">
                    <iframe
                      title="Map location"
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      loading="lazy"
                      allowFullScreen
                      src={`https://maps.google.com/maps?q=${encodeURIComponent(mapData.query + ' near ' + mapData.lat + ',' + mapData.lng)}&z=13&output=embed`}
                    ></iframe>
                  </div>
                )}

                {/* Interactive Selectable List Inside Bubble */}
                {interactiveList && interactiveList.length > 0 && isFinal && (
                  <div className="mt-1 overflow-hidden rounded-md border border-slate-200 bg-slate-50/70 divide-y divide-slate-200">
                    {interactiveList.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onSend && onSend(item)}
                        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-teal-50/70 hover:text-[#0F766E]"
                      >
                        <span>{item}</span>
                        <span className="shrink-0 text-[#0D9488]">→</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Interactive Flow Options / Actions Inside Bubble (WhatsApp-style) */}
                {(() => {
                  const flowOpts = flowStep
                    ? (Array.isArray(flowStep.options) && flowStep.options.length > 0
                        ? flowStep.options
                        : flowStep.type === 'boolean'
                          ? ['Yes', 'No']
                          : [])
                    : [];
                  const combinedBtns = flowOpts.length > 0 ? flowOpts : (actionButtons || []);
                  const showSkip = Boolean(flowStep && flowStep.required === false);

                  if (combinedBtns.length === 0 && !showSkip) return null;

                  // If there are 4+ longer options (e.g. program names), render a crisp interactive list; otherwise render buttons
                  const useList = combinedBtns.length >= 4 || combinedBtns.some((b) => b.length > 26);
                  return (
                    <div className="mt-1 space-y-1.5">
                      {useList && combinedBtns.length > 0 ? (
                        <div className="overflow-hidden rounded-md border border-slate-200 bg-slate-50/70 divide-y divide-slate-200">
                          {combinedBtns.map((btn, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => onSend && onSend(btn)}
                              className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-teal-50/70 hover:text-[#0F766E]"
                            >
                              <span>{btn}</span>
                              <span className="shrink-0 text-[#0D9488]">→</span>
                            </button>
                          ))}
                        </div>
                      ) : combinedBtns.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {combinedBtns.map((btn, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => onSend && onSend(btn)}
                              className="rounded-md border border-[#0D9488]/60 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F766E] transition hover:bg-[#0D9488] hover:text-white"
                            >
                              {btn}
                            </button>
                          ))}
                        </div>
                      ) : null}
                      {showSkip && (
                        <div>
                          <button
                            type="button"
                            onClick={() => onSend && onSend('skip')}
                            className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-500 transition hover:border-slate-300 hover:text-slate-700"
                          >
                            Skip
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Actions Inside Bubble (Listen & Copy) */}
                {isFinal && (
                  <div className="flex justify-end gap-1 mt-1 pt-1.5 border-t border-line/50 w-full">
                    <button 
                      onClick={handleSpeak} 
                      className="hover:bg-[#EBF1FA] text-ink-3 hover:text-[#0C357A] transition-colors p-1.5 rounded-full" 
                      title="Listen to message"
                    >
                      <Volume2 size={14} />
                    </button>
                    <button 
                      onClick={handleCopy} 
                      className="hover:bg-[#EBF1FA] text-ink-3 hover:text-[#0C357A] transition-colors p-1.5 rounded-full" 
                      title="Copy message"
                    >
                      {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Document Checklist Card (Outside Bubble) */}
        {docData && docData.length > 0 && (
          <div className="w-full mt-1">
            <DocumentListCard documents={docData} />
          </div>
        )}
        
        {/* Poll Options (Outside Bubble) */}
        {pollOptions && pollOptions.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1.5 w-full pt-1">
            {pollOptions.map((opt, i) => {
              const colors = [
                'bg-teal-50 text-[#0F766E] border-[#0D9488]/50 hover:bg-[#0D9488] hover:text-white hover:border-[#0D9488]',
                'bg-slate-50 text-slate-800 border-slate-300 hover:bg-[#123163] hover:text-white hover:border-[#123163]',
                'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-600 hover:text-white hover:border-amber-600',
              ];
              const colorClass = colors[i % colors.length];

              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => onSend && onSend(opt)}
                  className={`px-3 py-1.5 border rounded-md ${compact ? 'text-xs' : 'text-[13px]'} font-semibold transition-all shadow-xs cursor-pointer flex items-center justify-center ${colorClass}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}

      </div>

      {/* User Avatar */}
      {isUser && !compact && (
        <div className="w-8 h-8 rounded-md bg-[#334155] flex items-center justify-center shrink-0 mt-5">
          <User size={16} className="text-white" />
        </div>
      )}
    </div>
  );
}

export default MessageBubble;
