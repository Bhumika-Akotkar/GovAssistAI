import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  GraduationCap,
  MessageSquare,
  Mic,
  PhoneCall,
  MessageCircle,
  Calculator,
  Award,
  Building2,
  Briefcase,
  CheckCircle2,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Send,
  ShieldCheck,
  Globe,
  Cpu,
  BookOpen,
  Calendar,
  MapPin,
  Users,
  Layers,
  Search,
  Sparkles,
} from "lucide-react";
import {
  FALLBACK_COLLEGE_CONFIG,
  FALLBACK_PROGRAMS,
  FALLBACK_SCHOLARSHIPS,
  fetchCollegeConfig,
  fetchCollegePrograms,
  fetchScholarships,
  fetchActiveFlows,
  submitAdmissionInquiry,
  formatINR,
} from "../lib/collegeApi";
import { useChatWidget } from "../hooks/ChatWidgetContext";

const WHY_CHOOSE_FEATURES = [
  { icon: MessageSquare, title: "24x7 Admissions Helpdesk", desc: "Instant verified answers on courses, eligibility, and cutoffs." },
  { icon: Cpu, title: "NVIDIA & Cloud Labs", desc: "Dedicated GenAI, VLSI, IoT, and FinTech simulation labs." },
  { icon: Briefcase, title: "240+ Recruiting Partners", desc: "94% placement rate with packages reaching ₹32 LPA." },
  { icon: Award, title: "Up to 100% Merit Waivers", desc: "₹4.5 Cr annual pool across merit, need-based, and STEM grants." },
  { icon: Globe, title: "12 Indian Languages", desc: "Chat or speak in Hindi, Tamil, Telugu, Marathi, Bengali, and more." },
  { icon: ShieldCheck, title: "UGC Refund Guarantee", desc: "Transparent semester installments and bank education loan support." },
  { icon: Building2, title: "Biometric Campus Hostels", desc: "AC & Non-AC twin-sharing rooms, Wi-Fi, and NCR bus connectivity." },
  { icon: Calendar, title: "Scheduled Campus Visits", desc: "Book live advisor calls or in-person campus tours anytime." },
];

const HERO_SLIDES = [
  {
    src: "/assets/corosol/home-slider-zarthi.jpg",
    tag: "Admissions 2026-27 Open",
    title: "Industry-Integrated Engineering & Cloud Labs",
    subtitle: "NAAC A+ Accredited · UG, PG & Doctoral Programs · Up to 100% Merit Scholarships",
  },
  {
    src: "/assets/corosol/glory2026.jpeg",
    tag: "240+ Recruiting Partners",
    title: "Glory 2026 · 94% Placement Record",
    subtitle: "Leading recruiters across AI, Core Engineering, Cloud & FinTech",
  },
  {
    src: "/assets/corosol/innovation-hackathon.jpeg",
    tag: "Innovation & Research",
    title: "National Innovation Hackathon & Tech Labs",
    subtitle: "Hands-on prototyping in GenAI, IoT, Robotics & Embedded Systems",
  },
  {
    src: "/assets/corosol/samadhan-2025.jpg",
    tag: "National Recognition",
    title: "Samadhan 2025 · Student Innovation Showcase",
    subtitle: "Real-world engineering solutions built by our undergraduate cohorts",
  },
  {
    src: "/assets/corosol/award-2026.jpeg",
    tag: "Academic Excellence",
    title: "Award 2026 · Recognized for Technical Education",
    subtitle: "Merit scholarships, UGC-compliant fee transparency & 12-language support",
  },
  {
    src: "/assets/corosol/coe-01.jpg",
    tag: "Centers of Excellence",
    title: "Dedicated Centers of Excellence on Campus",
    subtitle: "Industry-backed certification labs and live mentorship programs",
  },
  {
    src: "/assets/corosol/quad-torc.jpg",
    tag: "Experiential Learning",
    title: "Quad-Torc & Motorsport Engineering Teams",
    subtitle: "Student-led design, fabrication, and national competition teams",
  },
  {
    src: "/assets/corosol/ted-x.jpg",
    tag: "Campus Life & Leadership",
    title: "TEDx Campus Talks & Global Speaker Series",
    subtitle: "Building leadership, communication, and entrepreneurial vision",
  },
  {
    src: "/assets/corosol/silver-jublee-01.jpg",
    tag: "25+ Years of Legacy",
    title: "Silver Jubilee Legacy of Academic Excellence",
    subtitle: "Over two decades of alumni impact across global enterprises",
  },
  {
    src: "/assets/corosol/celebrities.jpg",
    tag: "Vibrant Campus Culture",
    title: "Annual Cultural & Technical Festivals",
    subtitle: "Dynamic student clubs, national fests, and holistic campus life",
  },
];

const DEFAULT_FLOWS = [
  { slug: "admission-guide", name: "Guided Admission Assistant", description: "Eligibility, dates & seat checklist", category: "admission" },
  { slug: "fee-calculator", name: "Interactive Fee Calculator", description: "Tuition, hostel, mess & waiver breakdown", category: "fees" },
  { slug: "scholarship-finder", name: "Scholarship Eligibility Checker", description: "Match merit, EWS & govt scholarships", category: "scholarship" },
  { slug: "campus-visit-booking", name: "Campus Visit & Counseling", description: "Schedule an advisor call or tour", category: "custom" },
];

