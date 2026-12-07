require('dotenv').config();
const { dbService } = require('../services/DatabaseService');

const DEFAULT_CONFIG = {
  id: 'default',
  collegeName: 'Horizon Institute of Technology & Management',
  shortName: 'HITM',
  tagline: '24x7 AI Admissions, Fees, Scholarships & Campus Assistant',
  accentColor: '#1B3A2C',
  tollFreeNumber: process.env.TOLL_FREE_NUMBER || '+18389664013',
  whatsappNumber: process.env.WHATSAPP_PUBLIC_NUMBER || '+18389664013',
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
      answer: 'Early round applications close on May 31, 2026. Final merit and counseling rounds continue through July 25, 2026, subject to seat availability.',
    },
    {
      category: 'fees',
      question: 'Can I pay tuition fees in semester installments?',
      answer: 'Yes. Annual tuition fees can be split into two equal semester installments paid before the start of each semester via UPI, net banking, or education loan DD.',
    },
    {
      category: 'scholarships',
      question: 'How do I apply for a merit scholarship?',
      answer: 'Merit scholarships up to 100% tuition waiver are evaluated automatically during admission based on your Class 12 / UG marks or JEE/CUET rank, and you can also check eligibility instantly using our AI assistant.',
    },
    {
      category: 'hostel',
      question: 'Is hostel accommodation mandatory for outstation students?',
      answer: 'Hostel accommodation is optional, though strongly recommended for first-year students. Both AC and Non-AC twin-sharing rooms with Wi-Fi, laundry, and 4-meal mess plans are available on campus.',
    },
  ],
};

