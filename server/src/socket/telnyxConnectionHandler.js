const { ConversationManager } = require('../services/ConversationManager');
const { TelnyxChannelAdapter } = require('../channels/TelnyxChannelAdapter');
const { dbService } = require('../services/DatabaseService');
const { collegeService } = require('../services/CollegeService');
const { loadAgentRuntime } = require('../modules/agent/agentRuntime');

async function resolveTelnyxCallConfig(to = null, { db = dbService, college = collegeService } = {}) {
  let config = {
    language: process.env.DEFAULT_CALL_LANGUAGE || 'en-IN',
    channel: 'telnyx',
  };
  let providerConfig = { stt: { provider: process.env.CALL_STT_PROVIDER || 'deepgram' } };

  try {
    const collegeCfg = await college.getConfig();
    const configuredTollFree = collegeCfg?.tollFreeNumber || process.env.TOLL_FREE_NUMBER || '';
    const normalizeNum = (n) => String(n || '').replace(/[^\d+]/g, '');

    if (to && configuredTollFree && normalizeNum(to) === normalizeNum(configuredTollFree)) {
      console.log(`[TelnyxConnectionHandler] Matched College Toll-Free number ${to}`);
      return { config, providerConfig, matchedAs: 'college_toll_free' };
    }

    if (to) {
      const dbPhone = await db.prisma.phoneNumber.findUnique({
        where: { phoneNumber: to },
      });
      if (dbPhone && dbPhone.agentId) {
        const { agent, systemPrompt } = await loadAgentRuntime(dbPhone.agentId);
        config = {
          ...agent,
          systemPrompt,
          firstMessage: agent.initialMessage,
          voiceId: agent.voiceId,
          language: agent.language || 'en-IN',
          channel: 'telnyx',
        };
        providerConfig = agent.providers || providerConfig;
        return { config, providerConfig, matchedAs: 'mapped_agent' };
      }
    }
  } catch (err) {
    console.error('[TelnyxConnectionHandler] Error resolving call config, using College AI default:', err.message);
  }

  return { config, providerConfig, matchedAs: 'college_default' };
}

function setupTelnyxConnectionHandler(ws, req, to = null) {
  console.log('[TelnyxConnectionHandler] Initializing new session...');
  
  // We'll extract the streamSid from the 'start' event later
  const channelAdapter = new TelnyxChannelAdapter(ws);

  let conversationManager;

  ws.on('message', async (message) => {
    try {
      const msg = JSON.parse(message.toString());
      
      if (msg.event === 'start') {
        console.log(`[TelnyxConnectionHandler] Media stream started. Stream ID: ${msg.stream_id}, Dialed Number: ${to}`);
        console.log(`[TelnyxConnectionHandler] Start event details:`, JSON.stringify(msg.start, null, 2));
        channelAdapter.streamSid = msg.stream_id;
        channelAdapter.callControlId = msg.start.call_control_id;

        const { config, providerConfig, matchedAs } = await resolveTelnyxCallConfig(to);
        console.log(`[TelnyxConnectionHandler] Call routed as: ${matchedAs}`);

        conversationManager = new ConversationManager(channelAdapter, providerConfig);
        await conversationManager.startConversation(config, 'telnyx');
      } 
      else if (msg.event === 'media') {
        // Telnyx sends audio payload in base64
        if (msg.media && msg.media.payload) {
          const audioBuffer = Buffer.from(msg.media.payload, 'base64');
          if (conversationManager) {
            conversationManager.handleIncomingAudio(audioBuffer);
          }
        }
      } 
      else if (msg.event === 'stop') {
        console.log('[TelnyxConnectionHandler] Media stream stopped by Telnyx.');
        if (conversationManager) {
          conversationManager.endConversation();
        }
      }
    } catch (err) {
      console.error('[TelnyxConnectionHandler] Error processing message:', err.message);
    }
  });

  ws.on('close', () => {
    console.log('[TelnyxConnectionHandler] WebSocket closed.');
    if (conversationManager) {
      conversationManager.endConversation();
    }
  });

  ws.on('error', (err) => {
    console.error('[TelnyxConnectionHandler] WebSocket error:', err);
    if (conversationManager) {
      conversationManager.endConversation();
    }
  });
}

module.exports = { setupTelnyxConnectionHandler, resolveTelnyxCallConfig };
