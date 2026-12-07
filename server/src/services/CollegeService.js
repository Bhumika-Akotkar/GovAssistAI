const { dbService } = require('./DatabaseService');

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'item';
}

class CollegeService {
  async getConfig() {
    try {
      let config = await dbService.prisma.collegeConfig.findUnique({
        where: { id: 'default' },
      });
      if (!config) {
        config = await dbService.prisma.collegeConfig.create({
          data: {
            id: 'default',
            tollFreeNumber: process.env.TOLL_FREE_NUMBER || '+18389664013',
          },
        });
      }
      return config;
    } catch (err) {
      console.error('[CollegeService] getConfig error:', err);
      return {
        id: 'default',
        collegeName: 'Horizon Institute of Technology & Management',
        shortName: 'HITM',
        tagline: 'AI-Powered Admissions, Fees, Scholarship & Campus Guidance 24x7',
        tollFreeNumber: process.env.TOLL_FREE_NUMBER || '+18389664013',
        supportEmail: 'admissions@horizoncollege.edu',
        academicYear: '2026-27',
        admissionsOpen: true,
      };
    }
  }

  async updateConfig(data) {
    const allowed = [
      'collegeName',
      'shortName',
      'tagline',
      'logoUrl',
      'accentColor',
      'tollFreeNumber',
      'whatsappNumber',
      'supportEmail',
      'campusAddress',
      'websiteUrl',
      'admissionsOpen',
      'academicYear',
      'highlights',
      'faqs',
    ];
    const update = {};
    for (const key of allowed) {
      if (data[key] !== undefined) update[key] = data[key];
    }
    return dbService.prisma.collegeConfig.upsert({
      where: { id: 'default' },
      create: { id: 'default', ...update },
      update,
    });
  }

  async listPrograms({ degreeLevel, department, search, activeOnly = true } = {}) {
    const where = {};
    if (activeOnly) where.isActive = true;
    if (degreeLevel) where.degreeLevel = degreeLevel;
    if (department) where.department = { contains: department, mode: 'insensitive' };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { department: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }
    return dbService.prisma.collegeProgram.findMany({
      where,
      orderBy: [{ degreeLevel: 'asc' }, { name: 'asc' }],
    });
  }

  async getProgram(slugOrId) {
    return dbService.prisma.collegeProgram.findFirst({
      where: { OR: [{ id: slugOrId }, { slug: slugOrId }] },
    });
  }

  async upsertProgram(data) {
    const slug = data.slug || slugify(data.name);
    const payload = {
      slug,
      name: data.name,
      degreeLevel: data.degreeLevel || 'UG',
      department: data.department || 'Engineering',
      duration: data.duration || '4 Years',
      description: data.description || '',
      eligibilitySummary: data.eligibilitySummary || '',
      entranceExams: data.entranceExams || [],
      annualTuitionFee: Number(data.annualTuitionFee) || 0,
      hostelFee: Number(data.hostelFee) || 0,
      messFee: Number(data.messFee) || 0,
      transportFee: Number(data.transportFee) || 0,
      otherFees: data.otherFees || [],
      seats: data.seats !== undefined && data.seats !== null && data.seats !== '' ? Number(data.seats) : null,
      placementRate: data.placementRate || null,
      avgPackage: data.avgPackage || null,
      highestPackage: data.highestPackage || null,
      topRecruiters: data.topRecruiters || [],
      highlights: data.highlights || [],
      applicationSteps: data.applicationSteps || [],
      isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
    };

    if (data.id) {
      return dbService.prisma.collegeProgram.update({
        where: { id: data.id },
        data: payload,
      });
    }
    return dbService.prisma.collegeProgram.upsert({
      where: { slug },
      create: payload,
      update: payload,
    });
  }

  async deleteProgram(id) {
    return dbService.prisma.collegeProgram.delete({ where: { id } });
  }

