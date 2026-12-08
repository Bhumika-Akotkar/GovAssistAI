import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Mail, PhoneCall } from "lucide-react";
import { Logo } from "../ui/Logo";
import { fetchCollegeConfig, FALLBACK_COLLEGE_CONFIG } from "../../lib/collegeApi";

export function Footer() {
  const [college, setCollege] = useState(FALLBACK_COLLEGE_CONFIG);

  useEffect(() => {
    fetchCollegeConfig().then(setCollege).catch(() => {});
  }, []);

  const tollFree = college.tollFreeNumber || "+18389664013";

  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="brand-col">
            <div className="logo">
              <Logo size={46} className="rounded-xl" />
              <div className="flex flex-col">
                <span className="font-display text-xl font-extrabold text-white">
                  {college.shortName || "HITM"}{" "}
                  <em className="not-italic text-[#FB923C]">AI</em>
                </span>
                <span className="text-xs font-medium text-blue-200/75">
                  {college.collegeName}
                </span>
              </div>
            </div>
            <p>
              24x7 AI student guidance for Admissions, Fee Structures,
              Scholarships, Courses, and Campus Support across Web Chat, Voice,
              WhatsApp, and Toll-Free Calling.
            </p>
            <div className="mt-5 space-y-2 text-xs text-slate-300/90">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>{college.campusAddress}</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneCall className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                <a href={`tel:${tollFree}`} className="hover:text-amber-300">
                  {tollFree}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                <a href={`mailto:${college.supportEmail}`} className="hover:text-amber-300">
                  {college.supportEmail}
                </a>
              </div>
            </div>
          </div>

          <div>
            <h5>Admissions &amp; Programs</h5>
            <ul>
              <li><a href="#programs">Courses &amp; Seats</a></li>
              <li><a href="#fee-calculator">Fee Calculator</a></li>
              <li><a href="#scholarships">Scholarships</a></li>
              <li><a href="#admissions-timeline">Admissions Process</a></li>
              <li><a href="#faqs">FAQs</a></li>
            </ul>
          </div>

          <div>
            <h5>AI Channels</h5>
            <ul>
              <li><Link to="/chat">Web AI Chatbot</Link></li>
              <li><Link to="/voice">Web AI Voice Agent</Link></li>
              <li><Link to="/whatsapp">WhatsApp Assistant</Link></li>
              <li><a href={`tel:${tollFree}`}>Toll-Free AI Call</a></li>
            </ul>
          </div>

          <div>
            <h5>Admin &amp; Support</h5>
            <ul>
              <li><Link to="/admin/college">College Settings</Link></li>
              <li><Link to="/admin/knowledge">RAG Knowledge Base</Link></li>
              <li><Link to="/admin/flows">Custom Flow Builder</Link></li>
              <li><Link to="/help">Help &amp; Campus Address</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {college.collegeName} · All rights reserved.
          </span>
          <span className="made">
            <span className="dot" /> Powered by RAG Knowledge Base &amp; Customizable AI Flows
          </span>
        </div>
      </div>
    </footer>
  );
}
