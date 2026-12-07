const test = require('node:test');
const assert = require('node:assert/strict');
const { FlowEngineService, containsSensitiveData, parseNumberValue, parseBooleanValue } = require('../src/services/FlowEngineService');
const { dbService } = require('../src/services/DatabaseService');
const { collegeService } = require('../src/services/CollegeService');

test('FlowEngine helpers parse numbers, booleans, and reject sensitive PII', () => {
  assert.equal(parseNumberValue('3.5 lakh'), 350000);
  assert.equal(parseNumberValue('88%'), 88);
  assert.equal(parseBooleanValue('haan'), true);
  assert.equal(parseBooleanValue('No thanks'), false);
  assert.equal(containsSensitiveData('My Aadhaar is 1234 5678 9012'), true);
  assert.equal(containsSensitiveData('My marks are 88%'), false);
});

test('FlowEngineService executes custom flow steps, validates input, detects intent switch, and runs completion action', async () => {
  const originalFindMany = dbService.prisma.conversationFlow.findMany;
  const originalFindUnique = dbService.prisma.conversationFlow.findUnique;
  const originalCalc = collegeService.calculateProgramFees;

  const mockFlow = {
    id: 'flow-1',
    slug: 'fee-calculator',
    name: 'Interactive Fee Calculator Flow',
    category: 'fees',
    description: 'Calculates fees',
    triggerKeywords: ['fee', 'tuition'],
    isActive: true,
    steps: [
      { id: 'programInterest', field: 'programInterest', label: 'Program', prompt: 'Which program?', type: 'text', required: true, skipIfKnown: true },
      { id: 'includeHostel', field: 'includeHostel', label: 'Hostel', prompt: 'Need hostel?', type: 'boolean', options: ['Yes', 'No'], required: true, skipIfKnown: true },
      { id: 'percentage', field: 'percentage', label: 'Marks %', prompt: 'Your marks %?', type: 'number', required: false, skipIfKnown: true },
    ],
    completionAction: { type: 'fee_calculate', messageTemplate: 'Done' },
  };

  dbService.prisma.conversationFlow.findMany = async () => [mockFlow];
  dbService.prisma.conversationFlow.findUnique = async () => mockFlow;
  collegeService.calculateProgramFees = async (args) => ({
    found: true,
    program: { name: args.programQuery || 'B.Tech CSE' },
    breakdown: { firstYearTotal: 250000 },
  });

  try {
    const engine = new FlowEngineService({ channel: 'web_chat' });

    // Start flow with programInterest pre-populated -> should skip step 1 and ask includeHostel!
    const startRes = await engine.startFlow({
      flowSlugOrId: 'fee-calculator',
      knownData: { programInterest: 'B.Tech CSE' },
    });
    assert.equal(startRes.ok, true);
    assert.equal(startRes.status, 'collecting');
    assert.equal(startRes.nextStep.field, 'includeHostel');

    // Reject sensitive PII
    const piiRes = await engine.answerStep({ rawValue: 'OTP is 445566' });
    assert.equal(piiRes.ok, false);
    assert.equal(piiRes.validationError, 'SENSITIVE_DATA_DETECTED');

    // Valid boolean answer advances to percentage
    const step2Res = await engine.answerStep({ rawValue: 'yes' });
    assert.equal(step2Res.ok, true);
    assert.equal(step2Res.nextStep.field, 'percentage');

    // Invalid number returns validation error
    const badNum = await engine.answerStep({ rawValue: 'not-a-number' });
    assert.equal(badNum.ok, false);
    assert.equal(badNum.validationError, 'INVALID_VALUE');

    // Valid number completes flow and executes fee_calculate
    const doneRes = await engine.answerStep({ rawValue: '91%' });
    assert.equal(doneRes.ok, true);
    assert.equal(doneRes.status, 'completed');
    assert.equal(doneRes.actionType, 'fee_calculate');
    assert.equal(doneRes.actionResult.breakdown.firstYearTotal, 250000);

    // Intent switch test
    await engine.startFlow({ flowSlugOrId: 'fee-calculator' });
    await engine.answerStep({ rawValue: 'MBA' });
    const switchRes = await engine.answerStep({ rawValue: 'Tell me about the campus placement companies instead?' });
    assert.equal(switchRes.intentSwitch, true);
    assert.equal(engine.isActive(), false);
  } finally {
    dbService.prisma.conversationFlow.findMany = originalFindMany;
    dbService.prisma.conversationFlow.findUnique = originalFindUnique;
    collegeService.calculateProgramFees = originalCalc;
  }
});
