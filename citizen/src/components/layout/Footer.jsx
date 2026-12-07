import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Logo } from "../ui/Logo";
import { fetchCollegeConfig, FALLBACK_COLLEGE_CONFIG } from "../../lib/collegeApi";

export function Footer() {
  const [college, setCollege] = useState(FALLBACK_COLLEGE_CONFIG);

  useEffect(() => {
    fetchCollegeConfig().then(setCollege).catch(() => {});
  }, []);

  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="brand-col">
            <div className="logo">
              <Logo size={48} className="rounded-[12px]" />
              <span>
                {college.shortName || "Horizon"} <em className="logo-em">AI</em>
              </span>
            </div>
            <p>
              {college.collegeName} — 24x7 AI student guidance for Admissions,
              Fee Structures, Scholarships, Courses, and Campus Support across
              Web Chat, Voice, WhatsApp, and Toll-Free Calling.
            </p>
          </div>
          <div>
            <h5>Admissions & Data</h5>
            <ul>
              <li><a href="#programs">Courses & Seats</a></li>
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
              <li><a href={`tel:${college.tollFreeNumber || "+18389664013"}`}>Toll-Free AI Call</a></li>
            </ul>
          </div>
          <div>
            <h5>Admin & Support</h5>
            <ul>
              <li><Link to="/admin/college">College Settings</Link></li>
              <li><Link to="/admin/knowledge">RAG Knowledge Base</Link></li>
              <li><Link to="/admin/flows">Custom Flow Builder</Link></li>
              <li><Link to="/help">Help & Campus Address</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {college.collegeName} · All rights reserved.
          </span>
          <span className="made">
            <span className="dot"></span> Powered by RAG Knowledge Base & Customizable AI Flows
          </span>
        </div>
      </div>
    </footer>
  );
}