const SEED_PROGRAMS = [
  {
    slug: 'btech-cse-ai',
    name: 'B.Tech Computer Science & AI',
    degreeLevel: 'UG',
    department: 'Computer Science & Engineering',
    duration: '4 Years',
    description: 'Flagship undergraduate engineering program specializing in Artificial Intelligence, Machine Learning, Cloud Computing, and Full-Stack Systems.',
    eligibilitySummary: '10+2 with Physics, Chemistry & Mathematics with minimum 60% aggregate (55% for SC/ST). Valid JEE Main or HITM-ET score.',
    entranceExams: ['JEE Main', 'HITM-ET', 'CUET-UG'],
    annualTuitionFee: 145000,
    hostelFee: 85000,
    messFee: 42000,
    transportFee: 24000,
    otherFees: [
      { label: 'One-Time Admission & Registration Fee', amount: 15000, frequency: 'one-time' },
      { label: 'Refundable Caution Deposit', amount: 10000, frequency: 'refundable' },
      { label: 'Annual Exam & Lab Resource Fee', amount: 8000, frequency: 'annual' },
    ],
    seats: 180,
    placementRate: '96%',
    avgPackage: '₹9.4 LPA',
    highestPackage: '₹32 LPA',
    topRecruiters: ['Microsoft', 'Amazon', 'TCS Digital', 'Infosys Specialist', 'Flipkart'],
    highlights: ['NVIDIA AI Lab access', '6-month paid industry internship', '100% Merit Scholarship eligible'],
    applicationSteps: [
      { step: 1, title: 'Register Online', description: 'Create your applicant profile with email and mobile OTP on the Admissions Portal.' },
      { step: 2, title: 'Upload Academic & Exam Scores', description: 'Submit Class 10, Class 12 marksheet (or appearing roll no.) and JEE Main / HITM-ET scorecard.' },
      { step: 3, title: 'Counseling & Scholarship Review', description: 'Attend online/campus counseling and lock your merit scholarship tier.' },
      { step: 4, title: 'Seat Confirmation Fee', description: 'Pay ₹25,000 seat-blocking amount (adjusted into Semester 1 tuition) to confirm admission.' },
    ],
  },
  {
    slug: 'btech-ece',
    name: 'B.Tech Electronics & Communication',
    degreeLevel: 'UG',
    department: 'Electronics & VLSI',
    duration: '4 Years',
    description: 'Industry-aligned ECE curriculum covering VLSI Design, Embedded Systems, IoT, Robotics, and 5G Communications.',
    eligibilitySummary: '10+2 with PCM and minimum 55% aggregate. Valid JEE Main or HITM-ET score.',
    entranceExams: ['JEE Main', 'HITM-ET'],
    annualTuitionFee: 130000,
    hostelFee: 85000,
    messFee: 42000,
    transportFee: 24000,
    otherFees: [
      { label: 'One-Time Admission & Registration Fee', amount: 15000, frequency: 'one-time' },
      { label: 'Refundable Caution Deposit', amount: 10000, frequency: 'refundable' },
    ],
    seats: 120,
    placementRate: '91%',
    avgPackage: '₹7.6 LPA',
    highestPackage: '₹21 LPA',
    topRecruiters: ['Qualcomm', 'Texas Instruments', 'Bosch', 'Samsung R&D', 'L&T'],
    highlights: ['Dedicated VLSI & IoT Tinkering Lab', 'Minor specialization in AI available'],
    applicationSteps: [
      { step: 1, title: 'Submit Application Form', description: 'Fill personal and Class 12 PCM marks online.' },
      { step: 2, title: 'Entrance / Merit Screening', description: 'Shortlisting via JEE Main percentile or HITM-ET.' },
      { step: 3, title: 'Document Verification & Fee Payment', description: 'Verify original certificates and pay Semester 1 fee.' },
    ],
  },
  {
    slug: 'bca-cloud-ai',
    name: 'BCA (Cloud & Generative AI)',
    degreeLevel: 'UG',
    department: 'Computer Applications',
    duration: '3 Years',
    description: 'Hands-on Bachelor of Computer Applications designed for software development, cloud engineering, and GenAI app builders.',
    eligibilitySummary: '10+2 in any stream with minimum 50% marks (Mathematics or Computer Science preferred).',
    entranceExams: ['CUET-UG', 'Direct Merit'],
    annualTuitionFee: 85000,
    hostelFee: 80000,
    messFee: 42000,
    transportFee: 24000,
    otherFees: [
      { label: 'One-Time Admission Fee', amount: 10000, frequency: 'one-time' },
      { label: 'Refundable Caution Deposit', amount: 5000, frequency: 'refundable' },
    ],
    seats: 120,
    placementRate: '89%',
    avgPackage: '₹5.8 LPA',
    highestPackage: '₹14 LPA',
    topRecruiters: ['Wipro', 'Cognizant', 'Accenture', 'Zoho', 'Deloitte'],
    highlights: ['AWS & Google Cloud certification credits included', 'Hackathon-driven grading'],
    applicationSteps: [
      { step: 1, title: 'Online Application', description: 'Submit Class 12 marks and stream details.' },
      { step: 2, title: 'Personal Interview', description: '15-minute online aptitude & career conversation.' },
      { step: 3, title: 'Fee Payment', description: 'Pay admission fee to confirm your seat.' },
    ],
  },
  {
    slug: 'bba-fintech',
    name: 'BBA (Business Analytics & FinTech)',
    degreeLevel: 'UG',
    department: 'Management Studies',
    duration: '3 Years',
    description: 'Modern management degree blending corporate finance, digital marketing, product analytics, and startup entrepreneurship.',
    eligibilitySummary: '10+2 in any stream with minimum 50% aggregate.',
    entranceExams: ['CUET-UG', 'HITM-MAT', 'Direct Merit'],
    annualTuitionFee: 90000,
    hostelFee: 80000,
    messFee: 42000,
    transportFee: 24000,
    otherFees: [
      { label: 'One-Time Admission Fee', amount: 10000, frequency: 'one-time' },
      { label: 'Refundable Caution Deposit', amount: 5000, frequency: 'refundable' },
    ],
    seats: 90,
    placementRate: '88%',
    avgPackage: '₹5.5 LPA',
    highestPackage: '₹12.5 LPA',
    topRecruiters: ['HDFC Bank', 'EY', 'KPMG', 'Razorpay', 'Paytm'],
    highlights: ['Bloomberg & FinTech simulation terminal', 'Mandatory startup/corporate internship'],
    applicationSteps: [
      { step: 1, title: 'Apply Online', description: 'Fill the BBA application form with Class 12 details.' },
      { step: 2, title: 'Interview Round', description: 'Attend an online/campus interview.' },
      { step: 3, title: 'Confirm Admission', description: 'Verify documents and complete fee payment.' },
    ],
  },
  {
    slug: 'mba-global',
    name: 'MBA (AI Strategy, Finance & Marketing)',
    degreeLevel: 'PG',
    department: 'Management Studies',
    duration: '2 Years',
    description: 'Dual-specialization postgraduate management program with case-method pedagogy, corporate mentorship, and global immersion.',
    eligibilitySummary: 'Bachelor degree in any discipline with minimum 50% marks + valid CAT / MAT / XAT / CMAT / HITM-PG score.',
    entranceExams: ['CAT', 'MAT', 'CMAT', 'XAT'],
    annualTuitionFee: 175000,
    hostelFee: 90000,
    messFee: 44000,
    transportFee: 24000,
    otherFees: [
      { label: 'One-Time Admission & Case Kit Fee', amount: 20000, frequency: 'one-time' },
      { label: 'Refundable Caution Deposit', amount: 10000, frequency: 'refundable' },
    ],
    seats: 120,
    placementRate: '95%',
    avgPackage: '₹10.2 LPA',
    highestPackage: '₹24 LPA',
    topRecruiters: ['Deloitte', 'PwC', 'ICICI Bank', 'Bain Capability Network', 'Infosys Consulting'],
    highlights: ['Dual specialization options', 'Live consulting projects every semester'],
    applicationSteps: [
      { step: 1, title: 'Submit Profile & Test Score', description: 'Upload graduation transcripts and CAT/MAT/CMAT scorecard.' },
      { step: 2, title: 'Group Discussion & PI', description: 'Appear for GD-PI round online or on campus.' },
      { step: 3, title: 'Offer Letter & Fee Deposit', description: 'Receive offer letter within 5 days and confirm seat.' },
    ],
  },
  {
    slug: 'mca-ai-systems',
    name: 'MCA (Master of Computer Applications)',
    degreeLevel: 'PG',
    department: 'Computer Applications',
    duration: '2 Years',
    description: 'Postgraduate computing degree focused on Distributed Systems, DevOps, Cybersecurity, and Applied Machine Learning.',
    eligibilitySummary: 'BCA / B.Sc (CS/IT) or Bachelor degree with Mathematics at 10+2 or graduation level with 50% aggregate.',
    entranceExams: ['NIMCET', 'CUET-PG', 'Direct Merit'],
    annualTuitionFee: 115000,
    hostelFee: 85000,
    messFee: 42000,
    transportFee: 24000,
    otherFees: [
      { label: 'One-Time Admission Fee', amount: 12000, frequency: 'one-time' },
      { label: 'Refundable Caution Deposit', amount: 5000, frequency: 'refundable' },
    ],
    seats: 60,
    placementRate: '93%',
    avgPackage: '₹7.8 LPA',
    highestPackage: '₹19 LPA',
    topRecruiters: ['Oracle', 'SAP Labs', 'Cisco', 'TCS Prime', 'Capgemini'],
    highlights: ['Final semester full-time industry project', 'Cloud & Security certification tracks'],
    applicationSteps: [
      { step: 1, title: 'Apply Online', description: 'Submit graduation marks and CUET-PG/NIMCET score if available.' },
      { step: 2, title: 'Technical Screening', description: 'Short technical discussion with faculty panel.' },
      { step: 3, title: 'Seat Lock', description: 'Upload documents and pay Semester 1 fees.' },
    ],
  },
];

