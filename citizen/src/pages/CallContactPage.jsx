import { useEffect, useRef, useCallback, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { Phone, PhoneCall, X, ShieldCheck } from "lucide-react";
import { fetchCollegeConfig, FALLBACK_COLLEGE_CONFIG } from "../lib/collegeApi";

export default function CallContactPage({ onClose, returnFocusRef }) {
  const navigate = useNavigate();
  const closeButtonRef = useRef(null);
  const [college, setCollege] = useState(FALLBACK_COLLEGE_CONFIG);

  useEffect(() => {
    fetchCollegeConfig().then(setCollege).catch(() => {});
  }, []);

  const helplineNumber = college.tollFreeNumber || "+18389664013";

  const close = useCallback(() => {
    if (onClose) onClose();
    else navigate("/");
  }, [navigate, onClose]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") close();
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      returnFocusRef?.current?.focus();
    };
  }, [close, returnFocusRef]);

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="call-dialog-title"
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-line bg-white px-6 py-8 shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={close}
          aria-label="Close Call dialog"
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-ink-3 transition-colors hover:bg-paper-2 hover:text-ink"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="mx-auto flex max-w-md flex-col items-center text-center">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-[#0C357A]/10 text-[#0C357A]">
            <PhoneCall className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 id="call-dialog-title" className="font-display text-2xl font-bold text-ink sm:text-3xl">
            Call {college.shortName || "College"} Toll-Free AI
          </h1>
          <p className="mt-1.5 text-sm text-ink-2">
            Speak directly with our AI calling agent for Admissions, Fee breakdowns, Scholarships, and Campus Visit bookings.
          </p>

          <div className="mt-8 w-full rounded-xl border border-[#C3D2EA] bg-[#F5F8FD] p-6 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-3">
              24x7 Toll-Free AI Helpline
            </p>
            <a
              href={`tel:${helplineNumber}`}
              className="mt-2 inline-flex items-center gap-2 text-2xl font-bold text-[#0C357A] hover:underline sm:text-3xl"
            >
              <Phone className="h-6 w-6" aria-hidden="true" />
              {helplineNumber}
            </a>
          </div>

          <a
            href={`tel:${helplineNumber}`}
            className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#123163] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[#1B458B]"
          >
            <PhoneCall className="h-4 w-4" aria-hidden="true" />
            Call Now
          </a>

          <div className="mt-8 w-full border-t border-line pt-6 text-left">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-3">
              What the AI Calling Agent handles
            </h3>
            <ul className="space-y-2.5 text-sm text-ink-2">
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-paper-2 text-xs font-semibold text-ink">1</span>
                <span>Course eligibility, entrance exam cutoffs, and admission deadlines.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-paper-2 text-xs font-semibold text-ink">2</span>
                <span>Exact tuition, hostel, mess, and scholarship fee calculations.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-paper-2 text-xs font-semibold text-ink">3</span>
                <span>Ask for a human counselor anytime for instant call transfer.</span>
              </li>
            </ul>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-ink-3">
              <ShieldCheck className="h-4 w-4 text-forest" />
              Backed by the live College RAG Knowledge Base & Custom Flows.
            </p>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
