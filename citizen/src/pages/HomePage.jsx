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
  Send,
  ShieldCheck,
  Globe,
  Cpu,
  BookOpen,
  Calendar,
  MapPin,
  Users,
  Layers,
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

const DEFAULT_FLOWS = [
  { slug: "admission-guide", name: "Guided Admission Assistant", description: "Eligibility, dates & seat checklist", category: "admission" },
  { slug: "fee-calculator", name: "Interactive Fee Calculator", description: "Tuition, hostel, mess & waiver breakdown", category: "fees" },
  { slug: "scholarship-finder", name: "Scholarship Eligibility Checker", description: "Match merit, EWS & govt scholarships", category: "scholarship" },
  { slug: "campus-visit-booking", name: "Campus Visit & Counseling", description: "Schedule an advisor call or tour", category: "custom" },
];

export default function HomePage() {
  const { openChat } = useChatWidget();

  const [college, setCollege] = useState(FALLBACK_COLLEGE_CONFIG);
  const [programs, setPrograms] = useState(FALLBACK_PROGRAMS);
  const [scholarships, setScholarships] = useState(FALLBACK_SCHOLARSHIPS);
  const [flows, setFlows] = useState([]);

  const [degreeFilter, setDegreeFilter] = useState("ALL");
  const [programSearch, setProgramSearch] = useState("");
  const [openFaq, setOpenFaq] = useState(0);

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
    <div className="bg-paper text-ink">
      {/* ── 1. HERO BANNER ───────────────────────────────────────────────── */}
      <section className="bg-[#0D2349] pt-12 pb-24 text-white sm:pt-16 sm:pb-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Hero Copy */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
                <span>
                  {college.admissionsOpen
                    ? `Admissions ${college.academicYear || "2026-27"} Open`
                    : "24x7 Student Helpdesk"}
                </span>
                <span className="text-slate-300">· NAAC A+ Accredited</span>
              </div>

              <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl leading-[1.1]">
                {college.collegeName}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
                {college.tagline}. Explore UG &amp; PG programs, calculate exact fees with merit waivers,
                and speak with our admissions desk via{" "}
                <strong className="font-semibold text-white">
                  Web Chat, Voice, WhatsApp, or Toll-Free Call
                </strong>
                .
              </p>

              {/* Clean, restrained action buttons */}
              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => openChat()}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#C2410C] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#9A3412]"
                >
                  <MessageSquare className="h-4 w-4" />
                  Chat with Admissions
                </button>
                <Link
                  to="/voice"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  <Mic className="h-4 w-4 text-amber-300" />
                  Voice Helpdesk
                </Link>
                <Link
                  to="/whatsapp"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/15"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-400" />
                  WhatsApp
                </Link>
                <a
                  href={`tel:${tollFree}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/15"
                >
                  <PhoneCall className="h-4 w-4 text-amber-300" />
                  {tollFree}
                </a>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-amber-400" />
                  {college.campusAddress}
                </span>
                <Link to="/chat" className="font-semibold text-amber-300 hover:underline">
                  Open Full Chat Workspace →
                </Link>
              </div>
            </div>

            {/* Right Panel: Quick Guided Workflows Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-ink shadow-xl">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-line">
                  <div>
                    <h2 className="font-display text-base font-bold text-ink">
                      Guided Admissions Tools
                    </h2>
                    <p className="text-xs text-ink-3">
                      Select a workflow to begin in chat
                    </p>
                  </div>
                  <GraduationCap className="h-5 w-5 text-[#123163]" />
                </div>

                <div className="mt-4 space-y-2.5">
                  {displayFlows.slice(0, 4).map((flow) => (
                    <button
                      key={flow.slug}
                      type="button"
                      onClick={() => openChat({ flow: flow.slug })}
                      className="flex w-full items-center justify-between rounded-xl border border-line bg-paper p-3.5 text-left transition hover:border-[#123163] hover:bg-white group"
                    >
                      <div className="pr-3">
                        <div className="text-sm font-semibold text-ink group-hover:text-[#123163]">
                          {flow.name}
                        </div>
                        <div className="text-xs text-ink-3 line-clamp-1">{flow.description}</div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-ink-3 transition group-hover:translate-x-0.5 group-hover:text-[#123163]" />
                    </button>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-line pt-3.5 text-xs text-ink-3">
                  <span>24x7 Toll-Free Helpline</span>
                  <a href={`tel:${tollFree}`} className="font-semibold text-[#123163] hover:underline">
                    {tollFree}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. OVERLAPPING STATS RIBBON ──────────────────────────────────── */}
      <section className="relative z-20 mx-auto -mt-12 max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-line bg-white p-4 shadow-md sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-line sm:p-6">
          {highlights.map((item, i) => (
            <div key={i} className="px-3 py-1 text-center sm:px-5">
              <div className="font-display text-2xl font-bold text-[#123163] sm:text-3xl tabular-nums">
                {item.value}
              </div>
              <div className="mt-1 text-xs font-medium uppercase tracking-wider text-ink-3">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── 3. ADMISSIONS NOTICE BAR ─────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 pt-8 pb-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-5 py-3 text-xs">
          <div className="flex items-center gap-2 font-medium text-amber-950">
            <span className="rounded bg-[#D97706] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
              Update
            </span>
            <span>
              Early Admissions &amp; Merit Scholarship Applications close May 31 · Counseling begins June 10, 2026
            </span>
          </div>
          <button
            type="button"
            onClick={() => openChat({ prompt: "Share 2026-27 admission deadlines and document checklist" })}
            className="font-semibold text-[#123163] hover:underline"
          >
            View Timeline →
          </button>
        </div>
      </section>

      {/* ── 4. DARK NAVY "WHY CHOOSE US" BAND ────────────────────────────── */}
      <section className="relative mt-6 bg-[#0D2349] pt-14 pb-20 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full bg-white px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#123163]">
              Why Choose {college.shortName || "HITM"}
            </span>
            <h2 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">
              Academic Rigor &amp; Transparent Student Support
            </h2>
            <p className="mt-2.5 text-sm text-slate-300 sm:text-base">
              Built for students and families seeking clear fee structures, strong placements, and accessible guidance.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-xl border border-white/10 bg-[#143061] p-5 transition hover:border-amber-400/40"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-amber-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3.5 font-display text-sm font-bold text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden leading-none">
          <svg viewBox="0 0 1440 48" className="h-8 w-full sm:h-10" preserveAspectRatio="none">
            <path fill="#F8FAFC" d="M0,20 C360,52 1080,0 1440,28 L1440,48 L0,48 Z" />
          </svg>
        </div>
      </section>

      {/* ── 5. STUDENT SUPPORT CHANNELS ──────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#C2410C]">
              Student Channels
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">
              Connect With {college.shortName || "HITM"} Anywhere
            </h2>
          </div>
          <p className="max-w-md text-xs text-ink-3 sm:text-sm">
            Consistent program, fee, and scholarship information across every channel.
          </p>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => openChat()}
            className="group rounded-xl border border-line bg-white p-5 text-left transition hover:border-[#123163] hover:shadow-sm"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#123163]">
              <MessageSquare className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-base font-bold text-ink group-hover:text-[#123163]">
              Web Chat Assistant
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-2">
              Instant Q&amp;A, fee breakdowns, scholarship matching, and admission checklists.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#123163]">
              Open Chat <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>

          <Link
            to="/voice"
            className="group rounded-xl border border-line bg-white p-5 transition hover:border-[#C2410C] hover:shadow-sm"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-[#C2410C]">
              <Mic className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-base font-bold text-ink group-hover:text-[#C2410C]">
              Voice Helpdesk
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-2">
              Speak naturally in English, Hindi, or 10+ regional Indian languages.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#C2410C]">
              Start Voice <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            to="/whatsapp"
            className="group rounded-xl border border-line bg-white p-5 transition hover:border-teal-700 hover:shadow-sm"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <MessageCircle className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-base font-bold text-ink group-hover:text-emerald-700">
              WhatsApp Desk
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-2">
              Scan the QR code to ask about fees, brochures, and admission status on WhatsApp.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              Connect WhatsApp <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <a
            href={`tel:${tollFree}`}
            className="group rounded-xl border border-line bg-white p-5 transition hover:border-amber-600 hover:shadow-sm"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <PhoneCall className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-base font-bold text-ink group-hover:text-amber-700">
              Toll-Free Helpline
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-2">
              Dial {tollFree} anytime for 24x7 phone guidance or counselor transfer.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
              Call {tollFree} <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </a>
        </div>
      </section>

      {/* ── 6. PROGRAMS & COURSES CATALOG ────────────────────────────────── */}
      <section id="programs" className="border-t border-line bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#C2410C]">
                Courses &amp; Admissions
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">
                Programs &amp; Fee Overview
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {["ALL", "UG", "PG"].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDegreeFilter(lvl)}
                  className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
                    degreeFilter === lvl
                      ? "bg-[#123163] text-white"
                      : "border border-line bg-paper text-ink-2 hover:bg-paper-2"
                  }`}
                >
                  {lvl === "ALL" ? "All Programs" : `${lvl} Programs`}
                </button>
              ))}
              <input
                type="search"
                value={programSearch}
                onChange={(e) => setProgramSearch(e.target.value)}
                placeholder="Search course or dept…"
                className="rounded-lg border border-line bg-paper px-3.5 py-1.5 text-xs text-ink focus:border-[#123163] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPrograms.map((prog) => (
              <div
                key={prog.slug}
                className="flex flex-col justify-between rounded-xl border border-line bg-paper/50 p-6 transition hover:border-[#94A3B8] hover:bg-white hover:shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-[#EEF4FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#123163]">
                      {prog.degreeLevel} · {prog.duration}
                    </span>
                    {prog.seats && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-3">
                        <Users className="h-3.5 w-3.5" />
                        {prog.seats} Seats
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-ink">{prog.name}</h3>
                  <p className="mt-1 text-xs font-semibold text-[#C2410C]">{prog.department}</p>
                  <p className="mt-2 text-sm text-ink-2 line-clamp-2">{prog.description}</p>

                  <div className="mt-4 space-y-1.5 rounded-lg border border-line bg-white p-3.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-ink-3">Annual Tuition</span>
                      <span className="font-bold text-ink tabular-nums">{formatINR(prog.annualTuitionFee)}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-ink-3">Eligibility</span>
                      <span
                        className="max-w-[60%] text-right text-ink-2 truncate"
                        title={prog.eligibilitySummary}
                      >
                        {prog.eligibilitySummary}
                      </span>
                    </div>
                    {prog.avgPackage && (
                      <div className="flex justify-between">
                        <span className="text-ink-3">Placements ({prog.placementRate})</span>
                        <span className="font-semibold text-teal-700">Avg {prog.avgPackage}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCalcSlug(prog.slug);
                      document.getElementById("fee-calculator")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="flex-1 rounded-lg border border-line bg-white px-3 py-2 text-xs font-semibold text-ink transition hover:border-[#123163] hover:text-[#123163]"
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
                    className="flex-1 rounded-lg bg-[#123163] px-3 py-2 text-center text-xs font-semibold text-white transition hover:bg-[#1B458B]"
                  >
                    Ask Helpdesk
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 7. DEPARTMENTS & GUIDED WORKFLOWS BAND ───────────────────────── */}
      <section className="bg-[#0D2349] py-14 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                <Layers className="h-3.5 w-3.5" />
                Schools &amp; Guided Workflows
              </span>
              <h2 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
                Academic Schools &amp; Step-by-Step Guidance
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                Select a school or start a guided workflow to get personalized admission steps, fee calculations, or scholarship matches.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {departments.map((d) => (
                  <button
                    key={d.name}
                    type="button"
                    onClick={() =>
                      openChat({ prompt: `Tell me about courses and placements in ${d.name}` })
                    }
                    className="rounded-xl border border-white/10 bg-[#143061] p-3.5 text-left transition hover:border-amber-400/50"
                  >
                    <div className="text-xs font-bold text-white">{d.name}</div>
                    <div className="mt-1 text-[11px] text-amber-300">
                      {d.programs.length} Program{d.programs.length > 1 ? "s" : ""} · {d.seats} Seats
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="grid gap-3.5 sm:grid-cols-2">
                {displayFlows.map((flow, i) => (
                  <button
                    key={flow.slug}
                    type="button"
                    onClick={() => openChat({ flow: flow.slug })}
                    className={`group flex flex-col justify-between rounded-xl border p-5 text-left transition ${
                      i === 0
                        ? "border-[#C2410C] bg-[#C2410C] text-white"
                        : "border-white/10 bg-[#143061] text-white hover:border-white/30"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                            i === 0 ? "bg-white/20 text-white" : "bg-white/10 text-amber-300"
                          }`}
                        >
                          {flow.category || "Guided"}
                        </span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </div>
                      <h3 className="mt-3 font-display text-base font-bold">{flow.name}</h3>
                      <p className={`mt-1 text-xs ${i === 0 ? "text-orange-50" : "text-slate-300"}`}>
                        {flow.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 8. INTERACTIVE FEE CALCULATOR ────────────────────────────────── */}
      <section id="fee-calculator" className="border-t border-line bg-paper py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C2410C]">
                <Calculator className="h-4 w-4" />
                <span>Transparent Fee Estimator</span>
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">
                Interactive College Fee Calculator
              </h2>
              <p className="mt-2 text-sm text-ink-2">
                Customize tuition, hostel, mess, transport, and see instant merit scholarship
                deductions. Or run the guided{" "}
                <button
                  type="button"
                  onClick={() => openChat({ flow: "fee-calculator" })}
                  className="font-semibold text-[#123163] underline hover:text-[#C2410C]"
                >
                  Fee Calculator Flow
                </button>
                .
              </p>

              <div className="mt-6 space-y-4 rounded-2xl border border-line bg-white p-6 shadow-xs">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-ink-3">
                    Select Program
                  </label>
                  <select
                    value={calcSlug}
                    onChange={(e) => setCalcSlug(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-line bg-paper px-3.5 py-2.5 text-sm font-medium text-ink focus:border-[#123163] focus:outline-none"
                  >
                    {programs.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.name} ({p.degreeLevel} · {formatINR(p.annualTuitionFee)}/yr)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-paper/60 p-3 text-xs font-semibold text-ink transition hover:border-[#123163]">
                    <input
                      type="checkbox"
                      checked={calcHostel}
                      onChange={(e) => setCalcHostel(e.target.checked)}
                      className="accent-[#123163]"
                    />
                    <span>Hostel ({formatINR(calcProgram?.hostelFee)})</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-paper/60 p-3 text-xs font-semibold text-ink transition hover:border-[#123163]">
                    <input
                      type="checkbox"
                      checked={calcMess}
                      onChange={(e) => setCalcMess(e.target.checked)}
                      className="accent-[#123163]"
                    />
                    <span>Mess ({formatINR(calcProgram?.messFee)})</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-paper/60 p-3 text-xs font-semibold text-ink transition hover:border-[#123163]">
                    <input
                      type="checkbox"
                      checked={calcTransport}
                      onChange={(e) => setCalcTransport(e.target.checked)}
                      className="accent-[#123163]"
                    />
                    <span>Bus ({formatINR(calcProgram?.transportFee)})</span>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-ink-3">
                    Qualifying Marks % (Checks instant merit waiver)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    placeholder="e.g. 88"
                    value={calcMarks}
                    onChange={(e) => setCalcMarks(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-[#123163] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              {feeSummary && (
                <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
                  <div className="bg-[#123163] px-6 py-5 text-white">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                          Estimated Breakdown
                        </div>
                        <h3 className="mt-0.5 font-display text-lg font-bold text-white">
                          {calcProgram.name}
                        </h3>
                      </div>
                      <span className="rounded-md border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-semibold text-white">
                        {calcProgram.duration}
                      </span>
                    </div>
                  </div>

                  <dl className="space-y-3 p-6 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-ink-2">Annual Tuition Fee</dt>
                      <dd className="font-semibold text-ink tabular-nums">
                        {formatINR(feeSummary.tuition)}
                      </dd>
                    </div>
                    {feeSummary.discount > 0 && (
                      <div className="flex justify-between rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-teal-900">
                        <dt className="font-medium">
                          Waiver ({feeSummary.waiverPct}% — {feeSummary.waiverName})
                        </dt>
                        <dd className="font-bold tabular-nums">- {formatINR(feeSummary.discount)}</dd>
                      </div>
                    )}
                    {feeSummary.hostel > 0 && (
                      <div className="flex justify-between">
                        <dt className="text-ink-2">Annual Hostel Fee</dt>
                        <dd className="font-medium tabular-nums">{formatINR(feeSummary.hostel)}</dd>
                      </div>
                    )}
                    {feeSummary.mess > 0 && (
                      <div className="flex justify-between">
                        <dt className="text-ink-2">Annual Mess Dining Fee</dt>
                        <dd className="font-medium tabular-nums">{formatINR(feeSummary.mess)}</dd>
                      </div>
                    )}
                    {feeSummary.transport > 0 && (
                      <div className="flex justify-between">
                        <dt className="text-ink-2">Annual Bus Transport</dt>
                        <dd className="font-medium tabular-nums">
                          {formatINR(feeSummary.transport)}
                        </dd>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-line pt-3 font-bold text-ink">
                      <dt>Annual Recurring Total</dt>
                      <dd className="tabular-nums">{formatINR(feeSummary.annualTotal)}</dd>
                    </div>
                    <div className="flex justify-between text-xs text-ink-3">
                      <dt>One-Time Admission &amp; Caution Deposit</dt>
                      <dd className="tabular-nums">{formatINR(feeSummary.otherTotal)}</dd>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-line bg-[#EEF4FF] p-4 text-base font-bold text-[#123163]">
                      <dt>Estimated Year 1 Total</dt>
                      <dd className="text-xl tabular-nums">{formatINR(feeSummary.firstYearTotal)}</dd>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        openChat({
                          prompt: `Calculate fees and installment plan for ${calcProgram.name}${calcMarks ? ` with ${calcMarks}% marks` : ""}`,
                        })
                      }
                      className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#123163] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1B458B]"
                    >
                      <MessageSquare className="h-4 w-4" />
                      Discuss Fee Plan &amp; Loans in Chat
                    </button>
                  </dl>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── 9. TOP RECRUITERS STRIP ──────────────────────────────────────── */}
      <section className="border-y border-line bg-[#F1F5F9] py-6">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="text-center sm:text-left">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#C2410C]">
                240+ Career Partners
              </div>
              <div className="font-display text-lg font-bold text-ink">Top Campus Recruiters</div>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {recruiters.slice(0, 10).map((company) => (
                <span
                  key={company}
                  className="rounded-lg border border-line bg-white px-3.5 py-1.5 text-xs font-semibold text-ink-2"
                >
                  {company}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── 10. SCHOLARSHIPS DIRECTORY ───────────────────────────────────── */}
      <section id="scholarships" className="bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C2410C]">
                <Award className="h-4 w-4" />
                <span>Financial Aid &amp; Waivers</span>
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">
                Scholarships Guide
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openChat({ flow: "scholarship-finder" })}
              className="inline-flex items-center gap-2 rounded-lg bg-[#123163] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1B458B]"
            >
              Check Scholarship Eligibility
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {scholarships.map((s) => (
              <div
                key={s.slug}
                className="flex flex-col justify-between rounded-xl border border-line bg-paper/50 p-6 transition hover:border-[#94A3B8] hover:bg-white hover:shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-amber-900">
                      {s.providerType} Scholarship
                    </span>
                    {s.deadline && (
                      <span className="text-xs font-medium text-ink-3">Deadline: {s.deadline}</span>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-ink">{s.name}</h3>
                  <p className="mt-1 text-sm font-semibold text-[#123163]">{s.benefitAmount}</p>
                  <p className="mt-2 text-sm text-ink-2">{s.description}</p>
                  {s.requiredDocuments && (
                    <p className="mt-3 rounded-lg border border-line bg-white p-3 text-xs text-ink-3">
                      <strong className="text-ink">Documents:</strong> {s.requiredDocuments}
                    </p>
                  )}
                </div>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => openChat({ prompt: `Check if I qualify for ${s.name}` })}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#123163] hover:text-[#C2410C]"
                  >
                    Ask about eligibility <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 11. ADMISSIONS PROCESS, HOSTEL & PLACEMENTS ──────────────────── */}
      <section id="admissions-timeline" className="border-t border-line bg-paper py-14">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-3">
          <div className="rounded-xl border border-line bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#123163]">
              <GraduationCap className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-ink">
              4-Step Admissions Process
            </h3>
            <ol className="mt-4 space-y-2.5 text-sm text-ink-2">
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#123163]" />
                Online registration &amp; academic upload
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#123163]" />
                JEE / CUET / CAT / HITM-ET screening
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#123163]" />
                Counseling &amp; scholarship tier lock
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#123163]" />
                ₹25,000 seat-blocking confirmation
              </li>
            </ol>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-line bg-white p-6">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-[#C2410C]">
                <Building2 className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-ink">
                Hostel, Mess &amp; Transport
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">
                24x7 biometric campus hostels (AC &amp; Non-AC twin-sharing), 100 Mbps Wi-Fi, 4-meal
                hygienic dining, and AC bus connectivity across NCR.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openChat({ prompt: "Tell me about hostel rules and mess facilities" })}
              className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#123163] hover:text-[#C2410C]"
            >
              Ask about Hostel &amp; Mess <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-line bg-white p-6">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                <Briefcase className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-ink">
                Placements &amp; Career Cell
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">
                94% placement rate across 240+ recruiters including Microsoft, Amazon, Qualcomm,
                Deloitte, and Oracle, with packages up to ₹32 LPA.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openChat({ prompt: "Share placement report and top recruiters" })}
              className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#123163] hover:text-[#C2410C]"
            >
              Ask about Placements <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* ── 12. FAQS & QUICK ADMISSION INQUIRY ───────────────────────────── */}
      <section id="faqs" className="border-t border-line bg-white py-14">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-wider text-[#C2410C]">
              Quick Answers
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">
              Frequently Asked Questions
            </h2>
            <div className="mt-6 space-y-3">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={idx}
                    className={`rounded-xl border transition ${
                      isOpen ? "border-[#123163] bg-paper" : "border-line bg-paper/40"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-ink"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#123163] transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-line px-5 py-3.5 text-sm leading-relaxed text-ink-2">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <form
              onSubmit={handleInquirySubmit}
              className="rounded-2xl border border-line bg-paper p-6 shadow-xs"
            >
              <div className="inline-flex items-center gap-1.5 rounded-md bg-[#EEF4FF] px-2.5 py-1 text-[11px] font-semibold text-[#123163]">
                <BookOpen className="h-3.5 w-3.5" />
                Direct Counselor Callback
              </div>
              <h3 className="mt-3 font-display text-xl font-bold text-ink">
                Request Admissions Callback
              </h3>
              <p className="mt-1 text-xs text-ink-3">Or speak right now on {tollFree}.</p>

              <div className="mt-5 space-y-3">
                <input
                  required
                  type="text"
                  placeholder="Student Full Name"
                  value={inquiryForm.studentName}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, studentName: e.target.value })}
                  className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm focus:border-[#123163] focus:outline-none"
                />
                <input
                  required
                  type="tel"
                  placeholder="Phone / WhatsApp Number"
                  value={inquiryForm.phone}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                  className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm focus:border-[#123163] focus:outline-none"
                />
                <input
                  type="email"
                  placeholder="Email Address (optional)"
                  value={inquiryForm.email}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, email: e.target.value })}
                  className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm focus:border-[#123163] focus:outline-none"
                />
                <select
                  value={inquiryForm.programInterest}
                  onChange={(e) =>
                    setInquiryForm({ ...inquiryForm, programInterest: e.target.value })
                  }
                  className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm focus:border-[#123163] focus:outline-none"
                >
                  {programs.map((p) => (
                    <option key={p.slug} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <textarea
                  rows={2}
                  placeholder="Questions about fees, scholarship, or hostel?"
                  value={inquiryForm.notes}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, notes: e.target.value })}
                  className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm focus:border-[#123163] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={inquiryStatus === "submitting"}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#123163] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1B458B] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {inquiryStatus === "submitting" ? "Submitting…" : "Submit Inquiry"}
                </button>
                {inquiryStatus === "success" && (
                  <p className="text-xs font-semibold text-teal-700">
                    Inquiry submitted! Our admissions team will reach out shortly.
                  </p>
                )}
                {inquiryStatus === "error" && (
                  <p className="text-xs font-semibold text-danger">
                    Could not submit right now. Please try Admissions Chat or call {tollFree}.
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* ── 13. CLOSING CTA BANNER ───────────────────────────────────────── */}
      <section className="bg-[#0D2349] py-14 text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              24x7 Student Support
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
              Begin Your Journey at {college.shortName || "HITM"}
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-slate-300">
              Start an instant conversation with our Admissions Helpdesk or schedule a campus visit.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => openChat()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#C2410C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#9A3412]"
            >
              <MessageSquare className="h-4 w-4" />
              Open Chat
            </button>
            <Link
              to="/voice"
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <Mic className="h-4 w-4 text-amber-300" />
              Voice Helpdesk
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