const SEED_SCHOLARSHIPS = [
  {
    slug: 'horizon-merit-excellence',
    name: 'Horizon Merit Excellence Scholarship',
    providerType: 'college',
    description: 'Up to 100% annual tuition fee waiver for high-performing UG & PG entrants based on Class 12 / Graduation percentage or top JEE/CAT percentile.',
    benefitAmount: '50% to 100% Tuition Fee Waiver',
    feeWaiverPercent: 50,
    minPercentage: 85,
    maxIncome: null,
    categories: ['All'],
    eligibleDegrees: ['UG', 'PG'],
    requiredDocuments: 'Class 10 & 12 marksheets (or UG transcript), JEE/CAT scorecard, Government Photo ID',
    deadline: 'June 30, 2026',
    siteUrl: 'https://horizoncollege.edu/scholarships/merit',
    qualifyingQuestions: [
      { id: 'percentage', question: 'What is your Class 12 / Graduation percentage?', type: 'number' },
      { id: 'degreeLevel', question: 'Are you applying for UG or PG?', type: 'select', options: ['UG', 'PG'] },
    ],
    applicationSteps: [
      { step: 1, title: 'Check Merit Slab', description: '95%+ qualifies for 100% tuition waiver; 85%-94.9% qualifies for 50% tuition waiver.' },
      { step: 2, title: 'Upload Marksheet during Admission', description: 'Upload verified marksheet in the admission portal under Scholarship Claim.' },
      { step: 3, title: 'Fee Adjustment', description: 'Scholarship discount is automatically deducted from Semester 1 tuition invoice.' },
    ],
  },
  {
    slug: 'ews-pragati-financial-aid',
    name: 'EWS & Pragati Need-Based Financial Aid',
    providerType: 'college',
    description: 'Financial grant supporting deserving students from families with annual income up to ₹5,00,000.',
    benefitAmount: '40% Tuition Fee Waiver + Book Grant',
    feeWaiverPercent: 40,
    minPercentage: 70,
    maxIncome: 500000,
    categories: ['General', 'EWS', 'OBC', 'SC', 'ST'],
    eligibleDegrees: ['UG', 'PG'],
    requiredDocuments: 'Valid Family Income Certificate (Tehsildar/SDM issued), Marksheet, Aadhaar/ID proof',
    deadline: 'July 15, 2026',
    siteUrl: 'https://horizoncollege.edu/scholarships/ews-aid',
    qualifyingQuestions: [
      { id: 'annualIncome', question: 'What is your annual family income in INR?', type: 'number' },
      { id: 'percentage', question: 'What is your qualifying exam percentage?', type: 'number' },
    ],
    applicationSteps: [
      { step: 1, title: 'Obtain Income Certificate', description: 'Ensure your family income certificate is issued within the current financial year.' },
      { step: 2, title: 'Submit Aid Request Form', description: 'Select Pragati Need-Based Aid while submitting your admission application.' },
      { step: 3, title: 'Committee Verification', description: 'Financial Aid Committee approves waiver within 7 working days.' },
    ],
  },
  {
    slug: 'girl-child-stem-fellowship',
    name: 'Women in STEM & Leadership Grant',
    providerType: 'college',
    description: 'Special tuition support encouraging female students enrolling in B.Tech, BCA, or MCA programs.',
    benefitAmount: '30% Tuition Fee Waiver',
    feeWaiverPercent: 30,
    minPercentage: 75,
    maxIncome: 800000,
    categories: ['All'],
    eligibleDegrees: ['UG', 'PG'],
    requiredDocuments: 'Qualifying Marksheet, Photo ID, Income declaration',
    deadline: 'July 20, 2026',
    siteUrl: 'https://horizoncollege.edu/scholarships/women-stem',
    qualifyingQuestions: [
      { id: 'percentage', question: 'What is your qualifying exam percentage?', type: 'number' },
    ],
    applicationSteps: [
      { step: 1, title: 'Apply to Eligible Program', description: 'Select B.Tech, BCA, or MCA during admission.' },
      { step: 2, title: 'Auto-Tag at Counseling', description: 'Request Women in STEM Grant verification during document check.' },
    ],
  },
  {
    slug: 'sc-st-obc-post-matric',
    name: 'State & National Post-Matric Scholarship Support',
    providerType: 'state',
    description: 'Dedicated college facilitation cell for UP / National Scholarship Portal (NSP) Post-Matric reimbursement for SC, ST, and OBC students.',
    benefitAmount: 'Up to 100% Fee Reimbursement (via Govt Portal)',
    feeWaiverPercent: 25,
    minPercentage: 60,
    maxIncome: 250000,
    categories: ['SC', 'ST', 'OBC'],
    eligibleDegrees: ['UG', 'PG', 'Diploma'],
    requiredDocuments: 'Caste Certificate, Income Certificate, Domicile Certificate, Aadhaar-seeded Bank Passbook, Fee Receipt',
    deadline: 'October 31, 2026',
    siteUrl: 'https://scholarships.gov.in',
    qualifyingQuestions: [
      { id: 'category', question: 'What is your social category?', type: 'select', options: ['General', 'OBC', 'SC', 'ST', 'EWS'] },
      { id: 'annualIncome', question: 'What is your annual family income in INR?', type: 'number' },
    ],
    applicationSteps: [
      { step: 1, title: 'Complete College Admission', description: 'Collect bonafide certificate and official fee receipt from Accounts Desk.' },
      { step: 2, title: 'Apply on NSP / State Portal', description: 'Submit online form on scholarships.gov.in or state portal before deadline.' },
      { step: 3, title: 'Submit Hard Copy to Scholarship Cell', description: 'Submit printout + supporting docs to Room 104 Scholarship Desk for institute verification.' },
    ],
  },
];

