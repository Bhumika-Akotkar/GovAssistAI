import { apiUrl } from './apiConfig';

export const FALLBACK_COLLEGE_CONFIG = {
  collegeName: 'Horizon Institute of Technology & Management',
  shortName: 'HITM',
  tagline: '24x7 AI Admissions, Fees, Scholarships & Campus Assistant',
  accentColor: '#1B3A2C',
  tollFreeNumber: '+18389664013',
  whatsappNumber: '+18389664013',
  supportEmail: 'admissions@horizoncollege.edu',
  campusAddress: 'Knowledge Park III, Greater Noida, UP 201306',
  websiteUrl: 'https://horizoncollege.edu',
  admissionsOpen: true,
  academicYear: '2026-27',
  highlights: [
    { label: 'Placement Rate', value: '94%' },
    { label: 'Highest Package', value: '₹32 LPA' },
    { label: 'Scholarship Pool', value: '₹4.5 Cr' },
    { label: 'NAAC Grade', value: 'A+' },
  ],
  faqs: [
    {
      category: 'admissions',
      question: 'When do admissions for 2026-27 close?',
      answer: 'Early round applications close on May 31, 2026. Regular counseling rounds continue through July 25, 2026, subject to seat availability.',
    },
    {
      category: 'fees',
      question: 'Can I pay tuition fees in semester installments?',
      answer: 'Yes. Annual tuition fees can be split into two equal semester installments paid before the start of each semester via UPI, net banking, or education loan.',
    },
    {
      category: 'scholarships',
      question: 'How do I apply for a merit scholarship?',
      answer: 'Merit scholarships up to 100% tuition waiver are evaluated automatically during admission based on Class 12 / UG marks or entrance rank.',
    },
    {
      category: 'hostel',
      question: 'Is hostel accommodation mandatory for outstation students?',
      answer: 'Hostel accommodation is optional. Both AC and Non-AC twin-sharing rooms with Wi-Fi, laundry, and 4-meal mess plans are available on campus.',
    },
  ],
};

