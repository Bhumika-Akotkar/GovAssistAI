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

export default function HomePage() {
  const [college, setCollege] = useState(FALLBACK_COLLEGE_CONFIG);
  const [programs, setPrograms] = useState(FALLBACK_PROGRAMS);
  const [scholarships, setScholarships] = useState(FALLBACK_SCHOLARSHIPS);
  const [flows, setFlows] = useState([]);

  // Filters
  const [degreeFilter, setDegreeFilter] = useState("ALL");
  const [programSearch, setProgramSearch] = useState("");
  const [openFaq, setOpenFaq] = useState(0);

  // Interactive Fee Calculator
  const [calcSlug, setCalcSlug] = useState("btech-cse-ai");
  const [calcHostel, setCalcHostel] = useState(true);
  const [calcMess, setCalcMess] = useState(true);
  const [calcTransport, setCalcTransport] = useState(false);
  const [calcMarks, setCalcMarks] = useState("");

  // Inquiry form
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
    fetchCollegePrograms().then((list) => {
      setPrograms(list);
      if (list.length > 0 && !list.some((p) => p.slug === calcSlug)) {
        setCalcSlug(list[0].slug);
      }
    }).catch(() => {});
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
    const otherTotal = (calcProgram.otherFees || []).reduce((acc, f) => acc + (Number(f.amount) || 0), 0);

    const marksNum = parseFloat(calcMarks);
    let waiverPct = 0;
    let waiverName = null;
    if (!Number.isNaN(marksNum) && marksNum > 0) {
      for (const s of scholarships) {
        if (s.minPercentage != null && marksNum >= Number(s.minPercentage) && (Number(s.feeWaiverPercent) || 0) > waiverPct) {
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

  const highlights = Array.isArray(college.highlights) && college.highlights.length > 0
    ? college.highlights
    : FALLBACK_COLLEGE_CONFIG.highlights;

  const faqs = Array.isArray(college.faqs) && college.faqs.length > 0
    ? college.faqs
    : FALLBACK_COLLEGE_CONFIG.faqs;

  const tollFree = college.tollFreeNumber || "+18389664013";

  return (
    <div className="bg-paper text-ink">
      {/* ── HERO SECTION ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-line bg-gradient-to-br from-[#F7F4EC] via-paper to-[#EDF3EF] py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-forest/20 bg-forest/10 px-3.5 py-1.5 text-xs font-semibold text-forest">
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {college.admissionsOpen ? `Admissions ${college.academicYear || "2026-27"} Open` : "Student AI Helpdesk"} · Powered by RAG & Custom Flows
                </span>
              </div>

              <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl leading-[1.12]">
                {college.collegeName}
              </h1>
              <p className="mt-4 max-w-2xl text-base text-ink-2 sm:text-lg">
                {college.tagline}. Explore courses, calculate exact fees, check scholarship eligibility, and talk to our AI assistant anytime via{" "}
                <strong className="text-ink">Web Chat, Web Voice, WhatsApp, or Toll-Free Call</strong>.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/chat"
                  className="inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-2"
                >
                  <MessageSquare className="h-4 w-4" />
                  Chat with College AI
                </Link>
                <Link
                  to="/voice"
                  className="inline-flex items-center gap-2 rounded-xl border border-forest/25 bg-white px-5 py-3 text-sm font-semibold text-forest shadow-sm transition hover:bg-forest/5"
                >
                  <Mic className="h-4 w-4" />
                  Talk to AI Voice Agent
                </Link>
                <Link
                  to="/whatsapp"
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-paper-2"
                >
                  <MessageCircle className="h-4 w-4 text-[#16A34A]" />
                  WhatsApp Bot
                </Link>
                <a
                  href={`tel:${tollFree}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-paper-2"
                >
                  <PhoneCall className="h-4 w-4 text-terra" />
                  Call {tollFree}
                </a>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {highlights.map((item, i) => (
                  <div key={i} className="rounded-xl border border-line bg-white/80 p-3.5 shadow-sm">
                    <div className="font-display text-xl font-bold text-forest sm:text-2xl">{item.value}</div>
                    <div className="mt-0.5 text-xs text-ink-3">{item.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Panel: Quick Guided AI Flows */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-line bg-white p-6 shadow-md">
                <h2 className="font-display text-lg font-bold text-ink">Instant AI Guided Flows</h2>
                <p className="mt-1 text-xs text-ink-3">
                  Jump directly into a step-by-step AI workflow on Web Chat or Voice.
                </p>

                <div className="mt-4 space-y-2.5">
                  {(flows.length > 0
                    ? flows.slice(0, 4)
                    : [
                        { slug: "admission-guide", name: "Guided Admission Assistant", description: "Eligibility, dates & seat checklist", category: "admission" },
                        { slug: "fee-calculator", name: "Interactive Fee Calculator Flow", description: "Tuition, hostel, mess & waiver breakdown", category: "fees" },
                        { slug: "scholarship-finder", name: "Scholarship Eligibility Checker", description: "Match merit, EWS & govt scholarships", category: "scholarship" },
                        { slug: "campus-visit-booking", name: "Campus Visit & Counseling", description: "Schedule an advisor call or tour", category: "custom" },
                      ]
                  ).map((flow) => (
                    <Link
                      key={flow.slug}
                      to={`/chat?flow=${encodeURIComponent(flow.slug)}`}
                      className="flex items-center justify-between rounded-xl border border-line bg-paper/50 p-3.5 transition hover:border-forest/40 hover:bg-forest/5"
                    >
                      <div className="pr-3">
                        <div className="text-sm font-semibold text-ink">{flow.name}</div>
                        <div className="text-xs text-ink-3 line-clamp-1">{flow.description}</div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-forest" />
                    </Link>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-xs text-ink-3">
                  <span>Toll-Free 24x7 AI Calling</span>
                  <a href={`tel:${tollFree}`} className="font-semibold text-forest hover:underline">
                    {tollFree}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── OMNICHANNEL ASSISTANT CARDS ──────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link to="/chat" className="group rounded-2xl border border-line bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest/10 text-forest">
              <MessageSquare className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-semibold text-ink group-hover:text-forest">Website AI Chatbot</h3>
            <p className="mt-1 text-xs text-ink-2">RAG-grounded Q&A, fee cards, scholarship matching, and guided admission flows.</p>
          </Link>

          <Link to="/voice" className="group rounded-2xl border border-line bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-terra/10 text-terra">
              <Mic className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-semibold text-ink group-hover:text-terra">Website AI Voice Agent</h3>
            <p className="mt-1 text-xs text-ink-2">Speak naturally in English, Hindi, or 10+ Indian languages with instant spoken replies.</p>
          </Link>

          <Link to="/whatsapp" className="group rounded-2xl border border-line bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
              <MessageCircle className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-semibold text-ink group-hover:text-[#16A34A]">WhatsApp AI Assistant</h3>
            <p className="mt-1 text-xs text-ink-2">Same chatbot, fee calculator, and admission flows right inside WhatsApp.</p>
          </Link>

          <a href={`tel:${tollFree}`} className="group rounded-2xl border border-line bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-mustard/15 text-[#9A6B12]">
              <PhoneCall className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-semibold text-ink group-hover:text-[#9A6B12]">Toll-Free AI Calling</h3>
            <p className="mt-1 text-xs text-ink-2">Dial {tollFree} anytime to talk to our AI voice calling agent with human transfer.</p>
          </a>
        </div>
      </section>

      {/* ── PROGRAMS & COURSES CATALOG ───────────────────────────────────── */}
      <section id="programs" className="border-t border-line bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-forest">Courses & Admissions</span>
              <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">Programs & Fee Overview</h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {["ALL", "UG", "PG"].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDegreeFilter(lvl)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    degreeFilter === lvl
                      ? "bg-forest text-white"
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
                className="rounded-full border border-line bg-paper px-3.5 py-1.5 text-xs text-ink focus:border-forest focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPrograms.map((prog) => (
              <div key={prog.slug} className="flex flex-col justify-between rounded-2xl border border-line bg-paper/40 p-6 transition hover:shadow-md">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-forest/10 px-2.5 py-0.5 text-[11px] font-semibold text-forest">
                      {prog.degreeLevel} · {prog.duration}
                    </span>
                    {prog.seats && <span className="text-xs text-ink-3">{prog.seats} Seats</span>}
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-ink">{prog.name}</h3>
                  <p className="mt-1 text-xs font-medium text-ink-3">{prog.department}</p>
                  <p className="mt-2 text-sm text-ink-2 line-clamp-2">{prog.description}</p>

                  <div className="mt-4 space-y-1.5 rounded-xl border border-line bg-white p-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-ink-3">Annual Tuition</span>
                      <span className="font-semibold text-ink">{formatINR(prog.annualTuitionFee)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-3">Eligibility</span>
                      <span className="max-w-[60%] text-right text-ink-2 truncate" title={prog.eligibilitySummary}>
                        {prog.eligibilitySummary}
                      </span>
                    </div>
                    {prog.avgPackage && (
                      <div className="flex justify-between">
                        <span className="text-ink-3">Placements ({prog.placementRate})</span>
                        <span className="font-semibold text-forest">Avg {prog.avgPackage}</span>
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
                    className="flex-1 rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink hover:bg-paper-2"
                  >
                    Calculate Fee
                  </button>
                  <Link
                    to={`/chat?prompt=${encodeURIComponent(`Tell me admission details, eligibility, and fees for ${prog.name}`)}`}
                    className="flex-1 rounded-xl bg-forest px-3 py-2 text-center text-xs font-semibold text-white hover:bg-forest-2"
                  >
                    Ask AI
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── INTERACTIVE FEE CALCULATOR ───────────────────────────────────── */}
      <section id="fee-calculator" className="border-t border-line bg-paper py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest">
                <Calculator className="h-4 w-4" />
                <span>Transparent Fee Estimator</span>
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">
                Interactive College Fee Calculator
              </h2>
              <p className="mt-2 text-sm text-ink-2">
                Customize tuition, hostel, mess, transport, and see instant merit scholarship deductions. Or run the guided{" "}
                <Link to="/chat?flow=fee-calculator" className="font-semibold text-forest underline">
                  AI Fee Calculator Flow
                </Link>
                .
              </p>

              <div className="mt-6 space-y-4 rounded-2xl border border-line bg-white p-6 shadow-sm">
                <div>
                  <label className="block text-xs font-semibold text-ink-2">Select Program</label>
                  <select
                    value={calcSlug}
                    onChange={(e) => setCalcSlug(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink focus:border-forest focus:outline-none"
                  >
                    {programs.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.name} ({p.degreeLevel} · {formatINR(p.annualTuitionFee)}/yr)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-line p-3 text-xs font-medium">
                    <input type="checkbox" checked={calcHostel} onChange={(e) => setCalcHostel(e.target.checked)} className="accent-forest" />
                    <span>Hostel ({formatINR(calcProgram?.hostelFee)})</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-line p-3 text-xs font-medium">
                    <input type="checkbox" checked={calcMess} onChange={(e) => setCalcMess(e.target.checked)} className="accent-forest" />
                    <span>Mess Plan ({formatINR(calcProgram?.messFee)})</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-line p-3 text-xs font-medium">
                    <input type="checkbox" checked={calcTransport} onChange={(e) => setCalcTransport(e.target.checked)} className="accent-forest" />
                    <span>Bus ({formatINR(calcProgram?.transportFee)})</span>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-2">
                    Qualifying Marks % (Optional — checks merit tuition waiver)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    placeholder="e.g. 88"
                    value={calcMarks}
                    onChange={(e) => setCalcMarks(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink focus:border-forest focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              {feeSummary && (
                <div className="rounded-2xl border border-forest/20 bg-white p-6 shadow-md">
                  <div className="flex items-center justify-between border-b border-line pb-4">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-ink-3">Estimated Breakdown</div>
                      <h3 className="mt-0.5 font-display text-lg font-bold text-ink">{calcProgram.name}</h3>
                    </div>
                    <span className="rounded-full bg-forest/10 px-3 py-1 text-xs font-semibold text-forest">
                      {calcProgram.duration}
                    </span>
                  </div>

                  <dl className="mt-4 space-y-2.5 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-ink-2">Annual Tuition Fee</dt>
                      <dd className="font-medium">{formatINR(feeSummary.tuition)}</dd>
                    </div>
                    {feeSummary.discount > 0 && (
                      <div className="flex justify-between text-forest">
                        <dt>Scholarship Waiver ({feeSummary.waiverPct}% — {feeSummary.waiverName})</dt>
                        <dd className="font-semibold">- {formatINR(feeSummary.discount)}</dd>
                      </div>
                    )}
                    {feeSummary.hostel > 0 && (
                      <div className="flex justify-between">
                        <dt className="text-ink-2">Annual Hostel Fee</dt>
                        <dd className="font-medium">{formatINR(feeSummary.hostel)}</dd>
                      </div>
                    )}
                    {feeSummary.mess > 0 && (
                      <div className="flex justify-between">
                        <dt className="text-ink-2">Annual Mess Dining Fee</dt>
                        <dd className="font-medium">{formatINR(feeSummary.mess)}</dd>
                      </div>
                    )}
                    {feeSummary.transport > 0 && (
                      <div className="flex justify-between">
                        <dt className="text-ink-2">Annual Bus Transport</dt>
                        <dd className="font-medium">{formatINR(feeSummary.transport)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-line pt-3 font-semibold text-ink">
                      <dt>Annual Recurring Total</dt>
                      <dd>{formatINR(feeSummary.annualTotal)}</dd>
                    </div>
                    <div className="flex justify-between text-xs text-ink-3">
                      <dt>One-Time Admission & Caution Deposit</dt>
                      <dd>{formatINR(feeSummary.otherTotal)}</dd>
                    </div>
                    <div className="flex justify-between rounded-xl bg-forest/10 p-3.5 text-base font-bold text-forest">
                      <dt>Estimated Year 1 Total</dt>
                      <dd>{formatINR(feeSummary.firstYearTotal)}</dd>
                    </div>
                  </dl>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── SCHOLARSHIPS DIRECTORY ───────────────────────────────────────── */}
      <section id="scholarships" className="border-t border-line bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest">
                <Award className="h-4 w-4" />
                <span>Financial Aid & Waivers</span>
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">Scholarships Guide</h2>
            </div>
            <Link
              to="/chat?flow=scholarship-finder"
              className="inline-flex items-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-xs font-semibold text-white hover:bg-forest-2"
            >
              Check My Scholarship Eligibility
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {scholarships.map((s) => (
              <div key={s.slug} className="rounded-2xl border border-line bg-paper/40 p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-mustard/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[#8A5E0C]">
                    {s.providerType} Scholarship
                  </span>
                  {s.deadline && <span className="text-xs text-ink-3">Deadline: {s.deadline}</span>}
                </div>
                <h3 className="mt-3 font-display text-lg font-bold text-ink">{s.name}</h3>
                <p className="mt-1 text-sm font-semibold text-forest">{s.benefitAmount}</p>
                <p className="mt-2 text-sm text-ink-2">{s.description}</p>
                {s.requiredDocuments && (
                  <p className="mt-3 text-xs text-ink-3">
                    <strong>Documents:</strong> {s.requiredDocuments}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ADMISSIONS TIMELINE, HOSTEL & PLACEMENTS ─────────────────────── */}
      <section id="admissions-timeline" className="border-t border-line bg-paper py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid gap-8 lg:grid-cols-3">
          <div className="rounded-2xl border border-line bg-white p-6">
            <GraduationCap className="h-6 w-6 text-forest" />
            <h3 className="mt-3 font-display text-lg font-bold">4-Step Admissions Process</h3>
            <ol className="mt-4 space-y-2.5 text-sm text-ink-2">
              <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-forest mt-0.5" /> Online registration & academic upload</li>
              <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-forest mt-0.5" /> JEE / CUET / CAT / HITM-ET screening</li>
              <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-forest mt-0.5" /> Counseling & scholarship tier lock</li>
              <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-forest mt-0.5" /> ₹25,000 seat-blocking confirmation</li>
            </ol>
          </div>

          <div className="rounded-2xl border border-line bg-white p-6">
            <Building2 className="h-6 w-6 text-terra" />
            <h3 className="mt-3 font-display text-lg font-bold">Hostel, Mess & Transport</h3>
            <p className="mt-2 text-sm text-ink-2">
              24x7 biometric campus hostels (AC & Non-AC twin-sharing), 100 Mbps Wi-Fi, 4-meal hygienic dining, and AC bus connectivity across NCR.
            </p>
            <Link to="/chat?prompt=Tell%20me%20about%20hostel%20rules%20and%20mess%20facilities" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline">
              Ask AI about Hostel & Mess <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl border border-line bg-white p-6">
            <Briefcase className="h-6 w-6 text-forest" />
            <h3 className="mt-3 font-display text-lg font-bold">Placements & Career Cell</h3>
            <p className="mt-2 text-sm text-ink-2">
              94% placement rate across 240+ recruiters including Microsoft, Amazon, Qualcomm, Deloitte, and Oracle, with packages up to ₹32 LPA.
            </p>
            <Link to="/chat?prompt=Share%20placement%20report%20and%20top%20recruiters" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline">
              Ask AI about Placements <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── FAQS & QUICK ADMISSION INQUIRY ───────────────────────────────── */}
      <section id="faqs" className="border-t border-line bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-ink">Frequently Asked Questions</h2>
            <div className="mt-5 space-y-3">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={idx} className="rounded-xl border border-line bg-paper/40">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between px-4 py-3.5 text-left text-sm font-semibold text-ink"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                    {isOpen && <div className="border-t border-line px-4 py-3 text-sm text-ink-2">{faq.answer}</div>}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <form onSubmit={handleInquirySubmit} className="rounded-2xl border border-line bg-paper/50 p-6">
              <h3 className="font-display text-lg font-bold text-ink">Request Admissions Callback</h3>
              <p className="mt-1 text-xs text-ink-3">Or speak right now on {tollFree}.</p>

              <div className="mt-4 space-y-3">
                <input
                  required
                  type="text"
                  placeholder="Student Full Name"
                  value={inquiryForm.studentName}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, studentName: e.target.value })}
                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:border-forest focus:outline-none"
                />
                <input
                  required
                  type="tel"
                  placeholder="Phone / WhatsApp Number"
                  value={inquiryForm.phone}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:border-forest focus:outline-none"
                />
                <input
                  type="email"
                  placeholder="Email Address (optional)"
                  value={inquiryForm.email}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, email: e.target.value })}
                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:border-forest focus:outline-none"
                />
                <select
                  value={inquiryForm.programInterest}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, programInterest: e.target.value })}
                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:border-forest focus:outline-none"
                >
                  {programs.map((p) => (
                    <option key={p.slug} value={p.name}>{p.name}</option>
                  ))}
                </select>
                <textarea
                  rows={2}
                  placeholder="Questions about fees, scholarship, or hostel?"
                  value={inquiryForm.notes}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, notes: e.target.value })}
                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:border-forest focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={inquiryStatus === "submitting"}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-2 disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {inquiryStatus === "submitting" ? "Submitting…" : "Submit Inquiry"}
                </button>
                {inquiryStatus === "success" && (
                  <p className="text-xs font-medium text-forest">Inquiry submitted! Our admissions team will reach out shortly.</p>
                )}
                {inquiryStatus === "error" && (
                  <p className="text-xs font-medium text-danger">Could not submit right now. Please try AI Chat or call {tollFree}.</p>
                )}
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
