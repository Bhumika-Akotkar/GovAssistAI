import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageProvider";
import { Logo } from "../ui/Logo";
import { fetchCollegeConfig, FALLBACK_COLLEGE_CONFIG } from "../../lib/collegeApi";
import GoogleTranslator from "./GoogleTranslator";

const NAV_ITEMS = [
  { path: "/", labelKey: "nav.home" },
  { path: "/chat", labelKey: "nav.chat" },
  { path: "/voice", labelKey: "nav.voice" },
  { path: "/whatsapp", labelKey: "nav.whatsapp" },
  { path: "/help", labelKey: "nav.help" },
];

const NAV_LABELS = {
  en: {
    "nav.home": "Campus & Data",
    "nav.chat": "AI Chatbot",
    "nav.voice": "AI Voice",
    "nav.whatsapp": "WhatsApp",
    "nav.help": "Help & Helpline",
  },
  hi: {
    "nav.home": "कॉलेज पोर्टल",
    "nav.chat": "एआई चैटबॉट",
    "nav.voice": "एआई वॉयस",
    "nav.whatsapp": "व्हाट्सएप",
    "nav.help": "सहायता",
  },
};

export function Navbar({ hideTopBar = false }) {
  const location = useLocation();
  const { language } = useLanguage();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [college, setCollege] = useState(FALLBACK_COLLEGE_CONFIG);
  const navigate = useNavigate();
  const token = localStorage.getItem("citizen_token");
  const isLoggedIn = !!token;

  useEffect(() => {
    fetchCollegeConfig().then(setCollege).catch(() => {});
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("citizen_token");
    fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    navigate("/");
    window.location.reload();
  };

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const labels = NAV_LABELS[language.code] || NAV_LABELS.en;

  return (
    <>
      {!hideTopBar && (
        <div className="topbar hidden md:block">
          <div className="topbar-inner">
            <span className="topbar-tag">
              <span className="topbar-dot"></span>
              <span>
                {college.admissionsOpen ? `Admissions ${college.academicYear || "2026-27"} Open` : "24x7 Student AI Helpdesk"} · Toll-Free AI Calling & Multilingual Support
              </span>
            </span>
            <div className="topbar-links">
              <a href={`tel:${college.tollFreeNumber || "+18389664013"}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <span>Toll-Free: {college.tollFreeNumber || "+18389664013"}</span>
              </a>
              <Link to="/admin/college" className="hover:underline">
                <span>Admin Studio</span>
              </Link>
              <span>{language.nativeLabel || language.label}</span>
            </div>
          </div>
        </div>
      )}

      <nav className={`nav ${isScrolled ? "scrolled" : ""}`} id="nav">
        <div className="nav-inner">
          <Link to="/" className="logo">
            <Logo size={40} className="rounded-[10px]" />
            <span>
              {college.shortName || "Horizon"}
              <span className="logo-em">AI</span>
            </span>
          </Link>

          <div className="nav-links hidden md:flex">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link ${location.pathname === item.path ? "active" : ""}`}
              >
                {labels[item.labelKey]}
              </Link>
            ))}
          </div>

          <div className="nav-actions">
            <GoogleTranslator />

            {isLoggedIn ? (
              <div style={{ position: "relative", display: "flex", alignItems: "center", gap: "8px", marginLeft: "12px" }}>
                <Link
                  to="/admin/college"
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    background: "var(--forest)",
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "bold",
                    fontSize: "14px",
                  }}
                  title="Admin Studio"
                >
                  A
                </Link>
                <button
                  onClick={handleLogout}
                  style={{ fontSize: "0.85rem", color: "var(--ink-2)", background: "none", border: "none", cursor: "pointer" }}
                  title="Logout"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/admin/login"
                style={{ fontSize: "0.85rem", color: "var(--forest)", fontWeight: "bold", marginLeft: "12px" }}
              >
                Admin
              </Link>
            )}

            <button
              className="md:hidden flex items-center justify-center w-10 h-10 rounded-full border border-[#e6dfd0] bg-white text-[#16130f]"
              aria-label="Menu"
              style={{ marginLeft: "12px" }}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <div className="relative w-[18px] h-[14px]">
                <span className={`absolute left-0 w-full h-[2px] bg-current rounded-full transition-all duration-300 ${isMenuOpen ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0"}`}></span>
                <span className={`absolute left-0 top-1/2 -translate-y-1/2 w-full h-[2px] bg-current rounded-full transition-all duration-300 ${isMenuOpen ? "opacity-0" : "opacity-100"}`}></span>
                <span className={`absolute left-0 w-full h-[2px] bg-current rounded-full transition-all duration-300 ${isMenuOpen ? "top-1/2 -translate-y-1/2 -rotate-45" : "bottom-0"}`}></span>
              </div>
            </button>
          </div>
        </div>

        <div className={`md:hidden absolute top-[var(--nav-h)] left-0 w-full bg-white border-b border-[#e6dfd0] shadow-[0_10px_30px_-10px_rgba(22,19,15,0.14)] flex flex-col py-2 px-6 z-50 transition-all duration-300 origin-top ${isMenuOpen ? "opacity-100 scale-y-100" : "opacity-0 scale-y-0 pointer-events-none"}`}>
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsMenuOpen(false)}
              className={`py-4 text-[1.05rem] font-medium border-b border-gray-100 last:border-0 ${
                location.pathname === item.path ? "text-[#c65d3b]" : "text-[#16130f]"
              }`}
            >
              {labels[item.labelKey]}
            </Link>
          ))}
          <Link
            to="/admin/college"
            onClick={() => setIsMenuOpen(false)}
            className="py-4 text-[1.05rem] font-medium text-forest"
          >
            Admin Studio
          </Link>
        </div>
      </nav>
    </>
  );
}
