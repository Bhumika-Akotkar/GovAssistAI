import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MessageSquare, PhoneCall } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageProvider";
import { useChatWidget } from "../../hooks/ChatWidgetContext";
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
    "nav.home": "Admissions & Programs",
    "nav.chat": "Admissions Chat",
    "nav.voice": "Voice Desk",
    "nav.whatsapp": "WhatsApp",
    "nav.help": "Contact & Help",
  },
  hi: {
    "nav.home": "कॉलेज पोर्टल",
    "nav.chat": "सहायता चैट",
    "nav.voice": "वॉयस डेस्क",
    "nav.whatsapp": "व्हाट्सएप",
    "nav.help": "संपर्क और सहायता",
  },
};

export function Navbar({ hideTopBar = false }) {
  const location = useLocation();
  const { language } = useLanguage();
  const { openChat } = useChatWidget();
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
  const tollFree = college.tollFreeNumber || "+18389664013";

  return (
    <>
      {!hideTopBar && (
        <div className="topbar hidden md:block">
          <div className="topbar-inner">
            <span className="topbar-tag">
              <span className="font-semibold text-amber-400">
                {college.admissionsOpen
                  ? `Admissions ${college.academicYear || "2026-27"} Open`
                  : "24x7 Student Helpdesk"}
              </span>
              <span className="text-slate-300">
                · Merit Scholarships Up to 100% · 12 Languages Supported
              </span>
            </span>
            <div className="topbar-links">
              <a href={`tel:${tollFree}`} className="font-medium text-slate-200 hover:text-amber-300">
                <PhoneCall className="h-3.5 w-3.5 text-amber-400" />
                <span>Helpline: {tollFree}</span>
              </a>
              <Link to="/admin/college" className="text-slate-200 hover:text-amber-300">
                <span>Admin Portal</span>
              </Link>
              <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] font-medium text-white">
                {language.nativeLabel || language.label}
              </span>
            </div>
          </div>
        </div>
      )}

      <nav className={`nav ${isScrolled ? "scrolled" : ""}`} id="nav">
        <div className="nav-inner">
          <Link to="/" className="logo">
            <Logo size={38} className="rounded-lg" />
            <div className="flex flex-col leading-none">
              <span className="font-display text-lg font-bold tracking-tight text-ink">
                {college.shortName || "HITM"}
              </span>
              <span className="hidden sm:block text-[10px] font-medium uppercase tracking-wider text-ink-3">
                Admissions Portal
              </span>
            </div>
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

            {!location.pathname.startsWith("/chat") && (
              <button
                type="button"
                onClick={() => openChat()}
                className="hidden lg:inline-flex items-center gap-1.5 rounded-lg bg-[#123163] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1B458B]"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Ask Helpdesk</span>
              </button>
            )}

            {isLoggedIn ? (
              <div className="ml-2 flex items-center gap-2">
                <Link
                  to="/admin/college"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#123163] text-xs font-bold text-white"
                  title="Admin Studio"
                >
                  A
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-xs font-semibold text-ink-2 hover:text-[#C2410C]"
                  title="Logout"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/admin/login"
                className="ml-1 hidden sm:inline-flex rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink-2 transition hover:border-[#123163] hover:text-[#123163]"
              >
                Admin
              </Link>
            )}

            <button
              className="md:hidden ml-2 flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-white text-ink"
              aria-label="Menu"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <div className="relative h-[14px] w-[18px]">
                <span className={`absolute left-0 h-[2px] w-full rounded-full bg-current transition-all duration-300 ${isMenuOpen ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0"}`} />
                <span className={`absolute left-0 top-1/2 h-[2px] w-full -translate-y-1/2 rounded-full bg-current transition-all duration-300 ${isMenuOpen ? "opacity-0" : "opacity-100"}`} />
                <span className={`absolute left-0 h-[2px] w-full rounded-full bg-current transition-all duration-300 ${isMenuOpen ? "top-1/2 -translate-y-1/2 -rotate-45" : "bottom-0"}`} />
              </div>
            </button>
          </div>
        </div>

        <div className={`md:hidden absolute top-[var(--nav-h)] left-0 w-full bg-white border-b border-line shadow-lg flex flex-col py-2 px-6 z-50 transition-all duration-300 origin-top ${isMenuOpen ? "opacity-100 scale-y-100" : "opacity-0 scale-y-0 pointer-events-none"}`}>
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsMenuOpen(false)}
              className={`py-3.5 text-base font-medium border-b border-line/60 last:border-0 ${
                location.pathname === item.path ? "text-[#123163] font-semibold" : "text-ink"
              }`}
            >
              {labels[item.labelKey]}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => {
              setIsMenuOpen(false);
              openChat();
            }}
            className="my-2 inline-flex items-center justify-center gap-2 rounded-lg bg-[#123163] px-4 py-3 text-sm font-semibold text-white"
          >
            <MessageSquare className="h-4 w-4" />
            Ask Admissions Helpdesk
          </button>
          <Link
            to="/admin/college"
            onClick={() => setIsMenuOpen(false)}
            className="py-3 text-sm font-semibold text-[#123163]"
          >
            Admin Portal
          </Link>
        </div>
      </nav>
    </>
  );
}