  async listScholarships({ providerType, degreeLevel, category, search, activeOnly = true } = {}) {
    const where = {};
    if (activeOnly) where.isActive = true;
    if (providerType) where.providerType = providerType;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { benefitAmount: { contains: search, mode: 'insensitive' } },
      ];
    }
    const items = await dbService.prisma.scholarship.findMany({
      where,
      orderBy: { createdAt: 'asc' },
    });

    return items.filter((item) => {
      if (degreeLevel && Array.isArray(item.eligibleDegrees) && item.eligibleDegrees.length > 0) {
        const matchDeg = item.eligibleDegrees.some(
          (d) => String(d).toLowerCase() === String(degreeLevel).toLowerCase()
        );
        if (!matchDeg) return false;
      }
      if (category && Array.isArray(item.categories) && item.categories.length > 0) {
        const matchCat = item.categories.some(
          (c) => String(c).toLowerCase() === String(category).toLowerCase() || String(c).toLowerCase() === 'all'
        );
        if (!matchCat) return false;
      }
      return true;
    });
  }

  async upsertScholarship(data) {
    const slug = data.slug || slugify(data.name);
    const payload = {
      slug,
      name: data.name,
      providerType: data.providerType || 'college',
      description: data.description || '',
      benefitAmount: data.benefitAmount || '',
      feeWaiverPercent:
        data.feeWaiverPercent !== undefined && data.feeWaiverPercent !== null && data.feeWaiverPercent !== ''
          ? Number(data.feeWaiverPercent)
          : null,
      minPercentage:
        data.minPercentage !== undefined && data.minPercentage !== null && data.minPercentage !== ''
          ? Number(data.minPercentage)
          : null,
      maxIncome:
        data.maxIncome !== undefined && data.maxIncome !== null && data.maxIncome !== ''
          ? Number(data.maxIncome)
          : null,
      categories: data.categories || ['All'],
      eligibleDegrees: data.eligibleDegrees || ['UG', 'PG'],
      requiredDocuments: data.requiredDocuments || '',
      deadline: data.deadline || null,
      siteUrl: data.siteUrl || null,
      qualifyingQuestions: data.qualifyingQuestions || [],
      applicationSteps: data.applicationSteps || [],
      isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
    };

    if (data.id) {
      return dbService.prisma.scholarship.update({
        where: { id: data.id },
        data: payload,
      });
    }
    return dbService.prisma.scholarship.upsert({
      where: { slug },
      create: payload,
      update: payload,
    });
  }

  async deleteScholarship(id) {
    return dbService.prisma.scholarship.delete({ where: { id } });
  }

  /**
   * Match eligible scholarships deterministically based on student profile.
   */
  async evaluateScholarships({ percentage, annualIncome, category, degreeLevel } = {}) {
    const all = await this.listScholarships({ activeOnly: true });
    const matched = [];
    const notMatched = [];

    for (const s of all) {
      const reasons = [];
      let eligible = true;

      if (s.minPercentage != null && percentage != null) {
        if (Number(percentage) < Number(s.minPercentage)) {
          eligible = false;
          reasons.push(`Requires at least ${s.minPercentage}% marks (yours: ${percentage}%)`);
        } else {
          reasons.push(`Meets ${s.minPercentage}% academic score requirement`);
        }
      }

      if (s.maxIncome != null && annualIncome != null) {
        if (Number(annualIncome) > Number(s.maxIncome)) {
          eligible = false;
          reasons.push(`Family income exceeds ₹${Number(s.maxIncome).toLocaleString('en-IN')} limit`);
        } else {
          reasons.push(`Within ₹${Number(s.maxIncome).toLocaleString('en-IN')} income limit`);
        }
      }

      if (category && Array.isArray(s.categories) && s.categories.length > 0) {
        const cats = s.categories.map((c) => String(c).toLowerCase());
        if (!cats.includes('all') && !cats.includes('any') && !cats.includes(String(category).toLowerCase())) {
          eligible = false;
          reasons.push(`Applicable for ${s.categories.join(', ')} categories`);
        }
      }

      if (degreeLevel && Array.isArray(s.eligibleDegrees) && s.eligibleDegrees.length > 0) {
        const degs = s.eligibleDegrees.map((d) => String(d).toLowerCase());
        if (!degs.includes('all') && !degs.includes(String(degreeLevel).toLowerCase())) {
          eligible = false;
          reasons.push(`Only for ${s.eligibleDegrees.join(', ')} programs`);
        }
      }

      if (eligible) {
        matched.push({ scholarship: s, reasons });
      } else {
        notMatched.push({ scholarship: s, reasons });
      }
    }

    return { matched, notMatched };
  }

  /**
   * Calculate itemized annual & total program fees with optional hostel, mess, transport, and scholarship waiver.
   */
  async calculateProgramFees({
    programQuery,
    includeHostel = false,
    includeMess = false,
    includeTransport = false,
    percentage = null,
    annualIncome = null,
    category = null,
  }) {
    const programs = await this.listPrograms({ activeOnly: true });
    const q = String(programQuery || '').toLowerCase().trim();
    const program =
      programs.find((p) => p.slug.toLowerCase() === q) ||
      programs.find((p) => p.name.toLowerCase() === q) ||
      programs.find((p) => p.name.toLowerCase().includes(q) || p.department.toLowerCase().includes(q)) ||
      programs[0];

    if (!program) {
      return { found: false, error: 'No matching program found in catalog.' };
    }

    const tuition = Number(program.annualTuitionFee) || 0;
    const hostel = includeHostel ? Number(program.hostelFee) || 0 : 0;
    const mess = includeMess ? Number(program.messFee) || 0 : 0;
    const transport = includeTransport ? Number(program.transportFee) || 0 : 0;

    let otherOneTime = 0;
    const otherFeeItems = Array.isArray(program.otherFees) ? program.otherFees : [];
    for (const item of otherFeeItems) {
      otherOneTime += Number(item.amount) || 0;
    }

    // Check best applicable scholarship waiver if marks/income/category provided
    let bestWaiverPercent = 0;
    let appliedScholarship = null;
    if (percentage != null || annualIncome != null || category != null) {
      const { matched } = await this.evaluateScholarships({
        percentage,
        annualIncome,
        category,
        degreeLevel: program.degreeLevel,
      });
      for (const m of matched) {
        const pct = Number(m.scholarship.feeWaiverPercent) || 0;
        if (pct > bestWaiverPercent) {
          bestWaiverPercent = pct;
          appliedScholarship = m.scholarship;
        }
      }
    }

    const tuitionDiscount = Math.round((tuition * bestWaiverPercent) / 100);
    const netTuition = Math.max(0, tuition - tuitionDiscount);
    const annualRecurringTotal = netTuition + hostel + mess + transport;
    const firstYearTotal = annualRecurringTotal + otherOneTime;

    return {
      found: true,
      program: {
        id: program.id,
        slug: program.slug,
        name: program.name,
        degreeLevel: program.degreeLevel,
        duration: program.duration,
        department: program.department,
      },
      breakdown: {
        annualTuitionFee: tuition,
        tuitionDiscount,
        netTuitionFee: netTuition,
        hostelFee: hostel,
        messFee: mess,
        transportFee: transport,
        otherFees: otherFeeItems,
        otherFeesTotal: otherOneTime,
        annualRecurringTotal,
        firstYearTotal,
      },
      appliedScholarship: appliedScholarship
        ? {
            name: appliedScholarship.name,
            waiverPercent: bestWaiverPercent,
            benefitAmount: appliedScholarship.benefitAmount,
          }
        : null,
    };
  }

  async createInquiry(data) {
    return dbService.prisma.admissionInquiry.create({
      data: {
        studentName: data.studentName || null,
        phone: data.phone || null,
        email: data.email || null,
        programInterest: data.programInterest || null,
        flowSlug: data.flowSlug || null,
        collectedData: data.collectedData || {},
        channel: data.channel || 'web_chat',
        status: data.status || 'new',
        notes: data.notes || null,
      },
    });
  }

  async listInquiries({ status, limit = 100 } = {}) {
    const where = status ? { status } : {};
    return dbService.prisma.admissionInquiry.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async updateInquiryStatus(id, { status, notes }) {
    return dbService.prisma.admissionInquiry.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(notes !== undefined ? { notes } : {}),
      },
    });
  }
}

const collegeService = new CollegeService();
module.exports = { CollegeService, collegeService, slugify };
