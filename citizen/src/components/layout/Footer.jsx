import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Mail, PhoneCall, ChevronRight } from "lucide-react";
import { Logo } from "../ui/Logo";
import { fetchCollegeConfig, FALLBACK_COLLEGE_CONFIG } from "../../lib/collegeApi";

export function Footer() {
  const [college, setCollege] = useState(FALLBACK_COLLEGE_CONFIG);

  useEffect(() => {
    fetchCollegeConfig().then(setCollege).catch(() => {});
  }, []);

  const tollFree = college.tollFreeNumber || "+18389664013";

  return (
    <footer className="relative z-10 bg-[#0F1423] pt-14 pb-8 text-slate-300">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        {/* Top Contact & CTA Row (matches reference UI) */}
        <div className="grid gap-6 border-b border-white/10 pb-10 md:grid-cols-[1.2fr_1fr_auto] md:items-center">
          <div className="flex items-start gap-3.5">
            <Logo size={42} className="rounded-lg shrink-0" />
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-white">
                Contact Info
              </div>
              <div className="mt-2 space-y-1 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#F06A2E] shrink-0" />
                  <span>{college.campusAddress}</span>
                </div>
                <div className="flex items-center gap-4">
                  <a href={`mailto:${college.supportEmail}`} className="inline-flex items-center gap-1.5 hover:text-white transition">
                    <Mail className="h-3.5 w-3.5 text-[#F06A2E]" />
                    <span>{college.supportEmail}</span>
                  </a>
                  <a href={`tel:${tollFree}`} className="inline-flex items-center gap-1.5 hover:text-white transition">
                    <PhoneCall className="h-3.5 w-3.5 text-[#0D7A6F]" />
                    <span>{tollFree}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-white">
              AI Channels
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <Link
                to="/chat"
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-slate-200 hover:border-[#F06A2E] hover:text-white transition"
              >
                Web Chat
              </Link>
              <Link
                to="/voice"
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-slate-200 hover:border-[#0D7A6F] hover:text-white transition"
              >
                Voice AI
              </Link>
              <Link
                to="/whatsapp"
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-slate-200 hover:border-emerald-400 hover:text-white transition"
              >
                WhatsApp
              </Link>
            </div>
          </div>

          <div>
            <Link
              to="/chat"
              className="inline-flex items-center gap-2 rounded-lg bg-[#F06A2E] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#D9551C]"
            >
              <span>Explore Programs &amp; Chat</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Bottom 4-Column Link Directory */}
        <div className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h5 className="mb-3.5 text-xs font-bold uppercase tracking-wider text-white">
              Admission
            </h5>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/#programs" className="hover:text-white transition">Courses &amp; Seats</Link></li>
              <li><Link to="/#fee-calculator" className="hover:text-white transition">Tuition Fees &amp; Calculator</Link></li>
              <li><Link to="/#scholarships" className="hover:text-white transition">Scholarships &amp; Waivers</Link></li>
              <li><Link to="/#admissions-timeline" className="hover:text-white transition">Admissions Timeline</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="mb-3.5 text-xs font-bold uppercase tracking-wider text-white">
              Quick Links
            </h5>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/chat" className="hover:text-white transition">Web AI Chatbot</Link></li>
              <li><Link to="/voice" className="hover:text-white transition">Web AI Voice Agent</Link></li>
              <li><Link to="/whatsapp" className="hover:text-white transition">WhatsApp Assistant</Link></li>
              <li><Link to="/login" className="hover:text-white transition">Student Portal Login</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="mb-3.5 text-xs font-bold uppercase tracking-wider text-white">
              Resources
            </h5>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/help" className="hover:text-white transition">Help &amp; Campus Address</Link></li>
              <li><Link to="/#faqs" className="hover:text-white transition">Admissions FAQs</Link></li>
              <li><a href={`tel:${tollFree}`} className="hover:text-white transition">24x7 Toll-Free Helpline</a></li>
              <li><Link to="/sync" className="hover:text-white transition">Offline Sync Status</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="mb-3.5 text-xs font-bold uppercase tracking-wider text-white">
              Admin Studio
            </h5>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/admin/college" className="hover:text-white transition">College Settings</Link></li>
              <li><Link to="/admin/knowledge" className="hover:text-white transition">RAG Knowledge Base</Link></li>
              <li><Link to="/admin/flows" className="hover:text-white transition">Custom Flow Builder</Link></li>
              <li><Link to="/admin/inquiries" className="hover:text-white transition">Inquiries &amp; Leads</Link></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-[11px] text-slate-500">
          <span>
            © {new Date().getFullYear()} {college.collegeName} · All rights reserved.
          </span>
          <span>
            Powered by RAG Knowledge Base &amp; Multilingual AI Flows
          </span>
        </div>
      </div>
    </footer>
  );
}