export const FALLBACK_PROGRAMS = [
  {
    id: 'btech-cse-ai',
    slug: 'btech-cse-ai',
    name: 'B.Tech Computer Science & AI',
    degreeLevel: 'UG',
    department: 'Computer Science & Engineering',
    duration: '4 Years',
    description: 'Specialization in Artificial Intelligence, Machine Learning, Cloud Computing, and Full-Stack Systems.',
    eligibilitySummary: '10+2 with PCM (min 60% aggregate) + JEE Main / HITM-ET score.',
    entranceExams: ['JEE Main', 'HITM-ET', 'CUET-UG'],
    annualTuitionFee: 145000,
    hostelFee: 85000,
    messFee: 42000,
    transportFee: 24000,
    otherFees: [{ label: 'One-Time Admission & Registration', amount: 15000 }, { label: 'Refundable Caution Deposit', amount: 10000 }],
    seats: 180,
    placementRate: '96%',
    avgPackage: '₹9.4 LPA',
    highestPackage: '₹32 LPA',
    topRecruiters: ['Microsoft', 'Amazon', 'TCS Digital', 'Flipkart'],
    highlights: ['NVIDIA AI Lab access', '6-month paid internship', 'Merit Scholarship eligible'],
  },
  {
    id: 'btech-ece',
    slug: 'btech-ece',
    name: 'B.Tech Electronics & Communication',
    degreeLevel: 'UG',
    department: 'Electronics & VLSI',
    duration: '4 Years',
    description: 'Industry-aligned curriculum covering VLSI Design, Embedded Systems, IoT, and 5G Communications.',
    eligibilitySummary: '10+2 with PCM (min 55% aggregate) + JEE Main / HITM-ET.',
    entranceExams: ['JEE Main', 'HITM-ET'],
    annualTuitionFee: 130000,
    hostelFee: 85000,
    messFee: 42000,
    transportFee: 24000,
    otherFees: [{ label: 'One-Time Admission Fee', amount: 15000 }, { label: 'Refundable Caution Deposit', amount: 10000 }],
    seats: 120,
    placementRate: '91%',
    avgPackage: '₹7.6 LPA',
    highestPackage: '₹21 LPA',
    topRecruiters: ['Qualcomm', 'Texas Instruments', 'Bosch', 'Samsung R&D'],
    highlights: ['Dedicated VLSI & IoT Lab', 'Minor in AI available'],
  },
  {
    id: 'bca-cloud-ai',
    slug: 'bca-cloud-ai',
    name: 'BCA (Cloud & Generative AI)',
    degreeLevel: 'UG',
    department: 'Computer Applications',
    duration: '3 Years',
    description: 'Hands-on software engineering, cloud platforms, and Generative AI application development.',
    eligibilitySummary: '10+2 in any stream with min 50% marks.',
    entranceExams: ['CUET-UG', 'Direct Merit'],
    annualTuitionFee: 85000,
    hostelFee: 80000,
    messFee: 42000,
    transportFee: 24000,
    otherFees: [{ label: 'One-Time Admission Fee', amount: 10000 }, { label: 'Caution Deposit', amount: 5000 }],
    seats: 120,
    placementRate: '89%',
    avgPackage: '₹5.8 LPA',
    highestPackage: '₹14 LPA',
    topRecruiters: ['Wipro', 'Cognizant', 'Accenture', 'Zoho'],
    highlights: ['AWS & Cloud certification tracks', 'Hackathon-driven projects'],
  },
  {
    id: 'bba-fintech',
    slug: 'bba-fintech',
    name: 'BBA (Business Analytics & FinTech)',
    degreeLevel: 'UG',
    department: 'Management Studies',
    duration: '3 Years',
    description: 'Corporate finance, digital marketing, product analytics, and startup entrepreneurship.',
    eligibilitySummary: '10+2 in any stream with min 50% aggregate.',
    entranceExams: ['CUET-UG', 'HITM-MAT'],
    annualTuitionFee: 90000,
    hostelFee: 80000,
    messFee: 42000,
    transportFee: 24000,
    otherFees: [{ label: 'One-Time Admission Fee', amount: 10000 }, { label: 'Caution Deposit', amount: 5000 }],
    seats: 90,
    placementRate: '88%',
    avgPackage: '₹5.5 LPA',
    highestPackage: '₹12.5 LPA',
    topRecruiters: ['HDFC Bank', 'EY', 'KPMG', 'Razorpay'],
    highlights: ['FinTech simulation terminal', 'Mandatory corporate internship'],
  },
  {
    id: 'mba-global',
    slug: 'mba-global',
    name: 'MBA (AI Strategy, Finance & Marketing)',
    degreeLevel: 'PG',
    department: 'Management Studies',
    duration: '2 Years',
    description: 'Dual-specialization MBA with case-method learning, corporate mentorship, and global immersion.',
    eligibilitySummary: 'Bachelor degree with min 50% marks + CAT / MAT / CMAT / XAT.',
    entranceExams: ['CAT', 'MAT', 'CMAT', 'XAT'],
    annualTuitionFee: 175000,
    hostelFee: 90000,
    messFee: 44000,
    transportFee: 24000,
    otherFees: [{ label: 'One-Time Admission & Case Kit', amount: 20000 }, { label: 'Caution Deposit', amount: 10000 }],
    seats: 120,
    placementRate: '95%',
    avgPackage: '₹10.2 LPA',
    highestPackage: '₹24 LPA',
    topRecruiters: ['Deloitte', 'PwC', 'ICICI Bank', 'Infosys Consulting'],
    highlights: ['Dual specializations', 'Live consulting projects'],
  },
  {
    id: 'mca-ai-systems',
    slug: 'mca-ai-systems',
    name: 'MCA (Master of Computer Applications)',
    degreeLevel: 'PG',
    department: 'Computer Applications',
    duration: '2 Years',
    description: 'Postgraduate degree focused on Distributed Systems, DevOps, Cybersecurity, and Applied ML.',
    eligibilitySummary: 'BCA / B.Sc (CS/IT) or Bachelor with Math and min 50% aggregate.',
    entranceExams: ['NIMCET', 'CUET-PG', 'Direct Merit'],
    annualTuitionFee: 115000,
    hostelFee: 85000,
    messFee: 42000,
    transportFee: 24000,
    otherFees: [{ label: 'One-Time Admission Fee', amount: 12000 }, { label: 'Caution Deposit', amount: 5000 }],
    seats: 60,
    placementRate: '93%',
    avgPackage: '₹7.8 LPA',
    highestPackage: '₹19 LPA',
    topRecruiters: ['Oracle', 'SAP Labs', 'Cisco', 'TCS Prime'],
    highlights: ['Full-semester industry project', 'Cloud & Security tracks'],
  },
];

