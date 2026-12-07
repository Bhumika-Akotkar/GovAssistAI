const test = require('node:test');
const assert = require('node:assert/strict');
const { buildCollegePrompt } = require('../src/modules/prompt/collegePromptBuilder');
const { resolveTelnyxCallConfig } = require('../src/socket/telnyxConnectionHandler');

test('buildCollegePrompt builds channel-specific instructions and injects dynamic custom flows', () => {
  const collegeConfig = {
    collegeName: 'Horizon Institute of Technology',
    shortName: 'HITM',
    academicYear: '2026-27',
    tollFreeNumber: '+18001234567',
    supportEmail: 'admissions@hitm.edu',
  };
  const activeFlows = [
    { slug: 'hostel-room', name: 'Hostel Room Inquiry', category: 'hostel', description: 'Book hostel room', triggerKeywords: ['hostel', 'room'] },
  ];

  const chatPrompt = buildCollegePrompt({ collegeConfig, activeFlows, channel: 'chat', language: 'en-IN' });
  assert.match(chatPrompt, /Horizon Institute of Technology/);
  assert.match(chatPrompt, /hostel-room/);
  assert.match(chatPrompt, /\[POLL:/);

  const waPrompt = buildCollegePrompt({ collegeConfig, activeFlows, channel: 'whatsapp', language: 'hi-IN' });
  assert.match(waPrompt, /DO NOT use \[POLL:/);
  assert.match(waPrompt, /Hindi/);

  const callPrompt = buildCollegePrompt({ collegeConfig, activeFlows, channel: 'telnyx', language: 'en-IN' });
  assert.match(callPrompt, /TOLL-FREE PHONE CALL/);
  assert.match(callPrompt, /transfer_call/);
});

test('resolveTelnyxCallConfig routes configured toll-free number to college AI agent without hardcoded number', async () => {
  const mockCollege = {
    getConfig: async () => ({ tollFreeNumber: '+18005559999' }),
  };
  const mockDb = {
    prisma: {
      phoneNumber: { findUnique: async () => null },
    },
  };

  const matchTollFree = await resolveTelnyxCallConfig('+18005559999', { db: mockDb, college: mockCollege });
  assert.equal(matchTollFree.matchedAs, 'college_toll_free');
  assert.equal(matchTollFree.config.channel, 'telnyx');

  const fallback = await resolveTelnyxCallConfig('+19998887777', { db: mockDb, college: mockCollege });
  assert.equal(fallback.matchedAs, 'college_default');
});
