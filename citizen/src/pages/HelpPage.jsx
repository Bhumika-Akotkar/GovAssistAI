import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PhoneCall, Mail, MapPin, MessageSquare, Mic, MessageCircle } from "lucide-react";
import { fetchCollegeConfig, FALLBACK_COLLEGE_CONFIG } from "../lib/collegeApi";

export default function HelpPage() {
  const [college, setCollege] = useState(FALLBACK_COLLEGE_CONFIG);

  useEffect(() => {
    fetchCollegeConfig().then(setCollege).catch(() => {});
  }, []);

  const tollFree = college.tollFreeNumber || "+18389664013";

  return (
    <div className="bg-paper py-12 px-4 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">Student Support</span>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink">Help & Admissions Desk</h1>
          <p className="mt-2 text-sm text-ink-2">
            Reach {college.collegeName} anytime through our AI channels or direct admissions office.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-line bg-white p-5">
            <PhoneCall className="h-5 w-5 text-forest" />
            <h2 className="mt-3 text-sm font-bold text-ink">Toll-Free AI Calling</h2>
            <a href={`tel:${tollFree}`} className="mt-1 block text-sm font-semibold text-forest hover:underline">
              {tollFree}
            </a>
            <p className="mt-1 text-xs text-ink-3">24x7 instant voice answers + counselor transfer.</p>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5">
            <Mail className="h-5 w-5 text-terra" />
            <h2 className="mt-3 text-sm font-bold text-ink">Admissions Email</h2>
            <a href={`mailto:${college.supportEmail}`} className="mt-1 block text-sm font-semibold text-ink hover:underline">
              {college.supportEmail}
            </a>
            <p className="mt-1 text-xs text-ink-3">For document review & fee demand letters.</p>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5">
            <MapPin className="h-5 w-5 text-forest" />
            <h2 className="mt-3 text-sm font-bold text-ink">Campus Address</h2>
            <p className="mt-1 text-xs text-ink-2">{college.campusAddress}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-6">
          <h2 className="font-display text-lg font-bold text-ink">Choose Your AI Channel</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link to="/chat" className="inline-flex items-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-xs font-semibold text-white">
              <MessageSquare className="h-4 w-4" /> Open Web Chat
            </Link>
            <Link to="/voice" className="inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-xs font-semibold text-ink">
              <Mic className="h-4 w-4" /> Open Web Voice
            </Link>
            <Link to="/whatsapp" className="inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-xs font-semibold text-ink">
              <MessageCircle className="h-4 w-4 text-[#16A34A]" /> WhatsApp QR & Link
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
