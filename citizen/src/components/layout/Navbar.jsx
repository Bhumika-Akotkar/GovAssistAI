import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Home,
  MessageSquare,
  Mic,
  MessageCircle,
  HelpCircle,
  PhoneCall,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  Calculator,
  Award,
  CalendarCheck,
  Search,
  Shield,
} from "lucide-react";
import { useLanguage } from "../../i18n/LanguageProvider";
import { useChatWidget } from "../../hooks/ChatWidgetContext";
import { Logo } from "../ui/Logo";
import { fetchCollegeConfig, FALLBACK_COLLEGE_CONFIG } from "../../lib/collegeApi";
import GoogleTranslator from "./GoogleTranslator";
import { apiUrl } from "../../lib/apiConfig";

const NAV_ITEMS = [
  { path: "/", labelKey: "nav.home", icon: Home },
  { path: "/chat", labelKey: "nav.chat", icon: MessageSquare },
  { path: "/voice", labelKey: "nav.voice", icon: Mic },
  { path: "/whatsapp", labelKey: "nav.whatsapp", icon: MessageCircle },
  { path: "/help", labelKey: "nav.help", icon: HelpCircle },
];

const QUICK_JUMP_ITEMS = [
  { id: "programs", label: "Courses & Seats", desc: "Explore UG, PG & Ph.D. programs", icon: GraduationCap },
  { id: "fee-calculator", label: "Fee Calculator", desc: "Tuition, hostel & scholarship waiver", icon: Calculator },
  { id: "scholarships", label: "Scholarships", desc: "Merit, EWS & govt grants", icon: Award },
  { id: "admissions-timeline", label: "Admissions 2026", desc: "Key dates & inquiry form", icon: CalendarCheck },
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
    "nav.chat": "एआई चैट",
    "nav.voice": "वॉयस डेस्क",
    "nav.whatsapp": "व्हाट्सएप",
    "nav.help": "सहायता",
  },
};

