import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  PhoneCall,
  Mail,
  MapPin,
  MessageSquare,
  Mic,
  MessageCircle,
  Clock,
  ArrowRight,
} from "lucide-react";
import { fetchCollegeConfig, FALLBACK_COLLEGE_CONFIG } from "../lib/collegeApi";
import { useChatWidget } from "../hooks/ChatWidgetContext";

export default function HelpPage() {
  const [college, setCollege] = useState(FALLBACK_COLLEGE_CONFIG);
  const { openChat } = useChatWidget();

  useEffect(() => {
    fetchCollegeConfig().then(setCollege).catch(() => {});
  }, []);

  const tollFree = college.tollFreeNumber || "+18389664013";

  return (
    <div className="bg-paper">
      {/* Header Banner */}
      <section className="bg-[#0D2349] py-12 px-4 text-white sm:px-6">
        <div className="mx-auto max-w-5xl">
          <span className="inline-block rounded-md border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
            Student Support Desk
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
            Help &amp; Admissions Desk
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
            Reach {college.collegeName} anytime through our chat helpdesk, voice desk,
            WhatsApp, or campus admissions office.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-3">
          <div className="rounded-xl border border-line bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#123163]">
              <PhoneCall className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-display text-base font-bold text-ink">Toll-Free Helpline</h2>
            <a
              href={`tel:${tollFree}`}
              className="mt-1 block text-sm font-bold text-[#123163] hover:underline"
            >
              {tollFree}
            </a>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-3">
              24x7 phone guidance with transfer to an admissions counselor.
            </p>
          </div>

          <div className="rounded-xl border border-line bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-[#C2410C]">
              <Mail className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-display text-base font-bold text-ink">Admissions Email</h2>
            <a
              href={`mailto:${college.supportEmail}`}
              className="mt-1 block text-sm font-bold text-ink hover:text-[#123163] hover:underline"
            >
              {college.supportEmail}
            </a>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-3">
              For document review, bonafide certificates &amp; education loan letters.
            </p>
          </div>

          <div className="rounded-xl border border-line bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <MapPin className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-display text-base font-bold text-ink">Campus Address</h2>
            <p className="mt-1 text-xs font-medium leading-relaxed text-ink-2">
              {college.campusAddress}
            </p>
            <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-ink-3">
              <Clock className="h-3.5 w-3.5 text-[#123163]" /> Mon–Sat, 9:00 AM – 6:00 PM
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-ink">Choose Your Support Channel</h2>
          <p className="mt-1 text-xs text-ink-3">
            Open the quick chat popup right here, or switch to full-screen Chat, Voice, or WhatsApp.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => openChat()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#C2410C] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#9A3412]"
            >
              <MessageSquare className="h-4 w-4" /> Open Quick Chat Popup
            </button>
            <Link
              to="/chat"
              className="inline-flex items-center gap-2 rounded-lg bg-[#123163] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1B458B]"
            >
              <MessageSquare className="h-4 w-4" /> Full Web Chat <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/voice"
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-paper px-5 py-2.5 text-xs font-semibold text-ink transition hover:border-[#123163]"
            >
              <Mic className="h-4 w-4 text-[#C2410C]" /> Open Voice Desk
            </Link>
            <Link
              to="/whatsapp"
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-paper px-5 py-2.5 text-xs font-semibold text-ink transition hover:border-teal-700"
            >
              <MessageCircle className="h-4 w-4 text-teal-700" /> WhatsApp QR &amp; Link
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
