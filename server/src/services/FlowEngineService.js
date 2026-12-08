const { dbService } = require('./DatabaseService');
const { collegeService } = require('./CollegeService');
const { knowledgeService } = require('./rag/KnowledgeService');

const SENSITIVE_PATTERNS = [
  /\b\d{4}\s*\d{4}\s*\d{4}\b/, // Aadhaar-like 12 digits
  /\b\d{4}\s*\d{4}\s*\d{4}\s*\d{4}\b/, // Card 16 digits
  /\botp\b/i,
  /one[\s-]*time[\s-]*password/i,
  /\bpassword\b/i,
  /\bpasscode\b/i,
  /\bifsc\b/i,
  /\bcvv\b/i,
  /bank[\s_-]*account/i,
  /credit[\s_-]*card/i,
  /debit[\s_-]*card/i,
];

function containsSensitiveData(value) {
  const text = String(value || '');
  return SENSITIVE_PATTERNS.some((re) => re.test(text));
}

function parseBooleanValue(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (/^(yes|y|yeah|yep|true|1|haan|ha|ji|ok|okay|sure|include|want)$/i.test(s)) return true;
  if (/^(no|n|nope|false|0|nahi|na|nah|dont|don't|skip|without)$/i.test(s)) return false;
  if (s.includes('yes') || s.includes('haan') || s.includes('include')) return true;
  if (s.includes('no') || s.includes('nahi') || s.includes('not')) return false;
  return null;
}

function parseNumberValue(raw) {
  const s = String(raw || '').trim().toLowerCase().replace(/,/g, '');
  const lakhMatch = s.match(/(\d+(?:\.\d+)?)\s*(lakh|lac|lpa|l)\b/i);
  if (lakhMatch) return parseFloat(lakhMatch[1]) * 100000;
  const kMatch = s.match(/(\d+(?:\.\d+)?)\s*k\b/i);
  if (kMatch) return parseFloat(kMatch[1]) * 1000;
  const numMatch = s.match(/-?\d+(?:\.\d+)?/);
  if (numMatch) return parseFloat(numMatch[0]);
  return null;
}

function matchSelectOption(raw, options = []) {
  if (!Array.isArray(options) || options.length === 0) return String(raw || '').trim();
  const s = String(raw || '').trim().toLowerCase();
  // Numeric selection ("1", "2", ...)
  if (/^\d+$/.test(s)) {
    const idx = parseInt(s, 10) - 1;
    if (idx >= 0 && idx < options.length) return options[idx];
  }
  const exact = options.find((opt) => String(opt).toLowerCase() === s);
  if (exact) return exact;
  const partial = options.find(
    (opt) => String(opt).toLowerCase().includes(s) || s.includes(String(opt).toLowerCase())
  );
  return partial || null;
}

function looksLikeIntentSwitch(rawValue, currentStep) {
  const text = String(rawValue || '').trim();
  if (text.length < 18) return false;
  if (!text.includes('?') && !/^(what|how|when|where|tell me|can you|do you|which|show me|explain)/i.test(text)) {
    return false;
  }
  if (currentStep?.type === 'number' || currentStep?.type === 'boolean' || currentStep?.type === 'select') {
    return true;
  }
  return false;
}

class FlowEngineService {
  constructor({ channel = 'web_chat' } = {}) {
    this.channel = channel;
    this.status = 'idle'; // 'idle' | 'collecting' | 'completed'
    this.activeFlow = null;
    this.currentStepIndex = 0;
    this.collectedData = {};
    this.lastResult = null;
  }

  isActive() {
    return this.status === 'collecting' && Boolean(this.activeFlow);
  }

  serializeState() {
    return {
      status: this.status,
      activeFlowSlug: this.activeFlow?.slug || null,
      currentStepIndex: this.currentStepIndex,
      collectedData: this.collectedData,
      lastResult: this.lastResult,
    };
  }

  async restoreState(state) {
    if (!state || !state.activeFlowSlug) return;
    this.collectedData = state.collectedData || {};
    this.currentStepIndex = state.currentStepIndex || 0;
    this.status = state.status || 'idle';
    this.lastResult = state.lastResult || null;

    if (this.status === 'collecting') {
      const flow = await dbService.prisma.conversationFlow.findUnique({
        where: { slug: state.activeFlowSlug },
      });
      if (flow && flow.isActive) {
        this.activeFlow = flow;
      } else {
        this.reset();
      }
    }
  }

  reset() {
    this.status = 'idle';
    this.activeFlow = null;
    this.currentStepIndex = 0;
    this.lastResult = null;
  }

  async listActiveFlows() {
    return dbService.prisma.conversationFlow.findMany({
      where: { isActive: true },
      orderBy: [{ priority: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async findFlow(slugOrQuery) {
    const q = String(slugOrQuery || '').trim().toLowerCase();
    const flows = await this.listActiveFlows();
    if (flows.length === 0) return null;
    if (!q) return flows[0];

    const direct = flows.find(
      (f) => f.slug.toLowerCase() === q || f.id.toLowerCase() === q || f.name.toLowerCase() === q
    );
    if (direct) return direct;

    const categoryMatch = flows.find((f) => f.category.toLowerCase() === q);
    if (categoryMatch) return categoryMatch;

    return (
      flows.find((f) => {
        const keywords = Array.isArray(f.triggerKeywords) ? f.triggerKeywords : [];
        return (
          f.name.toLowerCase().includes(q) ||
          f.slug.toLowerCase().includes(q) ||
          keywords.some((kw) => q.includes(String(kw).toLowerCase()) || String(kw).toLowerCase().includes(q))
        );
      }) || null
    );
  }

  _getSteps() {
    return Array.isArray(this.activeFlow?.steps) ? this.activeFlow.steps : [];
  }

  _findNextPendingStepIndex(startIdx = 0) {
    const steps = this._getSteps();
    for (let i = startIdx; i < steps.length; i++) {
      const step = steps[i];
      const alreadyHas =
        this.collectedData[step.field] !== undefined &&
        this.collectedData[step.field] !== null &&
        this.collectedData[step.field] !== '';
      if (step.skipIfKnown && alreadyHas) {
        continue;
      }
      return i;
    }
    return -1;
  }

  async _formatStepPrompt(step) {
    let options = Array.isArray(step.options) ? step.options : [];
    if (
      options.length === 0 &&
      /^(program|programName|programInterest|course|degreeProgram)$/i.test(String(step.field || ''))
    ) {
      try {
        const deg = this.collectedData?.degreeLevel;
        const programs = await collegeService.listPrograms({
          activeOnly: true,
          ...(deg && /^(UG|PG|Diploma|PhD)$/i.test(String(deg).trim()) ? { degreeLevel: String(deg).trim().toUpperCase() } : {}),
        });
        if (Array.isArray(programs) && programs.length > 0) {
          options = programs.slice(0, 6).map((p) => p.name);
        }
      } catch {
        // ignore fallback
      }
    }
    return {
      stepId: step.id || step.field,
      field: step.field,
      label: step.label || step.field,
      type: step.type || 'text',
      prompt: step.prompt,
      options,
      required: step.required !== false,
    };
  }

  async startFlow({ flowSlugOrId, knownData = {} } = {}) {
    const flow = await this.findFlow(flowSlugOrId);
    if (!flow) {
      return {
        ok: false,
        error: `No active flow found matching "${flowSlugOrId}".`,
      };
    }

    this.activeFlow = flow;
    this.status = 'collecting';
    const preservedContact = {};
    for (const key of ['studentName', 'phone', 'email']) {
      if (this.collectedData[key]) preservedContact[key] = this.collectedData[key];
    }
    this.collectedData = {
      ...preservedContact,
      ...(knownData && typeof knownData === 'object' ? knownData : {}),
    };

    const nextIdx = this._findNextPendingStepIndex(0);
    if (nextIdx === -1) {
      return this.completeFlow();
    }

    this.currentStepIndex = nextIdx;
    const step = this._getSteps()[nextIdx];
    return {
      ok: true,
      status: 'collecting',
      flow: { slug: flow.slug, name: flow.name, category: flow.category },
      collectedData: this.collectedData,
      nextStep: await this._formatStepPrompt(step),
      totalSteps: this._getSteps().length,
      currentStepNumber: nextIdx + 1,
    };
  }

  async answerStep({ field = null, rawValue = '', isUnknown = false } = {}) {
    if (!this.isActive()) {
      return {
        ok: false,
        error: 'No active guided flow is currently running.',
      };
    }

    if (/^(cancel|stop|exit|quit|cancel flow|stop flow)$/i.test(String(rawValue || '').trim())) {
      this.reset();
      return {
        ok: true,
        status: 'cancelled',
        message: 'Guided flow cancelled. How else can I assist you?',
      };
    }

    const steps = this._getSteps();
    let stepIdx = this.currentStepIndex;
    if (field) {
      const foundIdx = steps.findIndex((s) => s.field === field || s.id === field);
      if (foundIdx !== -1) stepIdx = foundIdx;
    }
    const currentStep = steps[stepIdx];
    if (!currentStep) {
      return this.completeFlow();
    }

    if (containsSensitiveData(rawValue)) {
      return {
        ok: false,
        status: 'collecting',
        validationError: 'SENSITIVE_DATA_DETECTED',
        message: 'For your privacy, please do not share Aadhaar numbers, OTPs, bank account details, or passwords.',
        nextStep: await this._formatStepPrompt(currentStep),
      };
    }

    if (looksLikeIntentSwitch(rawValue, currentStep)) {
      this.reset();
      return {
        ok: true,
        status: 'interrupted',
        intentSwitch: true,
        message: 'User asked a new question; exiting current flow.',
      };
    }

    if (isUnknown || /^(skip|don'?t know|not sure|awaiting|pending|na|n\/a)$/i.test(String(rawValue || '').trim())) {
      if (currentStep.required === false) {
        this.collectedData[currentStep.field] = null;
      } else {
        this.collectedData[currentStep.field] = String(rawValue || '').trim() || 'Not provided';
      }
    } else {
      const stepType = currentStep.type || 'text';
      let parsedValue = String(rawValue || '').trim();

      if (stepType === 'number') {
        const num = parseNumberValue(rawValue);
        if (num === null || Number.isNaN(num)) {
          return {
            ok: false,
            status: 'collecting',
            validationError: 'INVALID_VALUE',
            message: `Please provide a valid number for ${currentStep.label || currentStep.field}.`,
            nextStep: await this._formatStepPrompt(currentStep),
          };
        }
        parsedValue = num;
      } else if (stepType === 'boolean') {
        const boolVal = parseBooleanValue(rawValue);
        if (boolVal === null) {
          return {
            ok: false,
            status: 'collecting',
            validationError: 'INVALID_VALUE',
            message: `Please answer Yes or No for ${currentStep.label || currentStep.field}.`,
            nextStep: await this._formatStepPrompt(currentStep),
          };
        }
        parsedValue = boolVal;
      } else if (stepType === 'select' && Array.isArray(currentStep.options) && currentStep.options.length > 0) {
        const matched = matchSelectOption(rawValue, currentStep.options);
        if (!matched) {
          return {
            ok: false,
            status: 'collecting',
            validationError: 'INVALID_VALUE',
            message: `Please choose one of: ${currentStep.options.join(', ')}.`,
            nextStep: await this._formatStepPrompt(currentStep),
          };
        }
        parsedValue = matched;
      } else if (stepType === 'phone') {
        const digits = String(rawValue || '').replace(/[^\d+]/g, '');
        if (digits.length < 7) {
          return {
            ok: false,
            status: 'collecting',
            validationError: 'INVALID_VALUE',
            message: 'Please provide a valid 10-digit phone or WhatsApp number.',
            nextStep: await this._formatStepPrompt(currentStep),
          };
        }
        parsedValue = digits;
      } else if (stepType === 'email') {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(parsedValue)) {
          return {
            ok: false,
            status: 'collecting',
            validationError: 'INVALID_VALUE',
            message: 'Please provide a valid email address.',
            nextStep: await this._formatStepPrompt(currentStep),
          };
        }
      }

      if (!parsedValue && parsedValue !== 0 && parsedValue !== false) {
        return {
          ok: false,
          status: 'collecting',
          validationError: 'INVALID_VALUE',
          message: `Please provide ${currentStep.label || currentStep.field}.`,
          nextStep: await this._formatStepPrompt(currentStep),
        };
      }

      this.collectedData[currentStep.field] = parsedValue;
    }

    const nextIdx = this._findNextPendingStepIndex(stepIdx + 1);
    if (nextIdx === -1) {
      return this.completeFlow();
    }

    this.currentStepIndex = nextIdx;
    const nextStep = steps[nextIdx];
    return {
      ok: true,
      status: 'collecting',
      flow: { slug: this.activeFlow.slug, name: this.activeFlow.name, category: this.activeFlow.category },
      collectedData: this.collectedData,
      nextStep: await this._formatStepPrompt(nextStep),
      totalSteps: steps.length,
      currentStepNumber: nextIdx + 1,
    };
  }

  async completeFlow() {
    const flow = this.activeFlow;
    const data = { ...this.collectedData };
    const action = flow?.completionAction || { type: 'rag_answer' };
    const actionType = action.type || 'rag_answer';

    let actionResult = {};
    let ragContext = [];

    if (actionType === 'fee_calculate') {
      actionResult = await collegeService.calculateProgramFees({
        programQuery: data.programInterest || data.program || '',
        includeHostel: Boolean(data.includeHostel),
        includeMess: Boolean(data.includeMess),
        includeTransport: Boolean(data.includeTransport),
        percentage: data.percentage != null ? Number(data.percentage) : null,
        annualIncome: data.annualIncome != null ? Number(data.annualIncome) : null,
        category: data.category || null,
      });
    } else if (actionType === 'scholarship_match') {
      const evalRes = await collegeService.evaluateScholarships({
        percentage: data.percentage != null ? Number(data.percentage) : null,
        annualIncome: data.annualIncome != null ? Number(data.annualIncome) : null,
        category: data.category || null,
        degreeLevel: data.degreeLevel || null,
      });
      actionResult = {
        matchedScholarships: evalRes.matched.map((m) => ({
          id: m.scholarship.id,
          slug: m.scholarship.slug,
          name: m.scholarship.name,
          providerType: m.scholarship.providerType,
          benefitAmount: m.scholarship.benefitAmount,
          feeWaiverPercent: m.scholarship.feeWaiverPercent,
          deadline: m.scholarship.deadline,
          requiredDocuments: m.scholarship.requiredDocuments,
          siteUrl: m.scholarship.siteUrl,
          reasons: m.reasons,
        })),
        notMatchedCount: evalRes.notMatched.length,
      };
    } else if (actionType === 'save_inquiry' || actionType === 'book_counseling') {
      const inquiry = await collegeService.createInquiry({
        studentName: data.studentName || null,
        phone: data.phone || null,
        email: data.email || null,
        programInterest: data.programInterest || null,
        flowSlug: flow.slug,
        collectedData: data,
        channel: this.channel,
        status: actionType === 'book_counseling' ? 'counseling_booked' : 'new',
      });
      let programDetails = null;
      if (data.programInterest) {
        const progs = await collegeService.listPrograms({ search: data.programInterest });
        if (progs.length > 0) programDetails = progs[0];
      }
      actionResult = { inquiryId: inquiry.id, saved: true, programDetails };
    }

    if (action.ragCategory || actionType === 'rag_answer') {
      const ragQuery = [flow.name, data.programInterest, data.degreeLevel, data.visitMode]
        .filter(Boolean)
        .join(' ');
      ragContext = await knowledgeService.searchKnowledge(ragQuery || flow.name, {
        category: action.ragCategory || null,
        topK: 3,
      });
    }

    const result = {
      ok: true,
      status: 'completed',
      flow: { slug: flow.slug, name: flow.name, category: flow.category },
      collectedData: data,
      actionType,
      messageTemplate: action.messageTemplate || null,
      actionResult,
      ragContext: ragContext.map((r) => ({ title: r.title, content: r.content })),
    };

    this.status = 'completed';
    this.activeFlow = null;
    this.currentStepIndex = 0;
    this.lastResult = result;
    return result;
  }
}

module.exports = {
  FlowEngineService,
  containsSensitiveData,
  parseBooleanValue,
  parseNumberValue,
};