export const FALLBACK_SCHOLARSHIPS = [
  {
    id: 'horizon-merit-excellence',
    slug: 'horizon-merit-excellence',
    name: 'Horizon Merit Excellence Scholarship',
    providerType: 'college',
    description: '50% to 100% tuition fee waiver for high-scoring UG & PG students based on Class 12 / Graduation marks.',
    benefitAmount: '50% to 100% Tuition Waiver',
    feeWaiverPercent: 50,
    minPercentage: 85,
    maxIncome: null,
    categories: ['All'],
    eligibleDegrees: ['UG', 'PG'],
    requiredDocuments: 'Class 10 & 12 / UG marksheets, Entrance scorecard, Photo ID',
    deadline: 'June 30, 2026',
  },
  {
    id: 'ews-pragati-financial-aid',
    slug: 'ews-pragati-financial-aid',
    name: 'EWS & Pragati Need-Based Financial Aid',
    providerType: 'college',
    description: 'Financial support for students from families with annual income up to ₹5,00,000.',
    benefitAmount: '40% Tuition Waiver + Book Grant',
    feeWaiverPercent: 40,
    minPercentage: 70,
    maxIncome: 500000,
    categories: ['General', 'EWS', 'OBC', 'SC', 'ST'],
    eligibleDegrees: ['UG', 'PG'],
    requiredDocuments: 'Family Income Certificate, Marksheet, Photo ID',
    deadline: 'July 15, 2026',
  },
  {
    id: 'girl-child-stem-fellowship',
    slug: 'girl-child-stem-fellowship',
    name: 'Women in STEM & Leadership Grant',
    providerType: 'college',
    description: 'Tuition support encouraging women enrolling in B.Tech, BCA, or MCA programs.',
    benefitAmount: '30% Tuition Fee Waiver',
    feeWaiverPercent: 30,
    minPercentage: 75,
    maxIncome: 800000,
    categories: ['All'],
    eligibleDegrees: ['UG', 'PG'],
    requiredDocuments: 'Qualifying Marksheet, Photo ID, Income declaration',
    deadline: 'July 20, 2026',
  },
  {
    id: 'sc-st-obc-post-matric',
    slug: 'sc-st-obc-post-matric',
    name: 'State & National Post-Matric Scholarship Support',
    providerType: 'state',
    description: 'Dedicated college facilitation cell for NSP / State Post-Matric reimbursement for SC, ST, and OBC students.',
    benefitAmount: 'Up to 100% Fee Reimbursement (Govt Portal)',
    feeWaiverPercent: 25,
    minPercentage: 60,
    maxIncome: 250000,
    categories: ['SC', 'ST', 'OBC'],
    eligibleDegrees: ['UG', 'PG', 'Diploma'],
    requiredDocuments: 'Caste Certificate, Income Certificate, Domicile, Fee Receipt',
    deadline: 'October 31, 2026',
  },
];

async function safeJsonFetch(url, fallback) {
  try {
    const res = await fetch(apiUrl(url), { headers: { Accept: 'application/json' } });
    if (!res.ok) return fallback;
    const data = await res.json();
    return data || fallback;
  } catch {
    return fallback;
  }
}

const CONFIG_CACHE_KEY = 'hitm_college_config_cache';
let _cachedConfig = null;
let _configPromise = null;

export function getCachedCollegeConfig() {
  if (_cachedConfig) return _cachedConfig;
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(CONFIG_CACHE_KEY);
      if (raw) {
        _cachedConfig = { ...FALLBACK_COLLEGE_CONFIG, ...JSON.parse(raw) };
        return _cachedConfig;
      }
    }
  } catch {
    // ignore storage errors
  }
  return FALLBACK_COLLEGE_CONFIG;
}

export function notifyCollegeConfigUpdated(config) {
  if (!config || typeof config !== 'object') return;
  _cachedConfig = { ...FALLBACK_COLLEGE_CONFIG, ...config };
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(CONFIG_CACHE_KEY, JSON.stringify(_cachedConfig));
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('college-config-updated', { detail: _cachedConfig }));
    }
  } catch {
    // ignore
  }
}

export async function fetchCollegeConfig(forceRefresh = false) {
  if (!forceRefresh && _configPromise) return _configPromise;
  _configPromise = safeJsonFetch('/api/college/config', FALLBACK_COLLEGE_CONFIG).then((data) => {
    const merged = { ...FALLBACK_COLLEGE_CONFIG, ...(data || {}) };
    _cachedConfig = merged;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(CONFIG_CACHE_KEY, JSON.stringify(merged));
      }
    } catch {
      // ignore
    }
    return merged;
  });
  return _configPromise;
}

export async function fetchCollegePrograms() {
  const data = await safeJsonFetch('/api/college/programs', FALLBACK_PROGRAMS);
  return Array.isArray(data) && data.length > 0 ? data : FALLBACK_PROGRAMS;
}

export async function fetchScholarships() {
  const data = await safeJsonFetch('/api/college/scholarships', FALLBACK_SCHOLARSHIPS);
  return Array.isArray(data) && data.length > 0 ? data : FALLBACK_SCHOLARSHIPS;
}

export async function fetchActiveFlows() {
  const data = await safeJsonFetch('/api/flows?activeOnly=true', []);
  return Array.isArray(data) ? data : [];
}

export async function submitAdmissionInquiry(payload) {
  const res = await fetch(apiUrl('/api/college/inquiries'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to submit inquiry');
  return res.json();
}

export function formatINR(value) {
  const num = Number(value) || 0;
  return `₹${num.toLocaleString('en-IN')}`;
}