const SEED_FLOWS = [
  {
    slug: 'admission-guide',
    name: 'Guided Admission Assistant',
    category: 'admission',
    description: 'Collects student background, degree level, and program interest to give personalized admission steps, deadlines, and optionally book counseling.',
    triggerKeywords: ['admission', 'apply', 'how to join', 'entrance', 'eligibility', 'seat', 'counseling'],
    triggerIntent: 'admission_guidance',
    priority: 1,
    isActive: true,
    steps: [
      {
        id: 'degreeLevel',
        field: 'degreeLevel',
        label: 'Degree Level',
        prompt: 'Are you looking for an Undergraduate (UG) or Postgraduate (PG) program?',
        type: 'select',
        options: ['UG', 'PG'],
        required: true,
        skipIfKnown: true,
      },
      {
        id: 'programInterest',
        field: 'programInterest',
        label: 'Program of Interest',
        prompt: 'Which course or department are you most interested in? (e.g. B.Tech CSE/AI, ECE, BCA, BBA, MBA, MCA)',
        type: 'text',
        required: true,
        skipIfKnown: true,
      },
      {
        id: 'percentage',
        field: 'percentage',
        label: 'Qualifying Percentage',
        prompt: 'What is your Class 12 (for UG) or Graduation (for PG) percentage? (Say "awaiting" if results are pending)',
        type: 'text',
        required: false,
        skipIfKnown: true,
      },
      {
        id: 'studentName',
        field: 'studentName',
        label: 'Full Name',
        prompt: 'May I have your full name so I can prepare your personalized admission checklist?',
        type: 'text',
        required: true,
        skipIfKnown: true,
      },
      {
        id: 'phone',
        field: 'phone',
        label: 'Phone / WhatsApp Number',
        prompt: 'What is the best phone or WhatsApp number to send your admission brochure and counseling confirmation?',
        type: 'phone',
        required: false,
        skipIfKnown: true,
      },
    ],
    completionAction: {
      type: 'save_inquiry',
      ragCategory: 'admissions',
      messageTemplate: 'Your admission inquiry has been logged! Here are your personalized admission steps and next actions.',
    },
  },
  {
    slug: 'fee-calculator',
    name: 'Interactive Fee Calculator Flow',
    category: 'fees',
    description: 'Calculates itemized annual & first-year fees including tuition, optional hostel, mess, transport, and applicable scholarship waivers.',
    triggerKeywords: ['fee', 'fees', 'cost', 'tuition', 'hostel fee', 'installment', 'calculate fee'],
    triggerIntent: 'fee_calculation',
    priority: 2,
    isActive: true,
    steps: [
      {
        id: 'programInterest',
        field: 'programInterest',
        label: 'Program',
        prompt: 'Which program would you like the fee breakdown for? (e.g. B.Tech CSE/AI, B.Tech ECE, BCA, BBA, MBA, MCA)',
        type: 'text',
        required: true,
        skipIfKnown: true,
      },
      {
        id: 'includeHostel',
        field: 'includeHostel',
        label: 'Hostel Accommodation',
        prompt: 'Do you need on-campus hostel accommodation?',
        type: 'boolean',
        options: ['Yes', 'No'],
        required: true,
        skipIfKnown: true,
      },
      {
        id: 'includeMess',
        field: 'includeMess',
        label: 'Mess / Dining Plan',
        prompt: 'Would you like to include the campus mess dining plan?',
        type: 'boolean',
        options: ['Yes', 'No'],
        required: true,
        skipIfKnown: true,
      },
      {
        id: 'includeTransport',
        field: 'includeTransport',
        label: 'Bus Transport',
        prompt: 'Will you need college bus transport? (Choose No if staying in hostel)',
        type: 'boolean',
        options: ['Yes', 'No'],
        required: true,
        skipIfKnown: true,
      },
      {
        id: 'percentage',
        field: 'percentage',
        label: 'Marks % (for Scholarship Waiver)',
        prompt: 'What is your Class 12 / Graduation percentage so I can check if a merit fee waiver applies?',
        type: 'number',
        required: false,
        skipIfKnown: true,
      },
    ],
    completionAction: {
      type: 'fee_calculate',
      ragCategory: 'fees',
      messageTemplate: 'Here is your personalized annual and first-year fee breakdown.',
    },
  },
  {
    slug: 'scholarship-finder',
    name: 'Scholarship Eligibility Checker',
    category: 'scholarship',
    description: 'Checks student marks, family income, social category, and degree level against all college & government scholarships.',
    triggerKeywords: ['scholarship', 'financial aid', 'waiver', 'concession', 'stipend', 'freeship'],
    triggerIntent: 'scholarship_check',
    priority: 3,
    isActive: true,
    steps: [
      {
        id: 'degreeLevel',
        field: 'degreeLevel',
        label: 'Degree Level',
        prompt: 'Which degree level are you applying for?',
        type: 'select',
        options: ['UG', 'PG', 'Diploma'],
        required: true,
        skipIfKnown: true,
      },
      {
        id: 'percentage',
        field: 'percentage',
        label: 'Qualifying Marks %',
        prompt: 'What is your Class 12 or Graduation percentage?',
        type: 'number',
        required: true,
        skipIfKnown: true,
      },
      {
        id: 'annualIncome',
        field: 'annualIncome',
        label: 'Annual Family Income (INR)',
        prompt: 'What is your approximate annual household income in rupees? (e.g. 350000)',
        type: 'number',
        required: true,
        skipIfKnown: true,
      },
      {
        id: 'category',
        field: 'category',
        label: 'Category',
        prompt: 'Which category do you belong to?',
        type: 'select',
        options: ['General', 'EWS', 'OBC', 'SC', 'ST'],
        required: true,
        skipIfKnown: true,
      },
    ],
    completionAction: {
      type: 'scholarship_match',
      ragCategory: 'scholarships',
      messageTemplate: 'Based on your profile, here are the scholarships you match!',
    },
  },
  {
    slug: 'campus-visit-booking',
    name: 'Campus Visit & Counseling Booking',
    category: 'custom',
    description: 'Schedules a 1-on-1 campus tour or online counseling call with an admissions advisor.',
    triggerKeywords: ['visit', 'campus tour', 'counseling', 'counselling', 'book call', 'talk to counselor', 'appointment'],
    triggerIntent: 'counseling_booking',
    priority: 4,
    isActive: true,
    steps: [
      {
        id: 'studentName',
        field: 'studentName',
        label: 'Student Name',
        prompt: 'What is your full name?',
        type: 'text',
        required: true,
        skipIfKnown: true,
      },
      {
        id: 'phone',
        field: 'phone',
        label: 'Phone Number',
        prompt: 'Please share your phone or WhatsApp number for visit confirmation.',
        type: 'phone',
        required: true,
        skipIfKnown: true,
      },
      {
        id: 'visitMode',
        field: 'visitMode',
        label: 'Counseling Mode',
        prompt: 'Would you prefer an In-Person Campus Visit or an Online Video/Phone Counseling session?',
        type: 'select',
        options: ['In-Person Campus Visit', 'Online Counseling'],
        required: true,
        skipIfKnown: true,
      },
      {
        id: 'preferredDate',
        field: 'preferredDate',
        label: 'Preferred Date',
        prompt: 'Which date or day works best for you?',
        type: 'text',
        required: true,
        skipIfKnown: false,
      },
    ],
    completionAction: {
      type: 'save_inquiry',
      ragCategory: 'admissions',
      messageTemplate: 'Your counseling request is registered! Our admissions team will confirm your slot shortly.',
    },
  },
];