const UPDATES_BY_TAB = {
  notices: [
    { day: "31", month: "MAY", title: "Early Admissions & Merit Scholarship Deadline", prompt: "Share 2026-27 early admission and scholarship deadlines" },
    { day: "10", month: "JUN", title: "Counseling & Seat Allocation Round 1 Begins", prompt: "How does Round 1 counseling and seat blocking work?" },
    { day: "15", month: "JUL", title: "Orientation Week & Hostel Check-in", prompt: "Tell me about orientation and hostel check-in dates" },
  ],
  scholarships: [
    { day: "100", month: "%", title: "Horizon Merit Excellence — Up to 100% Tuition Waiver", prompt: "Check my eligibility for Horizon Merit Excellence Scholarship" },
    { day: "50", month: "%", title: "STEM & Women in Engineering Grant", prompt: "Tell me about STEM and Women in Engineering scholarships" },
    { day: "25", month: "%", title: "EWS & State Scholarship Matching", prompt: "How do I apply for EWS and government scholarships?" },
  ],
  events: [
    { day: "22", month: "JUN", title: "Live AI Campus Tour & Faculty Q&A Webinar", prompt: "I want to book a campus visit and counseling session" },
    { day: "05", month: "JUL", title: "GenAI & Cloud Engineering Open Lab Day", prompt: "Tell me about NVIDIA and Cloud labs on campus" },
    { day: "20", month: "JUL", title: "Parent & Student Fee Counseling Desk", prompt: "Explain semester installments and education loan letters" },
  ],
};

