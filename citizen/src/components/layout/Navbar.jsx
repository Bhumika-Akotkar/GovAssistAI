import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MessageSquare, PhoneCall } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageProvider";
import { useChatWidget } from "../../hooks/ChatWidgetContext";
import { Logo } from "../ui/Logo";
import { fetchCollegeConfig, FALLBACK_COLLEGE_CONFIG } from "../../lib/collegeApi";
import GoogleTranslator from "./GoogleTranslator";
import { apiUrl } from "../../lib/apiConfig";

const NAV_ITEMS = [
  { path: "/", labelKey: "nav.home" },
  { path: "/chat", labelKey: "nav.chat" },
  { path: "/voice", labelKey: "nav.voice" },
  { path: "/whatsapp", labelKey: "nav.whatsapp" },
  { path: "/help", labelKey: "nav.help" },
];

const NAV_LABELS = {
  en: {
    "nav.home": "Home",
    "nav.chat": "Admissions Chat",
    "nav.voice": "Voice Desk",
    "nav.whatsapp": "WhatsApp",
    "nav.help": "Help & Contact",
  },
  hi: {
    "nav.home": "होम",
    "nav.chat": "सहायता चैट",
    "nav.voice": "वॉयस डेस्क",
    "nav.whatsapp": "व्हाट्सएप",
    "nav.help": "संपर्क और सहायता",
  },
};

export function Navbar() {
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
    fetch(apiUrl("/api/auth/logout"), { method: "POST" }).catch(() => {});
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
    <nav className={`nav ${isScrolled ? "scrolled" : ""}`} id="nav">
      <div className="nav-inner">
        <Link to="/" className="logo">
          <Logo size={32} className="rounded-md" />
          <div className="flex flex-col leading-none">
            <span className="font-display text-base font-bold tracking-tight text-ink">
              {college.shortName || "HITM"}
            </span>
            <span className="hidden sm:block text-[10px] font-medium uppercase tracking-wider text-ink-3">
              Admissions 2026-27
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
          <a
            href={`tel:${tollFree}`}
            className="hidden xl:inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-300"
          >
            <PhoneCall className="h-3.5 w-3.5 text-[#0D9488]" />
            <span>{tollFree}</span>
          </a>

          <GoogleTranslator />

          {!location.pathname.startsWith("/chat") && (
            <button
              type="button"
              onClick={() => openChat()}
              className="hidden lg:inline-flex items-center gap-1.5 rounded-md bg-[#0D9488] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0F766E]"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Ask AI</span>
            </button>
          )}

          {isLoggedIn ? (
            <div className="ml-1 flex items-center gap-2">
              <Link
                to="/admin/college"
                className="flex h-7 w-7 items-center justify-center rounded-md bg-[#123163] text-xs font-bold text-white"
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
              className="ml-1 hidden sm:inline-flex rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#123163] hover:text-[#123163]"
            >
              Admin
            </Link>
          )}

          <button
            className="md:hidden ml-1 flex h-8 w-8 items-center justify-center rounded-md border border-line bg-white text-ink"
            aria-label="Menu"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <div className="relative h-[14px] w-[18px]">
              <span className={`absolute left-0 h-[2px] w-full rounded-sm bg-current transition-all duration-300 ${isMenuOpen ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 top-1/2 h-[2px] w-full -translate-y-1/2 rounded-sm bg-current transition-all duration-300 ${isMenuOpen ? "opacity-0" : "opacity-100"}`} />
              <span className={`absolute left-0 h-[2px] w-full rounded-sm bg-current transition-all duration-300 ${isMenuOpen ? "top-1/2 -translate-y-1/2 -rotate-45" : "bottom-0"}`} />
            </div>
          </button>
        </div>
      </div>

      <div className={`md:hidden absolute top-[var(--nav-h)] left-0 w-full bg-white border-b border-line shadow-lg flex flex-col py-2 px-5 z-50 transition-all duration-300 origin-top ${isMenuOpen ? "opacity-100 scale-y-100" : "opacity-0 scale-y-0 pointer-events-none"}`}>
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            onClick={() => setIsMenuOpen(false)}
            className={`py-3 text-sm font-medium border-b border-line/60 last:border-0 ${
              location.pathname === item.path ? "text-[#0D9488] font-semibold" : "text-ink"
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
          className="my-2 inline-flex items-center justify-center gap-2 rounded-md bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white"
        >
          <MessageSquare className="h-4 w-4" />
          Ask Admissions AI
        </button>
        <Link
          to="/admin/college"
          onClick={() => setIsMenuOpen(false)}
          className="py-2.5 text-sm font-semibold text-[#123163]"
        >
          Admin Portal
        </Link>
      </div>
    </nav>
  );
}