const SEED_KNOWLEDGE_DOCS = [
  {
    title: 'Admissions Policy, Deadlines & Document Checklist (2026-27)',
    category: 'admissions',
    sourceType: 'manual',
    rawContent: `Horizon Institute of Technology & Management (HITM) Admissions Guide 2026-27

1. Admission Timeline:
- Application Portal Opens: January 15, 2026
- Early Bird & Merit Scholarship Round Deadline: May 31, 2026
- HITM-ET Entrance Test Windows: April 2026, May 2026, June 2026 (Online Remote Proctored)
- Regular Counseling & Seat Allotment: June 10 - July 25, 2026
- Orientation & Classes Begin: August 10, 2026

2. Mandatory Documents at Reporting:
- Class 10 Marksheet & Passing Certificate (original + 2 self-attested copies)
- Class 12 Marksheet & Passing Certificate (for UG) / Graduation Marksheets (for PG)
- Entrance Exam Scorecard (JEE Main / CUET / CAT / MAT / HITM-ET)
- Transfer Certificate (TC) / Migration Certificate
- Character Certificate from last attended institution
- 4 Passport-size color photographs
- Valid Government Photo ID (Aadhaar / Passport / Voter ID for verification only at physical desk; do not share Aadhaar/OTP in AI chat)
- Category / EWS / Income Certificate (if applying under reserved category or need-based scholarship)

3. Seat Blocking & Refund Policy:
- Seat blocking deposit is ₹25,000, fully adjusted in Semester 1 tuition fees.
- Refund follows UGC 2026 guidelines: 100% refund (minus ₹1,000 processing fee) if withdrawn 15+ days before session start.`,
  },
  {
    title: 'Fee Structure, Installments & Education Loan Policy',
    category: 'fees',
    sourceType: 'manual',
    rawContent: `Horizon Institute Fee Payment & Education Loan Rules

1. Installment Policy:
- Annual tuition fees can be paid in 2 equal semester installments (July & December).
- Hostel and Mess fees are billed annually or in two half-yearly installments upon prior approval.
- Accepted payment modes: Net Banking, UPI, Credit/Debit Card (zero convenience fee via portal), NEFT/RTGS, and Bank Education Loan Demand Draft.

2. Education Loan Assistance:
- HITM has tie-ups with SBI Scholar Loan, HDFC Credila, Axis Bank, and Canara Bank for collateral-free loans up to ₹7.5 Lakhs (higher limits with co-applicant/collateral).
- Bonafide Certificate and Fee Demand Letter for bank loan processing are issued within 24 hours of seat confirmation.

3. Late Fee & Refund Rules:
- 15-day grace period after semester due date; thereafter ₹100/day late fine.
- Caution deposit (₹5,000 - ₹10,000 depending on program) is 100% refundable upon course completion / no-dues clearance.`,
  },
  {
    title: 'Hostel, Mess & Campus Transport Facilities',
    category: 'hostel',
    sourceType: 'manual',
    rawContent: `On-Campus Hostel, Mess & Transport Guide

1. Hostel Facilities:
- Separate Boys and Girls hostels inside the gated campus with 24x7 biometric entry, CCTV, and resident wardens.
- Twin-sharing Non-AC rooms: ₹80,000 - ₹90,000/year depending on block. AC upgrade available at +₹25,000/year.
- Includes high-speed Wi-Fi (100 Mbps), study table, wardrobe, power backup, gym access, and weekly laundry service.

2. Mess & Dining:
- Annual Mess Fee: ₹42,000/year (₹44,000 for PG block) covering Breakfast, Lunch, Evening Snacks, and Dinner.
- Hygienic vegetarian & optional non-veg counters, RO drinking water, and student mess committee menu feedback.

3. Campus Bus Transport:
- AC bus routes covering Delhi NCR, Noida, Greater Noida, Ghaziabad, and Faridabad at ₹24,000/year.`,
  },
  {
    title: 'Placements, Internships & Career Development Cell 2026',
    category: 'placements',
    sourceType: 'manual',
    rawContent: `HITM Training & Placement Highlights

- Overall Placement Rate (2025-26 graduating batch): 94% across UG & PG programs.
- Highest Domestic Package: ₹32 LPA (B.Tech CSE/AI).
- Average Package: ₹9.4 LPA (B.Tech CSE/AI), ₹10.2 LPA (MBA), ₹7.8 LPA (MCA), ₹7.6 LPA (B.Tech ECE).
- Over 240+ recruiting companies visit annually including Microsoft, Amazon, Qualcomm, Deloitte, PwC, Oracle, TCS Digital, Infosys Specialist, Zoho, and Razorpay.
- Career Cell provides DSA & System Design bootcamps from Semester 4, mock AI interviews, resume reviews, and mandatory 6-month industry internships.`,
  },
];