export function Navbar({ hideTopBar = false }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { openChat } = useChatWidget();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");
  const [college, setCollege] = useState(FALLBACK_COLLEGE_CONFIG);
  const exploreRef = useRef(null);

  const token = localStorage.getItem("citizen_token");
  const isLoggedIn = !!token;

  useEffect(() => {
    fetchCollegeConfig().then(setCollege).catch(() => {});
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (exploreRef.current && !exploreRef.current.contains(e.target)) {
        setExploreOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("citizen_token");
    fetch(apiUrl("/api/auth/logout"), { method: "POST" }).catch(() => {});
    navigate("/");
    window.location.reload();
  };

  const handleJump = (sectionId) => {
    setExploreOpen(false);
    setIsMenuOpen(false);
    if (location.pathname === "/") {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    navigate("/");
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 150);
  };

  const handleQuickSearchSubmit = (e) => {
    e.preventDefault();
    const q = quickSearch.trim();
    if (!q) return;
    setQuickSearch("");
    openChat({ prompt: q });
  };

  const labels = NAV_LABELS[language.code] || NAV_LABELS.en;
  const tollFree = college.tollFreeNumber || "+18389664013";

  return (
    <header
      id="nav"
      className={`sticky top-0 z-50 w-full bg-white transition-shadow duration-200 ${
        isScrolled ? "shadow-[0_8px_28px_-12px_rgba(15,20,35,0.14)]" : "border-b border-line"
      }`}
    >
      {/* Top University Utility Bar (matches reference UI) */}
      {!hideTopBar && (
        <div className="hidden lg:block border-b border-line/80 bg-[#FAF9F6]">
          <div className="mx-auto flex h-10 max-w-[1280px] items-center justify-between gap-4 px-6">
            <div className="flex items-center gap-4 text-[11px] font-medium text-ink-3">
              <button type="button" onClick={() => handleJump("programs")} className="hover:text-[#F06A2E] transition">
                Programs
              </button>
              <button type="button" onClick={() => handleJump("fee-calculator")} className="hover:text-[#F06A2E] transition">
                Fee Calculator
              </button>
              <button type="button" onClick={() => handleJump("scholarships")} className="hover:text-[#F06A2E] transition">
                Scholarships
              </button>
              <Link to="/admin/login" className="hover:text-[#3B43C6] transition">
                Admin Studio
              </Link>
              <a href={`tel:${tollFree}`} className="inline-flex items-center gap-1 text-ink-2 hover:text-[#0D7A6F]">
                <PhoneCall className="h-3 w-3 text-[#0D7A6F]" />
                <span>{tollFree}</span>
              </a>
            </div>

            <div className="flex items-center gap-2.5">
              <GoogleTranslator />

              <form onSubmit={handleQuickSearchSubmit} className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-4" />
                <input
                  type="search"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder="Ask AI or search courses…"
                  className="h-7 w-52 rounded-md border border-line bg-white pl-8 pr-2.5 text-[11px] text-ink placeholder:text-ink-4 focus:border-[#3B43C6] focus:outline-none"
                />
              </form>

              {isLoggedIn ? (
                <div className="flex items-center gap-1.5">
                  <Link
                    to="/admin/college"
                    className="inline-flex h-7 items-center gap-1 rounded-md bg-[#3B43C6] px-3 text-[11px] font-semibold text-white transition hover:bg-[#2E35A8]"
                  >
                    <Shield className="h-3 w-3" />
                    <span>Studio</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="h-7 rounded-md px-2 text-[11px] font-semibold text-ink-3 hover:text-danger"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex h-7 items-center gap-1 rounded-md bg-[#3B43C6] px-3.5 text-[11px] font-semibold text-white transition hover:bg-[#2E35A8]"
                >
                  <span>Log In</span>
                  <ChevronRight className="h-3 w-3" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Navigation Row */}
      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5 group">
          <Logo size={34} className="rounded-lg shadow-xs transition-transform group-hover:scale-105" />
          <div className="flex flex-col leading-none">
            <span className="font-display text-sm font-extrabold tracking-tight text-ink sm:text-base">
              {college.shortName || "HITM"}
            </span>
            <span className="hidden sm:block text-[10px] font-medium text-ink-3 mt-0.5">
              {college.collegeName}
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const active =
              item.path === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition ${
                  active
                    ? "bg-[#FAF0EA] text-[#F06A2E] font-semibold"
                    : "text-ink-2 hover:bg-paper-2 hover:text-ink"
                }`}
              >
                <span>{labels[item.labelKey]}</span>
              </Link>
            );
          })}

          <div className="relative" ref={exploreRef}>
            <button
              type="button"
              onClick={() => setExploreOpen((v) => !v)}
              aria-expanded={exploreOpen}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[13px] font-medium text-ink-2 transition hover:bg-paper-2 hover:text-ink"
            >
              <span>Academics &amp; Aid</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-ink-3 transition-transform duration-200 ${
                  exploreOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {exploreOpen && (
              <div className="absolute left-0 top-full mt-2 w-72 rounded-lg border border-line bg-white p-2 shadow-lg z-50">
                <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-3">
                  Quick Jump to Campus Tools
                </div>
                {QUICK_JUMP_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleJump(item.id)}
                      className="flex w-full items-start gap-3 rounded-lg p-2.5 text-left transition hover:bg-[#FAF0EA]/70 group"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#FAF0EA] text-[#F06A2E] group-hover:bg-[#F06A2E] group-hover:text-white transition-colors">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-ink group-hover:text-[#F06A2E]">
                          {item.label}
                        </div>
                        <div className="text-[11px] text-ink-3 truncate">{item.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        {/* Right Primary CTA */}
        <div className="flex items-center gap-2">
          <div className="lg:hidden">
            <GoogleTranslator />
          </div>

          {!location.pathname.startsWith("/chat") && (
            <button
              type="button"
              onClick={() => openChat()}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#F06A2E] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#D9551C]"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Ask Aria AI</span>
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="md:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-white text-ink transition hover:bg-paper-2"
            aria-label="Toggle navigation menu"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <div className="relative h-[14px] w-[18px]">
              <span
                className={`absolute left-0 h-[2px] w-full rounded-sm bg-current transition-all duration-300 ${
                  isMenuOpen ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 top-1/2 h-[2px] w-full -translate-y-1/2 rounded-sm bg-current transition-all duration-300 ${
                  isMenuOpen ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`absolute left-0 h-[2px] w-full rounded-sm bg-current transition-all duration-300 ${
                  isMenuOpen ? "top-1/2 -translate-y-1/2 -rotate-45" : "bottom-0"
                }`}
              />
            </div>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div
        className={`md:hidden absolute top-full left-0 w-full bg-white border-b border-line shadow-xl flex flex-col py-3 px-4 z-50 transition-all duration-200 origin-top ${
          isMenuOpen ? "opacity-100 scale-y-100" : "opacity-0 scale-y-95 pointer-events-none"
        }`}
      >
        <div className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.path === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMenuOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active ? "bg-[#FAF0EA] text-[#F06A2E] font-semibold" : "text-ink-2 hover:bg-paper-2"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-[#F06A2E]" : "text-ink-3"}`} />
                {labels[item.labelKey]}
              </Link>
            );
          })}
        </div>

        <div className="my-3 border-t border-line pt-3">
          <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-3">
            Campus Tools
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {QUICK_JUMP_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleJump(item.id)}
                  className="flex items-center gap-2 rounded-lg border border-line bg-paper px-2.5 py-2 text-left text-xs font-medium text-ink-2 hover:border-[#F06A2E]"
                >
                  <Icon className="h-3.5 w-3.5 text-[#F06A2E] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsMenuOpen(false);
            openChat();
          }}
          className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#F06A2E] px-4 py-2.5 text-sm font-semibold text-white shadow-xs"
        >
          <MessageSquare className="h-4 w-4" />
          Ask Admissions AI
        </button>

        <div className="mt-3 flex items-center justify-between border-t border-line pt-3 px-1">
          <Link
            to="/login"
            onClick={() => setIsMenuOpen(false)}
            className="text-xs font-semibold text-[#3B43C6]"
          >
            Student Login
          </Link>
          <Link
            to="/admin/college"
            onClick={() => setIsMenuOpen(false)}
            className="text-xs font-semibold text-ink-2"
          >
            Admin Studio →
          </Link>
        </div>
      </div>
    </header>
  );
}
