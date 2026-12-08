import { useState } from 'react';
import { FileText, CheckSquare, Square, ShieldCheck } from 'lucide-react';

/**
 * DocumentListCard
 * Renders a structured, interactive checklist of required documents.
 */
export function DocumentListCard({ schemeName, documents = [] }) {
  const [checked, setChecked] = useState(() => new Set());

  if (!documents || documents.length === 0) return null;

  const docList = Array.isArray(documents)
    ? documents
    : String(documents).split(/,|\n|\u2022/).map(d => d.trim()).filter(Boolean);

  const toggle = (idx) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <div className="w-full my-3 rounded-md border border-line bg-white shadow-xs overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-[#123163] text-white">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-md bg-white/15 flex items-center justify-center text-amber-300 shrink-0">
            <FileText size={16} />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-sm text-white">Required Documents Checklist</h3>
            <p className="text-[11px] text-blue-100 truncate max-w-xs">{schemeName || 'Admissions & Verification'}</p>
          </div>
        </div>
        <span className="text-[11px] font-semibold bg-white/15 px-2.5 py-1 rounded-full text-white shrink-0">
          {checked.size}/{docList.length} Ready
        </span>
      </div>

      <div className="p-3.5 space-y-2 bg-[#F5F8FD]">
        {docList.map((doc, idx) => {
          const isChecked = checked.has(idx);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => toggle(idx)}
              className={`w-full text-left flex items-start gap-3 p-3 rounded-md border transition-all ${
                isChecked
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : 'bg-white border-line hover:border-[#9BB3DB]'
              }`}
            >
              <div className={`mt-0.5 shrink-0 ${isChecked ? 'text-emerald-600' : 'text-[#0C357A]'}`}>
                {isChecked ? <CheckSquare size={16} /> : <Square size={16} />}
              </div>
              <div className={`flex-1 text-xs font-medium leading-snug ${isChecked ? 'line-through text-ink-3' : 'text-ink'}`}>
                {doc}
              </div>
              <span className={`shrink-0 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${
                isChecked
                  ? 'text-emerald-700 bg-emerald-100 border-emerald-200'
                  : 'text-[#0C357A] bg-[#EBF1FA] border-[#C3D2EA]'
              }`}>
                {isChecked ? 'Ready' : 'Required'}
              </span>
            </button>
          );
        })}
      </div>

      <div className="px-4 py-2.5 bg-[#EBF1FA] border-t border-line flex items-center gap-2 text-[11.5px] text-[#0C357A]">
        <ShieldCheck size={14} className="text-[#0C357A] shrink-0" />
        <span>Keep original copies along with 2 self-attested photocopies ready for reporting.</span>
      </div>
    </div>
  );
}

export default DocumentListCard;