const COLLEGE_TABLES_DDL = [
  `CREATE TABLE IF NOT EXISTS "CollegeConfig" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "collegeName" TEXT NOT NULL DEFAULT 'Horizon Institute of Technology & Management',
    "shortName" TEXT NOT NULL DEFAULT 'HITM',
    "tagline" TEXT NOT NULL DEFAULT 'AI-Powered Admissions, Fees, Scholarship & Campus Guidance 24x7',
    "logoUrl" TEXT,
    "accentColor" TEXT NOT NULL DEFAULT '#1B3A2C',
    "tollFreeNumber" TEXT NOT NULL DEFAULT '+18389664013',
    "whatsappNumber" TEXT,
    "supportEmail" TEXT NOT NULL DEFAULT 'admissions@horizoncollege.edu',
    "campusAddress" TEXT NOT NULL DEFAULT 'Knowledge Park III, Greater Noida, UP 201306',
    "websiteUrl" TEXT NOT NULL DEFAULT 'https://horizoncollege.edu',
    "admissionsOpen" BOOLEAN NOT NULL DEFAULT true,
    "academicYear" TEXT NOT NULL DEFAULT '2026-27',
    "highlights" JSONB,
    "faqs" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CollegeConfig_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE TABLE IF NOT EXISTS "CollegeProgram" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "degreeLevel" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "duration" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "eligibilitySummary" TEXT NOT NULL,
    "entranceExams" JSONB,
    "annualTuitionFee" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "hostelFee" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "messFee" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "transportFee" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "otherFees" JSONB,
    "seats" INTEGER,
    "placementRate" TEXT,
    "avgPackage" TEXT,
    "highestPackage" TEXT,
    "topRecruiters" JSONB,
    "highlights" JSONB,
    "applicationSteps" JSONB,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CollegeProgram_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "CollegeProgram_slug_key" ON "CollegeProgram"("slug");`,
  `CREATE TABLE IF NOT EXISTS "Scholarship" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "providerType" TEXT NOT NULL DEFAULT 'college',
    "description" TEXT NOT NULL,
    "benefitAmount" TEXT NOT NULL,
    "feeWaiverPercent" DOUBLE PRECISION,
    "minPercentage" DOUBLE PRECISION,
    "maxIncome" DOUBLE PRECISION,
    "categories" JSONB,
    "eligibleDegrees" JSONB,
    "requiredDocuments" TEXT,
    "deadline" TEXT,
    "siteUrl" TEXT,
    "qualifyingQuestions" JSONB,
    "applicationSteps" JSONB,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Scholarship_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Scholarship_slug_key" ON "Scholarship"("slug");`,
  `CREATE TABLE IF NOT EXISTS "KnowledgeDocument" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'general',
    "sourceType" TEXT NOT NULL DEFAULT 'manual',
    "sourceUrl" TEXT,
    "fileName" TEXT,
    "rawContent" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'indexed',
    "chunkCount" INTEGER NOT NULL DEFAULT 0,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "KnowledgeDocument_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE INDEX IF NOT EXISTS "KnowledgeDocument_category_status_idx" ON "KnowledgeDocument"("category", "status");`,
  `CREATE TABLE IF NOT EXISTS "KnowledgeChunk" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "chunkIndex" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "metadata" JSONB,
    "embedding" DOUBLE PRECISION[] DEFAULT ARRAY[]::DOUBLE PRECISION[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "KnowledgeChunk_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "KnowledgeChunk_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "KnowledgeDocument"("id") ON DELETE CASCADE ON UPDATE CASCADE
  );`,
  `CREATE INDEX IF NOT EXISTS "KnowledgeChunk_documentId_chunkIndex_idx" ON "KnowledgeChunk"("documentId", "chunkIndex");`,
  `CREATE TABLE IF NOT EXISTS "ConversationFlow" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'custom',
    "description" TEXT NOT NULL,
    "triggerKeywords" JSONB,
    "triggerIntent" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "priority" INTEGER NOT NULL DEFAULT 10,
    "steps" JSONB NOT NULL,
    "completionAction" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ConversationFlow_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "ConversationFlow_slug_key" ON "ConversationFlow"("slug");`,
  `CREATE TABLE IF NOT EXISTS "AdmissionInquiry" (
    "id" TEXT NOT NULL,
    "studentName" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "programInterest" TEXT,
    "flowSlug" TEXT,
    "collectedData" JSONB,
    "channel" TEXT NOT NULL DEFAULT 'web_chat',
    "status" TEXT NOT NULL DEFAULT 'new',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AdmissionInquiry_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE INDEX IF NOT EXISTS "AdmissionInquiry_status_createdAt_idx" ON "AdmissionInquiry"("status", "createdAt");`,
];