export default function HomePage() {
  const { openChat } = useChatWidget();

  const [college, setCollege] = useState(FALLBACK_COLLEGE_CONFIG);
  const [programs, setPrograms] = useState(FALLBACK_PROGRAMS);
  const [scholarships, setScholarships] = useState(FALLBACK_SCHOLARSHIPS);
  const [flows, setFlows] = useState([]);

  const [degreeFilter, setDegreeFilter] = useState("ALL");
  const [programSearch, setProgramSearch] = useState("");
  const [openFaq, setOpenFaq] = useState(0);
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [updateTab, setUpdateTab] = useState("notices");
  const [admissionTab, setAdmissionTab] = useState("menu");
  const [wayTab, setWayTab] = useState("channels");
  const [notebookTab, setNotebookTab] = useState("calculator");

  useEffect(() => {
    if (heroPaused) return undefined;
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [heroPaused]);

  const [calcSlug, setCalcSlug] = useState("btech-cse-ai");
  const [calcHostel, setCalcHostel] = useState(true);
  const [calcMess, setCalcMess] = useState(true);
  const [calcTransport, setCalcTransport] = useState(false);
  const [calcMarks, setCalcMarks] = useState("");

  const [inquiryForm, setInquiryForm] = useState({
    studentName: "",
    phone: "",
    email: "",
    programInterest: "B.Tech Computer Science & AI",
    notes: "",
  });
  const [inquiryStatus, setInquiryStatus] = useState("");

  useEffect(() => {
    fetchCollegeConfig().then(setCollege).catch(() => {});
    fetchCollegePrograms()
      .then((list) => {
        setPrograms(list);
        if (list.length > 0 && !list.some((p) => p.slug === calcSlug)) {
          setCalcSlug(list[0].slug);
        }
      })
      .catch(() => {});
    fetchScholarships().then(setScholarships).catch(() => {});
    fetchActiveFlows().then(setFlows).catch(() => {});
  }, []);

  const filteredPrograms = useMemo(() => {
    return programs.filter((p) => {
      if (degreeFilter !== "ALL" && p.degreeLevel !== degreeFilter) return false;
      if (programSearch.trim()) {
        const q = programSearch.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.department.toLowerCase().includes(q) ||
          (p.description || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [programs, degreeFilter, programSearch]);

  const departments = useMemo(() => {
    const map = new Map();
    for (const p of programs) {
      const dept = p.department || "General Studies";
      if (!map.has(dept)) {
        map.set(dept, { name: dept, programs: [], seats: 0 });
      }
      const entry = map.get(dept);
      entry.programs.push(p);
      entry.seats += Number(p.seats) || 0;
    }
    return Array.from(map.values());
  }, [programs]);

  const recruiters = useMemo(() => {
    const set = new Set();
    for (const p of programs) {
      if (Array.isArray(p.topRecruiters)) {
        p.topRecruiters.forEach((r) => set.add(r));
      }
    }
    return Array.from(set);
  }, [programs]);

  const calcProgram = useMemo(
    () => programs.find((p) => p.slug === calcSlug) || programs[0] || FALLBACK_PROGRAMS[0],
    [programs, calcSlug]
  );

  const feeSummary = useMemo(() => {
    if (!calcProgram) return null;
    const tuition = Number(calcProgram.annualTuitionFee) || 0;
    const hostel = calcHostel ? Number(calcProgram.hostelFee) || 0 : 0;
    const mess = calcMess ? Number(calcProgram.messFee) || 0 : 0;
    const transport = calcTransport ? Number(calcProgram.transportFee) || 0 : 0;
    const otherTotal = (calcProgram.otherFees || []).reduce(
      (acc, f) => acc + (Number(f.amount) || 0),
      0
    );

    const marksNum = parseFloat(calcMarks);
    let waiverPct = 0;
    let waiverName = null;
    if (!Number.isNaN(marksNum) && marksNum > 0) {
      for (const s of scholarships) {
        if (
          s.minPercentage != null &&
          marksNum >= Number(s.minPercentage) &&
          (Number(s.feeWaiverPercent) || 0) > waiverPct
        ) {
          waiverPct = Number(s.feeWaiverPercent) || 0;
          waiverName = s.name;
        }
      }
    }
    const discount = Math.round((tuition * waiverPct) / 100);
    const netTuition = Math.max(0, tuition - discount);
    const annualTotal = netTuition + hostel + mess + transport;
    return {
      tuition,
      discount,
      waiverPct,
      waiverName,
      netTuition,
      hostel,
      mess,
      transport,
      otherTotal,
      annualTotal,
      firstYearTotal: annualTotal + otherTotal,
    };
  }, [calcProgram, calcHostel, calcMess, calcTransport, calcMarks, scholarships]);

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setInquiryStatus("submitting");
    try {
      await submitAdmissionInquiry(inquiryForm);
      setInquiryStatus("success");
      setInquiryForm({
        studentName: "",
        phone: "",
        email: "",
        programInterest: programs[0]?.name || "B.Tech Computer Science & AI",
        notes: "",
      });
    } catch {
      setInquiryStatus("error");
    }
  };

  const highlights =
    Array.isArray(college.highlights) && college.highlights.length > 0
      ? college.highlights
      : FALLBACK_COLLEGE_CONFIG.highlights;

  const faqs =
    Array.isArray(college.faqs) && college.faqs.length > 0
      ? college.faqs
      : FALLBACK_COLLEGE_CONFIG.faqs;

  const displayFlows = flows.length > 0 ? flows.slice(0, 6) : DEFAULT_FLOWS;
  const tollFree = college.tollFreeNumber || "+18389664013";

  return (
    <div className="bg-[#FAF9F6] text-ink">
      {/* ── 1. FULL-WIDTH ARCHITECTURAL HERO CAROUSEL (MATCHING REFERENCE UI) ── */}
      <section
        className="relative w-full overflow-hidden border-b border-line bg-[#FAF9F6] min-h-[460px] sm:min-h-[500px] lg:min-h-[540px] flex items-center"
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
      >
        {/* Full-bleed background image carousel */}
        <div className="absolute inset-0 h-full w-full bg-[#0F1423]">
          {HERO_SLIDES.map((slide, idx) => (
            <img
              key={slide.src}
              src={slide.src}
              alt={slide.title}
              className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
                idx === heroIdx ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            />
          ))}
        </div>

        {/* Left-to-right gradient scrim: solid on left, fading completely transparent to the right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, #FAF9F6 0%, rgba(250, 249, 246, 0.88) 28%, rgba(250, 249, 246, 0.45) 46%, rgba(250, 249, 246, 0) 66%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#FAF9F6]/70 via-transparent to-transparent sm:hidden"
        />

        {/* Subtle lattice pattern on left */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-full lg:w-1/2 opacity-[0.04]"
          style={{
            backgroundImage:
              "radial-gradient(#3B43C6 1.2px, transparent 1.2px), radial-gradient(#F06A2E 1.2px, transparent 1.2px)",
            backgroundSize: "28px 28px",
            backgroundPosition: "0 0, 14px 14px",
          }}
        />

        {/* Foreground Content */}
        <div className="relative z-10 mx-auto w-full max-w-[1280px] px-4 py-12 sm:px-8 lg:py-16">
          <div className="max-w-xl">
            <span className="inline-block rounded-lg bg-white/80 px-2.5 py-1 text-xs font-semibold tracking-wide text-ink-2 backdrop-blur-sm border border-line/60">
              {HERO_SLIDES[heroIdx]?.tag || "Admissions 2026-27 Open"} · 12 Indian Languages
            </span>

            <h1 className="mt-3 font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-5xl">
              {college.collegeName || "Horizon Institute of Technology & Management."}
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-2">
              {HERO_SLIDES[heroIdx]?.title || "Industry-Integrated Engineering & Cloud Labs"} —{" "}
              {HERO_SLIDES[heroIdx]?.subtitle}
            </p>

            {/* 2x2 Action Grid (matches reference UI) */}
            <div className="mt-7 grid max-w-md grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => openChat()}
                className="flex items-center justify-between rounded-lg bg-[#F06A2E] px-4 py-3 text-left text-xs font-semibold text-white shadow-sm transition hover:bg-[#D9551C]"
              >
                <span className="inline-flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Open Chat (Aria AI)
                </span>
                <ChevronRight className="h-4 w-4" />
              </button>

              <Link
                to="/voice"
                className="flex items-center justify-between rounded-lg border border-line bg-white/95 px-4 py-3 text-left text-xs font-semibold text-ink shadow-2xs backdrop-blur-sm transition hover:border-[#3B43C6] hover:text-[#3B43C6]"
              >
                <span className="inline-flex items-center gap-2">
                  <Mic className="h-4 w-4 text-[#0D7A6F]" />
                  Voice Helpdesk
                </span>
                <ChevronRight className="h-4 w-4 text-ink-4" />
              </Link>

              <a
                href="#fee-calculator"
                className="flex items-center justify-between rounded-lg border border-line bg-white/95 px-4 py-3 text-left text-xs font-semibold text-ink shadow-2xs backdrop-blur-sm transition hover:border-[#F06A2E] hover:text-[#F06A2E]"
              >
                <span className="inline-flex items-center gap-2">
                  <Calculator className="h-4 w-4 text-[#F06A2E]" />
                  Fee Calculator
                </span>
                <ChevronRight className="h-4 w-4 text-ink-4" />
              </a>

              <a
                href="#scholarships"
                className="flex items-center justify-between rounded-lg border border-line bg-white/95 px-4 py-3 text-left text-xs font-semibold text-ink shadow-2xs backdrop-blur-sm transition hover:border-[#3B43C6] hover:text-[#3B43C6]"
              >
                <span className="inline-flex items-center gap-2">
                  <Award className="h-4 w-4 text-[#3B43C6]" />
                  Scholarships
                </span>
                <ChevronRight className="h-4 w-4 text-ink-4" />
              </a>
            </div>

            <div className="mt-6 flex items-center gap-2 text-[11px] font-medium text-ink-2">
              <MapPin className="h-3.5 w-3.5 text-[#F06A2E]" />
              <span>{college.campusAddress}</span>
            </div>
          </div>
        </div>

        {/* Full-Width Carousel Controls */}
        <button
          type="button"
          onClick={() => setHeroIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
          aria-label="Previous slide"
          className="absolute left-3 top-1/2 z-20 -translate-y-1/2 hidden sm:flex h-9 w-9 items-center justify-center rounded-lg bg-white/85 text-ink shadow-sm backdrop-blur-sm transition hover:bg-white"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setHeroIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
          aria-label="Next slide"
          className="absolute right-3 top-1/2 z-20 -translate-y-1/2 hidden sm:flex h-9 w-9 items-center justify-center rounded-lg bg-white/85 text-ink shadow-sm backdrop-blur-sm transition hover:bg-white"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        {/* Slide Indicator Dots */}
        <div className="absolute bottom-4 right-5 z-20 flex items-center gap-1.5">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.src}
              type="button"
              aria-label={`Go to slide ${idx + 1}`}
              onClick={() => setHeroIdx(idx)}
              className={`h-1.5 rounded-full transition-all ${
                idx === heroIdx ? "w-6 bg-[#F06A2E]" : "w-2 bg-white/80 hover:bg-white"
              }`}
            />
          ))}
        </div>
      </section>

      {/* ── 2. "OUR SUCCESS STORIES" 4-CARD BENTO (MATCHING REFERENCE UI) ───── */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="text-center">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#F06A2E]">
            Why Choose {college.shortName || "HITM"}
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-ink sm:text-3xl inline-flex items-center gap-2">
            <span>Our Success</span>
            <span className="inline-flex -space-x-1.5">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#FAF0EA] border border-white text-[10px] font-bold text-[#F06A2E]">
                94%
              </span>
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#F1F0FA] border border-white text-[10px] font-bold text-[#3B43C6]">
                A+
              </span>
            </span>
            <span>stories</span>
          </h2>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Soft Peach */}
          <div className="flex flex-col justify-between rounded-lg bg-[#FAF0EA] p-6">
            <div className="flex items-start justify-between">
              <div className="font-display text-3xl font-extrabold text-ink tabular-nums">
                {highlights[0]?.value || "94%"}
              </div>
              <span className="grid h-9 w-9 rotate-45 place-items-center rounded-lg bg-[#F06A2E] text-white shadow-xs">
                <Users className="h-4 w-4 -rotate-45" />
              </span>
            </div>
            <div className="mt-6 text-xs font-semibold text-ink-2">
              {highlights[0]?.label || "Placement Rate"}
            </div>
          </div>

          {/* Card 2: Dark Media Card */}
          <button
            type="button"
            onClick={() => openChat({ prompt: "Show me campus highlights, NVIDIA labs, and placements" })}
            className="group relative overflow-hidden rounded-lg bg-[#0F1423] p-6 text-left text-white"
          >
            <img
              src="/assets/corosol/glory2026.jpeg"
              alt="Campus Highlights"
              className="absolute inset-0 h-full w-full object-cover opacity-40 transition-transform duration-500 group-hover:scale-105"
            />
            <div className="relative z-10 flex h-full flex-col justify-between">
              <span className="inline-flex w-fit items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-sm">
                <Sparkles className="h-3 w-3 text-amber-300" /> AI Campus Guide
              </span>
              <div className="mt-6">
                <div className="font-display text-base font-bold leading-snug">
                  Industry-Ready Education
                </div>
                <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-amber-300">
                  Ask Aria <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </div>
          </button>

          {/* Card 3: Soft Lavender */}
          <div className="flex flex-col justify-between rounded-lg bg-[#F1F0FA] p-6">
            <div className="flex items-start justify-between">
              <div className="font-display text-3xl font-extrabold text-ink tabular-nums">
                {highlights[1]?.value || "240+"}
              </div>
              <span className="grid h-9 w-9 rotate-45 place-items-center rounded-lg bg-[#3B43C6] text-white shadow-xs">
                <Briefcase className="h-4 w-4 -rotate-45" />
              </span>
            </div>
            <div className="mt-6 text-xs font-semibold text-ink-2">
              {highlights[1]?.label || "Recruiting Partners"}
            </div>
          </div>

          {/* Card 4: Deep Teal CTA */}
          <Link
            to="/chat"
            className="group flex flex-col justify-between rounded-lg bg-[#0D7A6F] p-6 text-white transition hover:bg-[#0A6158]"
          >
            <div>
              <div className="font-display text-xl font-extrabold leading-tight">
                Explore {college.shortName || "HITM"}.
              </div>
              <p className="mt-1 text-xs text-teal-100/90">
                {highlights[2]?.value || "₹4.5 Cr+"} {highlights[2]?.label || "Scholarships"}
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1 text-xs font-semibold text-teal-50">
              Start AI Chat <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </div>
      </section>

      {/* ── 3. DARK NAVY "STAY IN TOUCH WITH UPDATES" BAND ───────────────────── */}
      <section className="bg-[#0F1423] py-14 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              • Stay in touch with updates •
            </h2>
            <div className="mt-5 inline-flex flex-wrap justify-center gap-2 rounded-full border border-white/10 bg-white/5 p-1">
              {[
                { key: "notices", label: "General Notice" },
                { key: "scholarships", label: "Scholarship Alerts" },
                { key: "events", label: "Campus Events" },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setUpdateTab(t.key)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    updateTab === t.key
                      ? "bg-[#0D7A6F] text-white"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="space-y-3 lg:col-span-6">
              {UPDATES_BY_TAB[updateTab].map((u) => (
                <button
                  key={u.title}
                  type="button"
                  onClick={() => openChat({ prompt: u.prompt })}
                  className="group flex w-full items-center gap-4 rounded-lg border border-white/10 bg-white/5 p-3.5 text-left transition hover:border-[#0D7A6F] hover:bg-white/10"
                >
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-[#0D7A6F]/25 text-teal-200">
                    <span className="text-sm font-extrabold leading-none">{u.day}</span>
                    <span className="mt-0.5 text-[9px] font-bold uppercase">{u.month}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-white group-hover:text-teal-200">
                      {u.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">Click to ask Aria AI</div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-white" />
                </button>
              ))}
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-lg border border-white/10 bg-white/5">
                <img
                  src="/assets/corosol/innovation-hackathon.jpeg"
                  alt="Campus Innovation Showcase"
                  className="h-52 w-full object-cover"
                />
                <div className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <div className="text-[11px] text-teal-300 font-semibold">
                      Admissions &amp; Tech Showcase 2026
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-white">
                      24x7 Multilingual AI Helpdesk &amp; Guided Counseling
                    </div>
                  </div>
                  <Link
                    to="/voice"
                    className="shrink-0 rounded-lg bg-[#F06A2E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#D9551C]"
                  >
                    Talk Live
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. ROYAL INDIGO "ADMISSION" SPLIT HUB (MATCHING REFERENCE UI) ────── */}
      <section className="grid lg:grid-cols-12">
        {/* Left Geometric Pattern Panel */}
        <div className="relative hidden lg:flex lg:col-span-4 flex-col justify-between bg-[#ECEBF7] p-8">
          <div
            className="h-24 w-full opacity-50"
            style={{
              backgroundImage: "radial-gradient(#3B43C6 2px, transparent 2px)",
              backgroundSize: "16px 16px",
            }}
          />
          <div className="rounded-lg bg-white p-6 shadow-sm border border-line">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#3B43C6]">
              Guided AI Workflows
            </div>
            <h3 className="mt-1 font-display text-lg font-extrabold text-ink">
              Step-by-step Admissions &amp; Aid
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-3">
              Choose any workflow on the right to launch an interactive AI session tailored to your profile.
            </p>
          </div>
          <div
            className="h-24 w-full opacity-50"
            style={{
              backgroundImage: "radial-gradient(#3B43C6 2px, transparent 2px)",
              backgroundSize: "16px 16px",
            }}
          />
        </div>

        {/* Right Indigo Action Grid */}
        <div className="bg-[#3B43C6] px-4 py-12 text-white sm:px-10 lg:col-span-8 lg:py-14">
          <div className="max-w-3xl">
            <h2 className="font-display text-3xl font-extrabold text-white">Admission</h2>
            <div className="mt-4 flex flex-wrap gap-5 border-b border-white/20 pb-2.5 text-xs font-semibold">
              {[
                { key: "menu", label: "Admission Menu" },
                { key: "flows", label: "AI Guided Flows" },
                { key: "contact", label: "Counselor & Contact" },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setAdmissionTab(t.key)}
                  className={`pb-1 transition ${
                    admissionTab === t.key
                      ? "border-b-2 border-white text-white"
                      : "text-indigo-200 hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {admissionTab === "menu" &&
                displayFlows.slice(0, 6).map((flow) => (
                  <button
                    key={flow.slug}
                    type="button"
                    onClick={() => openChat({ flow: flow.slug })}
                    className="flex flex-col justify-between rounded-lg border border-white/15 bg-white/10 p-4 text-left transition hover:bg-white/20"
                  >
                    <span className="text-xs font-bold text-white">{flow.name}</span>
                    <span className="mt-2 text-[11px] text-indigo-100/80 line-clamp-2">
                      {flow.description}
                    </span>
                  </button>
                ))}

              {admissionTab === "flows" &&
                WHY_CHOOSE_FEATURES.slice(0, 6).map((feat) => (
                  <button
                    key={feat.title}
                    type="button"
                    onClick={() => openChat({ prompt: `Tell me more about ${feat.title}` })}
                    className="flex flex-col justify-between rounded-lg border border-white/15 bg-white/10 p-4 text-left transition hover:bg-white/20"
                  >
                    <span className="text-xs font-bold text-white">{feat.title}</span>
                    <span className="mt-2 text-[11px] text-indigo-100/80 line-clamp-2">
                      {feat.desc}
                    </span>
                  </button>
                ))}

              {admissionTab === "contact" && (
                <>
                  <Link
                    to="/whatsapp"
                    className="rounded-lg border border-white/15 bg-white/10 p-4 text-left transition hover:bg-white/20"
                  >
                    <div className="text-xs font-bold">WhatsApp Desk</div>
                    <div className="mt-1 text-[11px] text-indigo-100/80">Scan QR &amp; chat instantly</div>
                  </Link>
                  <a
                    href={`tel:${tollFree}`}
                    className="rounded-lg border border-white/15 bg-white/10 p-4 text-left transition hover:bg-white/20"
                  >
                    <div className="text-xs font-bold">Toll-Free Call</div>
                    <div className="mt-1 text-[11px] text-indigo-100/80">{tollFree}</div>
                  </a>
                  <Link
                    to="/help"
                    className="rounded-lg border border-white/15 bg-white/10 p-4 text-left transition hover:bg-white/20"
                  >
                    <div className="text-xs font-bold">Campus Helpdesk</div>
                    <div className="mt-1 text-[11px] text-indigo-100/80">Address &amp; email support</div>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── 5. "FIND YOUR WAY" STUDENT CHANNELS (MATCHING REFERENCE UI) ──────── */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
              Find your way
            </h2>
            <div className="mt-2.5 flex gap-2">
              <button
                type="button"
                onClick={() => setWayTab("channels")}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                  wayTab === "channels"
                    ? "bg-[#F06A2E] text-white"
                    : "border border-line bg-white text-ink-2"
                }`}
              >
                AI Channels
              </button>
              <button
                type="button"
                onClick={() => setWayTab("schools")}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                  wayTab === "schools"
                    ? "bg-[#F06A2E] text-white"
                    : "border border-line bg-white text-ink-2"
                }`}
              >
                Academic Schools
              </button>
            </div>
          </div>
          <p className="max-w-sm text-xs text-ink-3">
            Consistent program, fee, and scholarship information across every channel.
          </p>
        </div>

        {wayTab === "channels" ? (
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => openChat()}
              className="group rounded-lg border border-line bg-white p-5 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-[#F06A2E] hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#FAF0EA] text-[#F06A2E]">
                <MessageSquare className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-ink">
                Web Chat Assistant
              </h3>
              <p className="mt-1 text-xs text-ink-2">
                Instant Q&amp;A, fee breakdowns, and admission checklists.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#F06A2E]">
                Open Chat <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>

            <Link
              to="/voice"
              className="group rounded-lg border border-line bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-[#0D7A6F] hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#0D7A6F]">
                <Mic className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-ink">
                Voice Helpdesk
              </h3>
              <p className="mt-1 text-xs text-ink-2">
                Speak naturally in English, Hindi, or 10+ regional languages.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0D7A6F]">
                Start Voice <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link
              to="/whatsapp"
              className="group rounded-lg border border-line bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-[#3B43C6] hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#F1F0FA] text-[#3B43C6]">
                <MessageCircle className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-ink">
                WhatsApp Desk
              </h3>
              <p className="mt-1 text-xs text-ink-2">
                Scan QR to ask about fees, brochures, and admission status.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#3B43C6]">
                Connect WhatsApp <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <a
              href={`tel:${tollFree}`}
              className="group rounded-lg border border-line bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-[#F06A2E] hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                <PhoneCall className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-ink">
                Toll-Free Helpline
              </h3>
              <p className="mt-1 text-xs text-ink-2">
                Dial {tollFree} anytime for 24x7 phone guidance.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                Call {tollFree} <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </a>
          </div>
        ) : (
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {departments.slice(0, 4).map((d) => (
              <button
                key={d.name}
                type="button"
                onClick={() => openChat({ prompt: `Tell me about courses in ${d.name}` })}
                className="rounded-lg border border-line bg-white p-5 text-left transition hover:border-[#3B43C6] hover:shadow-md"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F1F0FA] text-[#3B43C6]">
                  <Layers className="h-5 w-5" />
                </div>
                <div className="mt-3 font-display text-sm font-bold text-ink">{d.name}</div>
                <div className="mt-1 text-xs text-[#F06A2E] font-semibold">
                  {d.programs.length} Programs · {d.seats} Seats
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* ── 6. "SEARCH FOR A COURSE" PROGRAMS GRID (MATCHING REFERENCE UI) ───── */}
      <section id="programs" className="border-t border-line bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
              Search for a course
            </h2>
            <div className="mx-auto mt-5 flex max-w-3xl flex-wrap items-center justify-center gap-2 rounded-lg border border-line bg-[#FAF9F6] p-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-4" />
                <input
                  type="search"
                  value={programSearch}
                  onChange={(e) => setProgramSearch(e.target.value)}
                  placeholder="Search for a course or department…"
                  className="w-full rounded-lg bg-white py-2 pl-9 pr-3 text-xs text-ink focus:outline-none"
                />
              </div>
              {["ALL", "UG", "PG"].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDegreeFilter(lvl)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                    degreeFilter === lvl
                      ? "bg-[#3B43C6] text-white"
                      : "bg-white text-ink-2 hover:bg-paper-2"
                  }`}
                >
                  {lvl === "ALL" ? "All" : lvl}
                </button>
              ))}
              <button
                type="button"
                onClick={() => openChat({ prompt: "Recommend the best course for my career goals" })}
                className="rounded-lg bg-[#F06A2E] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#D9551C]"
              >
                Find a Course →
              </button>
            </div>
          </div>

          <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredPrograms.map((prog) => (
              <div
                key={prog.slug}
                className="flex flex-col justify-between rounded-lg border border-line bg-[#FAF9F6] p-5 transition hover:border-[#F06A2E]/50 hover:bg-white hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#3B43C6]">
                      • {prog.degreeLevel} · {prog.duration}
                    </span>
                    {prog.seats && (
                      <span className="text-[11px] font-medium text-ink-3">
                        {prog.seats} Seats
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-ink">{prog.name}</h3>
                  <p className="mt-0.5 text-xs font-medium text-[#F06A2E]">{prog.department}</p>
                  <p className="mt-2 text-xs text-ink-2 line-clamp-2">{prog.description}</p>

                  <div className="mt-4 space-y-1.5 rounded-lg border border-line bg-white p-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-ink-3">Annual Tuition</span>
                      <span className="font-bold text-ink tabular-nums">{formatINR(prog.annualTuitionFee)}</span>
                    </div>
                    {prog.avgPackage && (
                      <div className="flex justify-between">
                        <span className="text-ink-3">Placements ({prog.placementRate})</span>
                        <span className="font-semibold text-[#0D7A6F]">Avg {prog.avgPackage}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCalcSlug(prog.slug);
                      setNotebookTab("calculator");
                      document.getElementById("fee-calculator")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="flex-1 rounded-lg border border-line bg-white px-3 py-2 text-xs font-semibold text-ink transition hover:border-[#F06A2E] hover:text-[#F06A2E]"
                  >
                    Calculate Fee
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openChat({
                        prompt: `Tell me admission details, eligibility, and fees for ${prog.name}`,
                      })
                    }
                    className="flex-1 rounded-lg bg-[#3B43C6] px-3 py-2 text-center text-xs font-semibold text-white transition hover:bg-[#2E35A8]"
                  >
                    Ask AI
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 7. SCHOLARSHIPS GUIDE BENTO (MATCHING RESEARCH & PUBLICATION) ────── */}
      <section id="scholarships" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="text-center">
          <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
            Scholarships Guide
          </h2>
          <p className="mt-1.5 text-xs text-ink-3">
            Merit, EWS, and government waivers up to 100% of annual tuition
          </p>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-12">
          {/* Left Featured Peach Card */}
          {scholarships[0] && (
            <div className="flex flex-col justify-between rounded-lg bg-[#FAF0EA] p-6 lg:col-span-6">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#F06A2E]">
                  FEATURED {scholarships[0].providerType} SCHOLARSHIP
                </span>
                <h3 className="mt-2 font-display text-xl font-extrabold text-ink">
                  {scholarships[0].name}
                </h3>
                <p className="mt-1 text-sm font-bold text-[#3B43C6]">
                  {scholarships[0].benefitAmount}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-ink-2">
                  {scholarships[0].description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openChat({ prompt: `Check if I qualify for ${scholarships[0].name}` })}
                className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#F06A2E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#D9551C]"
              >
                Check Eligibility <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Right Stacked List + Dark CTA */}
          <div className="flex flex-col gap-4 lg:col-span-6">
            {scholarships.slice(1, 3).map((s) => (
              <div
                key={s.slug}
                className="flex items-center justify-between gap-4 rounded-lg border border-line bg-white p-5"
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#0D7A6F]">
                    {s.providerType} · {s.benefitAmount}
                  </span>
                  <h3 className="mt-1 font-display text-sm font-bold text-ink truncate">{s.name}</h3>
                  <p className="mt-0.5 text-xs text-ink-3 line-clamp-1">{s.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => openChat({ prompt: `Check if I qualify for ${s.name}` })}
                  className="shrink-0 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink hover:border-[#3B43C6] hover:text-[#3B43C6]"
                >
                  Ask AI
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() => openChat({ flow: "scholarship-finder" })}
              className="flex items-center justify-between rounded-lg bg-[#0F1423] p-5 text-left text-white transition hover:bg-[#192038]"
            >
              <div>
                <div className="font-display text-base font-bold">
                  Explore more Scholarships &amp; Waivers
                </div>
                <div className="mt-0.5 text-xs text-slate-400">
                  Run the interactive AI eligibility matcher in 30 seconds
                </div>
              </div>
              <span className="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold">
                Check Now →
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* ── 8. ARCHITECTURAL NOTEBOOK FEE CALCULATOR & FAQS (MATCHING MORE ABOUT) */}
      <section
        id="fee-calculator"
        className="relative overflow-hidden border-y border-line bg-[#0F1423] py-14"
      >
        <img
          src="/assets/corosol/silver-jublee-01.jpg"
          alt="Campus Architecture"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-3xl rounded-lg border border-line bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#F06A2E]">
                  ESTD. 2001 · TRANSPARENT FINANCES
                </span>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-ink">
                  Interactive College Fee Calculator
                </h2>
              </div>
              <div className="flex gap-1.5 rounded-lg bg-paper-2 p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setNotebookTab("calculator")}
                  className={`rounded-md px-3 py-1.5 transition ${
                    notebookTab === "calculator" ? "bg-[#3B43C6] text-white" : "text-ink-2"
                  }`}
                >
                  Fee Calculator
                </button>
                <button
                  type="button"
                  onClick={() => setNotebookTab("faqs")}
                  className={`rounded-md px-3 py-1.5 transition ${
                    notebookTab === "faqs" ? "bg-[#3B43C6] text-white" : "text-ink-2"
                  }`}
                >
                  Campus FAQs
                </button>
                <button
                  type="button"
                  onClick={() => setNotebookTab("inquiry")}
                  className={`rounded-md px-3 py-1.5 transition ${
                    notebookTab === "inquiry" ? "bg-[#3B43C6] text-white" : "text-ink-2"
                  }`}
                >
                  Callback
                </button>
              </div>
            </div>

            {notebookTab === "calculator" && (
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-ink-3">
                      Select Program
                    </label>
                    <select
                      value={calcSlug}
                      onChange={(e) => setCalcSlug(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-line bg-[#FAF9F6] px-3 py-2.5 text-sm font-medium text-ink focus:border-[#3B43C6] focus:outline-none"
                    >
                      {programs.map((p) => (
                        <option key={p.slug} value={p.slug}>
                          {p.name} ({formatINR(p.annualTuitionFee)}/yr)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-[#FAF9F6] p-2.5 text-xs font-semibold">
                      <input
                        type="checkbox"
                        checked={calcHostel}
                        onChange={(e) => setCalcHostel(e.target.checked)}
                        className="accent-[#3B43C6]"
                      />
                      <span>Hostel</span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-[#FAF9F6] p-2.5 text-xs font-semibold">
                      <input
                        type="checkbox"
                        checked={calcMess}
                        onChange={(e) => setCalcMess(e.target.checked)}
                        className="accent-[#3B43C6]"
                      />
                      <span>Mess</span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-[#FAF9F6] p-2.5 text-xs font-semibold">
                      <input
                        type="checkbox"
                        checked={calcTransport}
                        onChange={(e) => setCalcTransport(e.target.checked)}
                        className="accent-[#3B43C6]"
                      />
                      <span>Bus</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-ink-3">
                      Qualifying Marks % (Instant Merit Waiver)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      placeholder="e.g. 88"
                      value={calcMarks}
                      onChange={(e) => setCalcMarks(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-line bg-[#FAF9F6] px-3 py-2 text-sm text-ink focus:border-[#3B43C6] focus:outline-none"
                    />
                  </div>
                </div>

                {feeSummary && (
                  <div className="flex flex-col justify-between rounded-lg border border-line bg-[#FAF9F6] p-5">
                    <dl className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <dt className="text-ink-3">Annual Tuition</dt>
                        <dd className="font-semibold tabular-nums">{formatINR(feeSummary.tuition)}</dd>
                      </div>
                      {feeSummary.discount > 0 && (
                        <div className="flex justify-between text-[#0D7A6F] font-semibold">
                          <dt>Merit Waiver ({feeSummary.waiverPct}%)</dt>
                          <dd className="tabular-nums">- {formatINR(feeSummary.discount)}</dd>
                        </div>
                      )}
                      {feeSummary.hostel > 0 && (
                        <div className="flex justify-between">
                          <dt className="text-ink-3">Hostel Fee</dt>
                          <dd className="tabular-nums">{formatINR(feeSummary.hostel)}</dd>
                        </div>
                      )}
                      {feeSummary.mess > 0 && (
                        <div className="flex justify-between">
                          <dt className="text-ink-3">Mess Fee</dt>
                          <dd className="tabular-nums">{formatINR(feeSummary.mess)}</dd>
                        </div>
                      )}
                      {feeSummary.transport > 0 && (
                        <div className="flex justify-between">
                          <dt className="text-ink-3">Transport Fee</dt>
                          <dd className="tabular-nums">{formatINR(feeSummary.transport)}</dd>
                        </div>
                      )}
                      <div className="flex justify-between border-t border-line pt-2 font-bold text-ink">
                        <dt>Estimated Year 1 Total</dt>
                        <dd className="text-base text-[#3B43C6] tabular-nums">
                          {formatINR(feeSummary.firstYearTotal)}
                        </dd>
                      </div>
                    </dl>
                    <button
                      type="button"
                      onClick={() =>
                        openChat({
                          prompt: `Calculate fees and installment plan for ${calcProgram.name}${calcMarks ? ` with ${calcMarks}% marks` : ""}`,
                        })
                      }
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#F06A2E] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#D9551C]"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Discuss Installments in Chat
                    </button>
                  </div>
                )}
              </div>
            )}

            {notebookTab === "faqs" && (
              <div id="faqs" className="mt-5 space-y-2.5">
                {faqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={idx} className="rounded-lg border border-line bg-[#FAF9F6]">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-bold text-ink"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`h-4 w-4 text-[#3B43C6] transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="border-t border-line px-4 py-2.5 text-xs text-ink-2">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {notebookTab === "inquiry" && (
              <form onSubmit={handleInquirySubmit} className="mt-5 grid gap-3 sm:grid-cols-2">
                <input
                  required
                  type="text"
                  placeholder="Student Full Name"
                  value={inquiryForm.studentName}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, studentName: e.target.value })}
                  className="rounded-lg border border-line bg-[#FAF9F6] px-3.5 py-2.5 text-xs focus:border-[#3B43C6] focus:outline-none"
                />
                <input
                  required
                  type="tel"
                  placeholder="Phone / WhatsApp Number"
                  value={inquiryForm.phone}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                  className="rounded-lg border border-line bg-[#FAF9F6] px-3.5 py-2.5 text-xs focus:border-[#3B43C6] focus:outline-none"
                />
                <input
                  type="email"
                  placeholder="Email Address (optional)"
                  value={inquiryForm.email}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, email: e.target.value })}
                  className="rounded-lg border border-line bg-[#FAF9F6] px-3.5 py-2.5 text-xs focus:border-[#3B43C6] focus:outline-none"
                />
                <select
                  value={inquiryForm.programInterest}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, programInterest: e.target.value })}
                  className="rounded-lg border border-line bg-[#FAF9F6] px-3.5 py-2.5 text-xs focus:border-[#3B43C6] focus:outline-none"
                >
                  {programs.map((p) => (
                    <option key={p.slug} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <div className="sm:col-span-2 flex items-center justify-between gap-3">
                  <button
                    type="submit"
                    disabled={inquiryStatus === "submitting"}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#F06A2E] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#D9551C] disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {inquiryStatus === "submitting" ? "Sending…" : "Request Callback"}
                  </button>
                  {inquiryStatus === "success" && (
                    <span className="text-xs font-semibold text-[#0D7A6F]">
                      Callback requested! An advisor will reach out shortly.
                    </span>
                  )}
                  {inquiryStatus === "error" && (
                    <span className="text-xs font-semibold text-danger">
                      Could not submit. Please call {tollFree}.
                    </span>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ── 9. TOP RECRUITERS & GRADUATE OUTCOMES (MATCHING REFERENCE BOTTOM) ─ */}
      <section id="admissions-timeline" className="bg-white py-14 text-center">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {recruiters.slice(0, 8).map((company) => (
              <span
                key={company}
                className="rounded-lg border border-line bg-[#FAF9F6] px-3.5 py-1.5 text-xs font-semibold text-ink-2"
              >
                {company}
              </span>
            ))}
          </div>
          <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
            Introducing Our Graduates &amp; Career Outcomes
          </h2>
          <p className="mx-auto mt-2.5 max-w-xl text-xs leading-relaxed text-ink-2 sm:text-sm">
            94% placement rate across 240+ recruiting partners with packages up to ₹32 LPA.
            Ready to start your journey with {college.shortName || "HITM"}?
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/chat"
              className="inline-flex items-center gap-2 rounded-lg bg-[#F06A2E] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#D9551C]"
            >
              Start Guided Admission →
            </Link>
            <Link
              to="/voice"
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-[#FAF9F6] px-5 py-2.5 text-xs font-semibold text-ink transition hover:border-[#3B43C6] hover:text-[#3B43C6]"
            >
              Talk to Voice Desk
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
