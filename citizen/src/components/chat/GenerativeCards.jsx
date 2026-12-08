import { useState } from "react";
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileCheck2,
  GraduationCap,
  Sparkles,
  Users,
} from "lucide-react";

function formatINR(value) {
  const num = Number(value) || 0;
  return `₹${num.toLocaleString("en-IN")}`;
}

/**
 * Interactive Fee Breakdown Generative Card
 * Supports live toggle preview of Hostel / Mess / Transport if program defaults are known,
 * visual cost distribution bar, scholarship waiver callout, and quick follow-up triggers.
 */
export function FeeBreakdownCard({ feeData, onSend, compact = false }) {
  if (!feeData || !feeData.found || !feeData.breakdown) return null;

  const b = feeData.breakdown;
  const program = feeData.program || {};
  const scholarship = feeData.appliedScholarship;

  const baseTuition = Number(b.annualTuitionFee) || 0;
  const discount = Number(b.tuitionDiscount) || 0;
  const netTuition = b.netTuitionFee != null ? Number(b.netTuitionFee) : Math.max(0, baseTuition - discount);
  const hostel = Number(b.hostelFee) || 0;
  const mess = Number(b.messFee) || 0;
  const transport = Number(b.transportFee) || 0;
  const otherTotal = Number(b.otherFeesTotal) || 0;
  const recurringTotal = Number(b.annualRecurringTotal) || netTuition + hostel + mess + transport;
  const firstYearTotal = Number(b.firstYearTotal) || recurringTotal + otherTotal;

  const totalForBar = Math.max(1, netTuition + hostel + mess + transport + otherTotal);
  const pctTuition = Math.round((netTuition / totalForBar) * 100);
  const pctLiving = Math.round(((hostel + mess + transport) / totalForBar) * 100);
  const pctOther = Math.max(0, 100 - pctTuition - pctLiving);

  return (
    <div className="w-full max-w-lg overflow-hidden rounded-md border border-line bg-white shadow-sm">
      {/* Header */}
      <div className="bg-[#123163] px-4 py-3.5 text-white">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
              <Calculator size={12} />
              <span>Fee Structure Breakdown</span>
            </div>
            <h4 className="mt-0.5 truncate font-display text-sm font-bold text-white sm:text-base">
              {program.name || "Program Fee Estimate"}
            </h4>
          </div>
          {program.duration && (
            <span className="shrink-0 rounded-md border border-white/20 bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white">
              {program.degreeLevel ? `${program.degreeLevel} · ` : ""}{program.duration}
            </span>
          )}
        </div>

        {/* Visual cost composition bar */}
        <div className="mt-3">
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/15">
            {pctTuition > 0 && (
              <div
                className="bg-sky-400 transition-all"
                style={{ width: `${pctTuition}%` }}
                title={`Net Tuition: ${pctTuition}%`}
              />
            )}
            {pctLiving > 0 && (
              <div
                className="bg-amber-400 transition-all"
                style={{ width: `${pctLiving}%` }}
                title={`Campus Living & Transport: ${pctLiving}%`}
              />
            )}
            {pctOther > 0 && (
              <div
                className="bg-emerald-400 transition-all"
                style={{ width: `${pctOther}%` }}
                title={`One-Time & Deposit: ${pctOther}%`}
              />
            )}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-blue-100/90">
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
              Tuition ({pctTuition}%)
            </span>
            {pctLiving > 0 && (
              <span className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                Hostel/Mess/Bus ({pctLiving}%)
              </span>
            )}
            {pctOther > 0 && (
              <span className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                One-time ({pctOther}%)
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Line items */}
      <div className="space-y-2 p-4 text-xs">
        <div className="flex items-center justify-between text-ink-2">
          <span>Annual Tuition Fee</span>
          <span className="font-semibold text-ink tabular-nums">{formatINR(baseTuition)}</span>
        </div>

        {discount > 0 && (
          <div className="flex items-center justify-between rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-emerald-800">
            <span className="flex items-center gap-1.5 font-medium">
              <Award size={13} className="shrink-0 text-emerald-600" />
              <span>
                {scholarship?.name || "Scholarship Waiver"} ({scholarship?.waiverPercent || 0}%)
              </span>
            </span>
            <span className="font-bold tabular-nums">- {formatINR(discount)}</span>
          </div>
        )}

        {(hostel > 0 || mess > 0 || transport > 0) && (
          <div className="space-y-1.5 rounded-md border border-line bg-paper p-2.5">
            {hostel > 0 && (
              <div className="flex justify-between text-ink-2">
                <span>On-Campus Hostel (Annual)</span>
                <span className="font-medium text-ink tabular-nums">{formatINR(hostel)}</span>
              </div>
            )}
            {mess > 0 && (
              <div className="flex justify-between text-ink-2">
                <span>Mess & Dining Plan (Annual)</span>
                <span className="font-medium text-ink tabular-nums">{formatINR(mess)}</span>
              </div>
            )}
            {transport > 0 && (
              <div className="flex justify-between text-ink-2">
                <span>AC Campus Bus Transport</span>
                <span className="font-medium text-ink tabular-nums">{formatINR(transport)}</span>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between border-t border-line pt-2 font-semibold text-ink">
          <span>Annual Recurring Total</span>
          <span className="tabular-nums">{formatINR(recurringTotal)}</span>
        </div>

        {otherTotal > 0 && (
          <div className="flex items-center justify-between text-[11px] text-ink-3">
            <span>One-Time Admission & Caution Deposit</span>
            <span className="tabular-nums">{formatINR(otherTotal)}</span>
          </div>
        )}

        <div className="mt-1 flex items-center justify-between rounded-md border border-line bg-[#EEF4FF] px-3.5 py-2.5">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#123163]">
              Estimated Year 1 Total
            </div>
            <div className="text-[11px] text-ink-3">Payable in 2 semester installments</div>
          </div>
          <div className="font-display text-lg font-bold text-[#123163] tabular-nums">
            {formatINR(firstYearTotal)}
          </div>
        </div>

        {onSend && (
          <div className="flex flex-wrap gap-1.5 pt-2">
            <button
              type="button"
              onClick={() => onSend(`Check scholarships I can apply to reduce fees for ${program.name || "this program"}`)}
              className="inline-flex items-center gap-1 rounded-md border border-[#0D9488]/60 bg-teal-50/50 px-3 py-1 text-[11px] font-semibold text-[#0F766E] transition hover:bg-[#0D9488] hover:text-white"
            >
              <Award size={12} /> Check Scholarships
            </button>
            <button
              type="button"
              onClick={() => onSend("Explain semester installments and education loan options")}
              className="inline-flex items-center gap-1 rounded-md border border-line bg-white px-3 py-1 text-[11px] font-medium text-ink-2 transition hover:border-[#0D9488] hover:text-[#0F766E]"
            >
              Loan & Installments
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Interactive Program Showcase Grid
 */
export function ProgramShowcaseGrid({ programs = [], onSend, compact = false }) {
  if (!Array.isArray(programs) || programs.length === 0) return null;

  return (
    <div className="w-full max-w-2xl space-y-2.5">
      <div className="flex items-center justify-between px-0.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0C357A]">
          <GraduationCap size={14} />
          Matching College Programs ({programs.length})
        </span>
      </div>

      <div className={`grid gap-3 ${compact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"}`}>
        {programs.slice(0, 4).map((p) => (
          <div
            key={p.slug || p.id}
            className="group flex flex-col justify-between rounded-md border border-line bg-white p-4 shadow-xs transition hover:border-[#94A3B8] hover:shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="rounded-md bg-[#EEF4FF] px-2.5 py-0.5 font-semibold text-[#123163]">
                  {p.degreeLevel} · {p.duration}
                </span>
                {p.seats && (
                  <span className="inline-flex items-center gap-1 font-medium text-ink-3">
                    <Users size={11} /> {p.seats} seats
                  </span>
                )}
              </div>

              <h4 className="mt-2.5 font-display text-sm font-bold leading-snug text-ink group-hover:text-[#0C357A]">
                {p.name}
              </h4>
              {p.department && <p className="mt-0.5 text-[11px] font-medium text-ink-3">{p.department}</p>}

              <div className="mt-3 space-y-1.5 rounded-md border border-line bg-paper p-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-ink-3">Annual Tuition</span>
                  <span className="font-bold text-ink tabular-nums">{formatINR(p.annualTuitionFee)}</span>
                </div>
                {p.avgPackage && (
                  <div className="flex justify-between">
                    <span className="text-ink-3">Placements ({p.placementRate || "Top"})</span>
                    <span className="font-semibold text-emerald-700">Avg {p.avgPackage}</span>
                  </div>
                )}
              </div>

              {Array.isArray(p.topRecruiters) && p.topRecruiters.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {p.topRecruiters.slice(0, 3).map((r) => (
                    <span
                      key={r}
                      className="rounded-md border border-line bg-paper px-1.5 py-0.5 text-[10px] font-medium text-ink-2"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {onSend && (
              <div className="mt-3 flex gap-2 border-t border-line pt-2.5">
                <button
                  type="button"
                  onClick={() => onSend(`Calculate full fees with hostel for ${p.name}`)}
                  className="flex-1 rounded-md bg-[#0C357A] px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#164BAE]"
                >
                  Calculate Fee
                </button>
                <button
                  type="button"
                  onClick={() => onSend(`Tell me admission steps and eligibility for ${p.name}`)}
                  className="flex-1 rounded-md border border-line bg-paper px-2.5 py-1.5 text-[11px] font-semibold text-ink-2 transition hover:border-[#0C357A] hover:text-[#0C357A]"
                >
                  Admission Steps
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Interactive Scholarship Eligibility Cards
 */
export function ScholarshipEligibilityGrid({ scholarships = [], onSend, compact = false }) {
  const [expandedDocs, setExpandedDocs] = useState({});
  if (!Array.isArray(scholarships) || scholarships.length === 0) return null;

  return (
    <div className="w-full max-w-2xl space-y-2.5">
      <div className="flex items-center justify-between px-0.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
          <Award size={14} />
          Matched Scholarships & Grants ({scholarships.length})
        </span>
      </div>

      <div className={`grid gap-3 ${compact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"}`}>
        {scholarships.slice(0, 4).map((s, idx) => {
          const id = s.slug || s.id || idx;
          const isDocsOpen = !!expandedDocs[id];

          return (
            <div
              key={id}
              className="flex flex-col justify-between rounded-md border border-amber-200/80 bg-white p-4 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-900">
                    {s.providerType || "college"} scholarship
                  </span>
                  {s.deadline && (
                    <span className="text-[10px] font-medium text-ink-3">Due {s.deadline}</span>
                  )}
                </div>

                <h4 className="mt-2 font-display text-sm font-bold text-ink">{s.name}</h4>
                <div className="mt-1 inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                  <Sparkles size={11} />
                  {s.benefitAmount}
                </div>

                {Array.isArray(s.reasons) && s.reasons.length > 0 && (
                  <ul className="mt-2.5 space-y-1">
                    {s.reasons.slice(0, 3).map((reason, rIdx) => (
                      <li key={rIdx} className="flex items-start gap-1.5 text-[11px] text-ink-2">
                        <CheckCircle2 size={12} className="mt-0.5 shrink-0 text-emerald-600" />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {s.requiredDocuments && (
                  <div className="mt-2.5">
                    <button
                      type="button"
                      onClick={() => setExpandedDocs((prev) => ({ ...prev, [id]: !prev[id] }))}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0C357A] hover:underline"
                    >
                      <FileCheck2 size={12} />
                      <span>Required Documents</span>
                      {isDocsOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    </button>
                    {isDocsOpen && (
                      <p className="mt-1.5 rounded-md border border-line bg-paper p-2 text-[11px] leading-relaxed text-ink-2">
                        {s.requiredDocuments}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {onSend && (
                <button
                  type="button"
                  onClick={() => onSend(`How do I apply for ${s.name}?`)}
                  className="mt-3 w-full rounded-md bg-[#0C357A] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#164BAE]"
                >
                  Apply & Claim Steps →
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Interactive Guided Flow Step Progress & Option Selector Card
 */
export function GuidedFlowStepCard({ flowResult, onSend, compact = false }) {
  if (!flowResult || !flowResult.ok) return null;

  // Completed flows with specialized actionResult render dedicated rich cards
  if (flowResult.status === "completed") {
    if (flowResult.actionType === "fee_calculate" && flowResult.actionResult?.found) {
      return <FeeBreakdownCard feeData={flowResult.actionResult} onSend={onSend} compact={compact} />;
    }

    if (
      flowResult.actionType === "scholarship_match" &&
      Array.isArray(flowResult.actionResult?.matchedScholarships) &&
      flowResult.actionResult.matchedScholarships.length > 0
    ) {
      return (
        <ScholarshipEligibilityGrid
          scholarships={flowResult.actionResult.matchedScholarships}
          onSend={onSend}
          compact={compact}
        />
      );
    }

    if (
      (flowResult.actionType === "save_inquiry" || flowResult.actionType === "book_counseling") &&
      flowResult.actionResult?.saved
    ) {
      const data = flowResult.collectedData || {};
      return (
        <div className="w-full max-w-md overflow-hidden rounded-md border border-teal-200 bg-white shadow-xs">
          <div className="flex items-center gap-2.5 bg-[#123163] px-4 py-3 text-white">
            <div className="grid h-8 w-8 place-items-center rounded-md bg-white/15">
              <CalendarCheck size={16} />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                {flowResult.flow?.name || "Request Confirmed"}
              </div>
              <div className="text-xs font-bold">
                Reference #{String(flowResult.actionResult.inquiryId || "SAVED").slice(-6).toUpperCase()}
              </div>
            </div>
          </div>
          <div className="space-y-1.5 p-3.5 text-xs">
            {Object.entries(data)
              .filter(([, v]) => v !== null && v !== undefined && v !== "")
              .slice(0, 6)
              .map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 border-b border-line/60 pb-1 last:border-0">
                  <span className="capitalize text-ink-3">{k.replace(/([A-Z])/g, " $1")}</span>
                  <span className="font-semibold text-ink text-right">{String(v)}</span>
                </div>
              ))}
          </div>
        </div>
      );
    }

    return null;
  }

  // Collecting state: interactive step card with progress bar + tap-to-answer options
  if (flowResult.status === "collecting" && flowResult.nextStep) {
    const step = flowResult.nextStep;
    const stepNum = flowResult.currentStepNumber || 1;
    const total = flowResult.totalSteps || 1;
    const pct = Math.min(100, Math.round((stepNum / total) * 100));
    const collectedEntries = Object.entries(flowResult.collectedData || {}).filter(
      ([, v]) => v !== null && v !== undefined && v !== ""
    );

    return (
      <div className="w-full max-w-md overflow-hidden rounded-md border border-[#C3D2EA] bg-white shadow-sm">
        <div className="border-b border-line bg-teal-50/70 px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#0F766E]">
            <span className="truncate">{flowResult.flow?.name || "Guided Flow"}</span>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="rounded-sm bg-white px-2 py-0.5 text-[10px] border border-teal-200">
                Step {stepNum} of {total}
              </span>
              {onSend && (
                <button
                  type="button"
                  onClick={() => onSend("cancel")}
                  className="rounded-sm border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-500 hover:border-rose-300 hover:text-rose-600"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-sm bg-white">
            <div
              className="h-full rounded-sm bg-[#0D9488] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="p-3.5">
          {collectedEntries.length > 0 && (
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {collectedEntries.map(([k, v]) => (
                <span
                  key={k}
                  className="inline-flex items-center gap-1 rounded-sm border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-800"
                >
                  <Check size={10} />
                  {String(v)}
                </span>
              ))}
            </div>
          )}

          <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-3">
            {step.label}
          </div>

          {onSend && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {(Array.isArray(step.options) && step.options.length > 0
                ? step.options
                : step.type === "boolean"
                  ? ["Yes", "No"]
                  : []
              ).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onSend(opt)}
                  className="rounded-md border border-[#0D9488]/60 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F766E] transition hover:bg-[#0D9488] hover:text-white"
                >
                  {opt}
                </button>
              ))}
              {step.required === false && (
                <button
                  type="button"
                  onClick={() => onSend("skip")}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-100"
                >
                  Skip
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}

/**
 * Expandable RAG Knowledge Base Source Citations
 */
export function RagKnowledgeCard({ results = [] }) {
  const [openIdx, setOpenIdx] = useState(null);
  if (!Array.isArray(results) || results.length === 0) return null;

  // Deduplicate by title
  const unique = [];
  const seen = new Set();
  for (const r of results) {
    if (!r?.title || seen.has(r.title)) continue;
    seen.add(r.title);
    unique.push(r);
  }

  return (
    <div className="w-full max-w-lg rounded-md border border-line bg-white/90 p-2.5 text-xs shadow-xs">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0C357A]">
          <BookOpen size={12} />
          Verified Sources:
        </span>
        {unique.slice(0, 3).map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <button
              key={item.title}
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                isOpen
                  ? "border-[#0C357A] bg-[#0C357A] text-white"
                  : "border-line bg-paper text-ink-2 hover:border-[#0C357A] hover:text-[#0C357A]"
              }`}
            >
              <span>{item.title}</span>
              {isOpen ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
            </button>
          );
        })}
      </div>
      {openIdx !== null && unique[openIdx]?.content && (
        <div className="mt-2 rounded-md border border-line bg-paper p-2.5 text-[11px] leading-relaxed text-ink-2">
          <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#0C357A]">
            {unique[openIdx].category || "Knowledge Base Excerpt"}
          </div>
          <p className="line-clamp-4 whitespace-pre-line">{unique[openIdx].content}</p>
        </div>
      )}
    </div>
  );
}