async function ensureCollegeTables() {
  for (const ddl of COLLEGE_TABLES_DDL) {
    await dbService.prisma.$executeRawUnsafe(ddl);
  }
}

async function ensureCollegeSeeded({ knowledgeService = null } = {}) {
  try {
    await ensureCollegeTables();
    const existingConfig = await dbService.prisma.collegeConfig.findUnique({ where: { id: 'default' } });
    if (!existingConfig) {
      await dbService.prisma.collegeConfig.create({ data: DEFAULT_CONFIG });
      console.log('[SeedCollege] Created default CollegeConfig.');
    }

    const progCount = await dbService.prisma.collegeProgram.count();
    if (progCount === 0) {
      for (const prog of SEED_PROGRAMS) {
        await dbService.prisma.collegeProgram.upsert({
          where: { slug: prog.slug },
          create: prog,
          update: prog,
        });
      }
      console.log(`[SeedCollege] Seeded ${SEED_PROGRAMS.length} CollegeProgram records.`);
    }

    const scholCount = await dbService.prisma.scholarship.count();
    if (scholCount === 0) {
      for (const sch of SEED_SCHOLARSHIPS) {
        await dbService.prisma.scholarship.upsert({
          where: { slug: sch.slug },
          create: sch,
          update: sch,
        });
      }
      console.log(`[SeedCollege] Seeded ${SEED_SCHOLARSHIPS.length} Scholarship records.`);
    }

    const flowCount = await dbService.prisma.conversationFlow.count();
    if (flowCount === 0) {
      for (const flow of SEED_FLOWS) {
        await dbService.prisma.conversationFlow.upsert({
          where: { slug: flow.slug },
          create: flow,
          update: flow,
        });
      }
      console.log(`[SeedCollege] Seeded ${SEED_FLOWS.length} ConversationFlow records.`);
    }

    const docCount = await dbService.prisma.knowledgeDocument.count();
    if (docCount === 0 && knowledgeService) {
      for (const doc of SEED_KNOWLEDGE_DOCS) {
        await knowledgeService.ingestDocument({
          title: doc.title,
          category: doc.category,
          sourceType: doc.sourceType,
          text: doc.rawContent,
        });
      }
      console.log(`[SeedCollege] Indexed ${SEED_KNOWLEDGE_DOCS.length} KnowledgeDocument records for RAG.`);
    }
  } catch (err) {
    console.error('[SeedCollege] Seeding error:', err);
  }
}

module.exports = {
  ensureCollegeTables,
  ensureCollegeSeeded,
  DEFAULT_CONFIG,
  SEED_PROGRAMS,
  SEED_SCHOLARSHIPS,
  SEED_FLOWS,
  SEED_KNOWLEDGE_DOCS,
};

if (require.main === module) {
  const { knowledgeService } = require('../services/rag/KnowledgeService');
  (async () => {
    await ensureCollegeSeeded({ knowledgeService });
    await dbService.disconnect();
    process.exit(0);
  })();
}
