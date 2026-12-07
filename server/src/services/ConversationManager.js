const EventEmitter = require("events");
const { STTService } = require("../integrations/stt/sttService");
const { LLMService } = require("../integrations/llm/llmService");
const { TTSProvider } = require("../integrations/tts/ttsProvider");
const {
  FishAudioTTSProvider,
} = require("../integrations/tts/fishAudioTtsProvider");
const { UsageTracker } = require("./UsageTracker");
const { CostCalculator } = require("./CostCalculator");
const { dbService } = require("./DatabaseService");
const { ttsCache } = require("../integrations/tts/ttsCache");
const { SarvamTTSProvider } = require("../integrations/tts/sarvamTtsProvider");
const { ToolRegistry } = require("../tools/ToolRegistry");
const { ToolExecutor } = require("../tools/ToolExecutor");
const {
  buildCollegePrompt,
  DEFAULT_ASSISTANT_NAME,
} = require("../modules/prompt/collegePromptBuilder");
const { buildToolSchema } = require("../tools/WebhookToolExecutor");
const { CallStateManager } = require("./CallStateManager");
const {
  createLLM,
  createTTS,
  createSTT,
} = require("../integrations/ProviderFactory");
const {
  getTTSConfig,
  getScriptForLanguage,
  getBaseLanguage,
  hasTTS,
} = require("../modules/i18n/languageRegistry");
const { FlowEngineService } = require("./FlowEngineService");
const { collegeService } = require("./CollegeService");
const { toSpeechText } = require("../utils/speechText");

const VOICE_GREETINGS = {
  en: "Hello! I'm Aria, your AI College Assistant. I can help you with admissions, fee calculations, scholarships, courses, hostel details, or booking a campus visit. What would you like help with today?",
  hi: "नमस्ते, मैं आर्या हूँ, आपकी एआई कॉलेज असिस्टेंट। मैं एडमिशन, फीस की जानकारी, स्कॉलरशिप, कोर्स और हॉस्टल से जुड़े सवालों में आपकी मदद कर सकती हूँ। आज आप किस बारे में जानना चाहते हैं?",
  mr: "नमस्कार, मी आर्या आहे, तुमची एआय कॉलेज असिस्टंट. प्रवेश प्रक्रिया, फी रचना, शिष्यवृत्ती आणि अभ्यासक्रमांबद्दल मी तुम्हाला मदत करू शकते. आज तुम्हाला कशाबद्दल माहिती हवी आहे?",
  ta: "வணக்கம், நான் ஆர்யா, உங்கள் AI கல்லூரி உதவியாளர். சேர்க்கை, கட்டண விவரங்கள், உதவித்தொகை மற்றும் பாடப்பிரிவுகள் குறித்து நான் உங்களுக்கு உதவ முடியும். இன்று உங்களுக்கு என்ன தகவல் வேண்டும்?",
  te: "నమస్కారం, నేను ఆర్య, మీ AI కాలేజీ అసిస్టెంట్. అడ్మిషన్లు, ఫీజు వివరాలు, స్కాలర్‌షిప్‌లు మరియు కోర్సుల గురించి నేను మీకు సహాయం చేయగలను. ఈరోజు మీకు ఏ సమాచారం కావాలి?",
  bn: "নমস্কার, আমি আর্যা, আপনার এআই কলেজ অ্যাসিস্ট্যান্ট। ভর্তি প্রক্রিয়া, ফি, স্কলারশিপ এবং কোর্স সম্পর্কে আমি আপনাকে সাহায্য করতে পারি। আজ কীভাবে সাহায্য করতে পারি?",
  gu: "નમસ્તે, હું આર્યા છું, તમારી AI કોલેજ આસિસ્ટન્ટ. એડમિશન, ફી, સ્કોલરશિપ અને કોર્સ અંગે હું તમને મદદ કરી શકું છું. આજે તમને કઈ માહિતી જોઈએ છે?",
  kn: "ನಮಸ್ಕಾರ, ನಾನು ಆರ್ಯ, ನಿಮ್ಮ AI ಕಾಲೇಜು ಸಹಾಯಕಿ. ಪ್ರವೇಶ, ಶುಲ್ಕ ವಿವರಗಳು, ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಕೋರ್ಸ್‌ಗಳ ಬಗ್ಗೆ ನಾನು ನಿಮಗೆ ಸಹಾಯ ಮಾಡಬಲ್ಲೆ. ಇಂದು ನಿಮಗೆ ಯಾವ ಮಾಹಿತಿ ಬೇಕು?",
  ml: "നമസ്കാരം, ഞാൻ ആര്യ, നിങ്ങളുടെ AI കോളേജ് അസിസ്റ്റന്റ്. അഡ്മിഷൻ, ഫീസ്, സ്കോളർഷിപ്പ്, കോഴ്സുകൾ എന്നിവയെക്കുറിച്ച് ഞാൻ സഹായിക്കാം. ഇന്ന് എന്തിനെക്കുറിച്ചാണ് അറിയേണ്ടത്?",
  pa: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ, ਮੈਂ ਆਰਿਆ ਹਾਂ, ਤੁਹਾਡੀ AI ਕਾਲਜ ਅਸਿਸਟੈਂਟ। ਦਾਖਲੇ, ਫੀਸਾਂ, ਸਕਾਲਰਸ਼ਿਪ ਅਤੇ ਕੋਰਸਾਂ ਬਾਰੇ ਮੈਂ ਤੁਹਾਡੀ ਮਦਦ ਕਰ ਸਕਦੀ ਹਾਂ। ਅੱਜ ਤੁਹਾਨੂੰ ਕਿਸ ਬਾਰੇ ਜਾਣਕਾਰੀ ਚਾਹੀਦੀ ਹੈ?",
  or: "ନମସ୍କାର, ମୁଁ ଆର୍ଯ୍ୟା, ଆପଣଙ୍କ AI କଲେଜ ଆସିଷ୍ଟାଣ୍ଟ। ଆଡମିଶନ, ଫି, ସ୍କଲାରସିପ୍ ଏବଂ କୋର୍ସ ବିଷୟରେ ମୁଁ ଆପଣଙ୍କୁ ସାହାଯ୍ୟ କରିପାରିବି। ଆଜି ଆପଣଙ୍କୁ କେଉଁ ସୂଚନା ଦରକାର?",
  as: "নমস্কাৰ, মই আৰ্যা, আপোনাৰ AI কলেজ সহায়ক। নামভৰ্তি, মাচুল, বৃত্তি আৰু পাঠ্যক্ৰমৰ বিষয়ে মই আপোনাক সহায় কৰিব পাৰোঁ। আজি আপোনাক কি সহায় লাগে?",
};

function getVoiceGreeting(language) {
  const baseLanguage = (language || "en").split("-")[0].toLowerCase();
  return VOICE_GREETINGS[baseLanguage] || VOICE_GREETINGS.en;
}

class ConversationManager extends EventEmitter {
  constructor(channelAdapter, providerConfig = null) {
    super();
    this.channel = channelAdapter;

    this.state = "CREATED";

    this.providerConfig = providerConfig;
    this.llm = createLLM(providerConfig?.llm);
    this.stt = createSTT(providerConfig?.stt);
    this.tts = createTTS(providerConfig?.tts);

    this.usageTracker = new UsageTracker();
    this.costCalculator = new CostCalculator();

    this.transcript = [];
    this.registry = new ToolRegistry();

    this.flowEngine = new FlowEngineService({ channel: "web_voice" });

    this.stateManager = null;

    this.toolExecutor = new ToolExecutor({
      registry: this.registry,
      tts: this.tts,
      llm: this.llm,
      transcript: this.transcript,
      sendToClient: this.sendToClient.bind(this),
      endConversation: this.endConversation.bind(this),
      usageTracker: this.usageTracker,
      getRecentTranscript: this.getRecentTranscript.bind(this),
      getStateManager: () => this.stateManager,
      changeLanguageFn: this.changeLanguage.bind(this),
      getChannelAdapter: () => this.channel,
    });

    this.userSpeechBuffer = "";
    this.silenceTimeout = null;
    this.TURN_TIMEOUT_MS = 500;

    this.language = "en-US";
    this.conversationId = null;
    this.deviceId = null;

    this.MAX_CONTEXT_MESSAGES = 40;

    this.setupListeners();
    this.setupChannelListeners();
  }

  setupTtsListeners() {
    this.tts.removeAllListeners();
    this.tts.on("audio", (audioBuffer) => {
      if (this.channel && typeof this.channel.sendAudio === "function") {
        this.channel.sendAudio(audioBuffer, this.tts.sampleRate || 16000);
      }
    });
    this.tts.on("tts_characters", (count) => {
      this.usageTracker.addTTSCharacters(count);
    });
  }

  setupChannelListeners() {
    this.channel.on("disconnected", () => {
      console.log("[ConversationManager] Channel disconnected.");
      this.endConversation();
    });

    this.channel.on("error", (err) => {
      console.error("[ConversationManager] Channel error:", err);
      this.state = "ERROR";
      this.endConversation();
    });
  }

  setupListeners() {
    this.stt.on("transcript", (text, isFinal) => {
      if (isFinal) {
        if (text.trim()) {
          this.userSpeechBuffer +=
            (this.userSpeechBuffer ? " " : "") + text.trim();

          this.sendToClient({
            event: "transcript",
            data: {
              text: this.userSpeechBuffer,
              isFinal: false,
              speaker: "user",
            },
          });

          if (this.silenceTimeout) {
            clearTimeout(this.silenceTimeout);
          }

          this.silenceTimeout = setTimeout(() => {
            if (this.userSpeechBuffer.trim()) {
              const finalText = this.userSpeechBuffer.trim();
              this.sendToClient({
                event: "transcript",
                data: { text: finalText, isFinal: true, speaker: "user" },
              });

              this.handleUserUtterance(finalText);
              this.userSpeechBuffer = "";
            }
          }, this.TURN_TIMEOUT_MS);
        } else if (!this.userSpeechBuffer.trim()) {
          // Unblock the frontend if it's waiting for an LLM response but there was no speech
          this.sendToClient({ event: "clear_processing" });
        }
      } else if (!isFinal && text.trim()) {
        const currentInterim =
          this.userSpeechBuffer +
          (this.userSpeechBuffer ? " " : "") +
          text.trim();
        this.sendToClient({
          event: "transcript",
          data: { text: currentInterim, isFinal: false, speaker: "user" },
        });
      }
    });

    this.stt.on("speech_start", () => {
      if (this.silenceTimeout) {
        clearTimeout(this.silenceTimeout);
      }

      console.log(
        "[ConversationManager] User started speaking. Interrupting agent.",
      );
      this.tts.interrupt();

      if (this.llm.abort) {
        this.llm.abort();
      }

      if (this.toolExecutor.abortCurrentExecution) {
        this.toolExecutor.abortCurrentExecution();
      }

      if (this.channel && typeof this.channel.clearAudio === "function") {
        this.channel.clearAudio();
      }

      this.sendToClient({ event: "clear_audio" });
    });

    this.stt.on("error", (err) => {
      console.error("[ConversationManager] STT Error:", err.message || err);
      this.sendToClient({ event: "clear_processing" });
    });

    // Wait for the completed response so TTS and the transcript can use the
    // exact same normalized text. Streaming raw tokens could speak markdown
    // or formatting characters that the final transcript later hides.
    this.llm.on("llm_token", () => {});

    this.llm.on("llm_reply_complete", async (fullReply) => {
      const spokenText = toSpeechText(fullReply);
      if (!spokenText) return;

      this.transcript.push({ role: "assistant", content: spokenText });
      this.sendToClient({
        event: "transcript",
        data: { text: spokenText, isFinal: true, speaker: "agent" },
      });
      this.tts.feedText(spokenText);
      this.tts.flush();

      if (this.conversationId) {
        this.persistMessage("assistant", spokenText, this.language).catch((e) =>
          console.error(
            "[ConversationManager] Failed to persist assistant message:",
            e,
          ),
        );
      }
    });

    this.llm.on("token_usage", (usageObj) => {
      this.usageTracker.addLLMTokens(
        usageObj.prompt_tokens,
        usageObj.completion_tokens,
      );
    });

    this.llm.on("llm_error", (err) => {
      console.error("[ConversationManager] LLM Error:", err);
    });

    this.llm.on("tool_calls", async (toolCallEntries, fullReply) => {
      for (let i = 0; i < toolCallEntries.length; i++) {
        const tc = toolCallEntries[i];
        if (tc.name) {
          let args = {};
          try {
            args = tc.argsStr.trim() ? JSON.parse(tc.argsStr) : {};
          } catch (e) {}

          const isLast = i === toolCallEntries.length - 1;
          const preamble = i === 0 ? toSpeechText(fullReply) : "";

          await this.toolExecutor.handle(
            tc.name,
            args,
            preamble,
            tc.id,
            isLast,
          );
        }
      }
    });

    this.setupTtsListeners();
  }

  async startConversation(config, provider = "browser") {
    this.sendToClient({ event: "start", config });
    console.log(
      "[ConversationManager] Starting conversation with config:",
      config,
    );
    this.isCallActive = true;
    this.toolExecutor.agentId = config.agentId;

    const language = config.language || "en-US";
    this.language = language;
    this.provider = provider;
    this.conversationId = config.conversationId || null;
    this.deviceId = config.deviceId || null;
    const channel =
      provider === "whatsapp" ? "whatsapp" : config.channel || "voice";

    if (this.conversationId) {
      await this.rehydrateConversation(this.conversationId);
    }

    const baseLang = language.split("-")[0].toLowerCase();

    const ttsConfig = getTTSConfig(language);
    if (
      ttsConfig &&
      (!this.providerConfig?.tts?.provider ||
        this.providerConfig?.tts?.provider === "auto")
    ) {
      console.log(
        `[ConversationManager] ${baseLang} selected, routing to ${ttsConfig.provider} TTS`,
      );
      if (ttsConfig.provider === "sarvam") {
        const {
          SarvamTTSProvider,
        } = require("../integrations/tts/sarvamTtsProvider");
        this.tts = new SarvamTTSProvider();
        this.setupTtsListeners();
        if (typeof this.tts.setLanguage === "function") {
          this.tts.setLanguage(language);
        }
        if (ttsConfig.voiceId && typeof this.tts.setVoiceId === "function") {
          this.tts.setVoiceId(ttsConfig.voiceId);
        }
        this.toolExecutor.tts = this.tts;
      }
    } else if (
      !this.providerConfig?.tts?.provider &&
      LANGUAGE_TTS_PROVIDERS[baseLang]
    ) {
      console.log(
        `[ConversationManager] ${baseLang} selected, overriding TTS provider (legacy)`,
      );
      this.tts = LANGUAGE_TTS_PROVIDERS[baseLang]();
      this.setupTtsListeners();
      if (typeof this.tts.setLanguage === "function") {
        this.tts.setLanguage(language);
      }
      this.toolExecutor.tts = this.tts;
    }

    if (config.voiceId && config.voiceId !== "default") {
      if (typeof this.tts.setVoiceId === "function") {
        this.tts.setVoiceId(config.voiceId);
      }
    }

    this.stateManager = new CallStateManager({
      timezone: config.timezone,
      language: this.language,
      businessName: config.businessName,
      dataFields: channel === "voice" ? [] : config.dataToCollect || [],
    });

    if (config.customTools && Array.isArray(config.customTools)) {
      for (const tool of config.customTools) {
        if (!tool.name) continue;
        const schema = buildToolSchema(tool);

        if (tool.type === "webhook" && tool.webhookUrl) {
          this.registry.registerWebhook(tool.name, schema, tool);
        } else {
          this.registry.registerCustom(tool.name, schema);
        }
      }
    }

    const flowChannel =
      provider === "telnyx"
        ? "toll_free_call"
        : provider === "whatsapp"
          ? "whatsapp"
          : "web_voice";
    this.flowEngine.channel = flowChannel;

    let collegeConfig = {};
    let activeFlows = [];
    try {
      collegeConfig = await collegeService.getConfig();
      activeFlows = await this.flowEngine.listActiveFlows();
    } catch (e) {
      console.warn("[ConversationManager] Could not load college config/flows from DB:", e.message);
    }

    const fullPrompt = buildCollegePrompt({
      collegeConfig,
      activeFlows,
      channel: provider === "telnyx" ? "telnyx" : channel,
      language: this.language,
      timezone: config.timezone || "Asia/Kolkata",
      assistantName: config.assistantName || DEFAULT_ASSISTANT_NAME,
    });

    if (
      channel !== "voice" &&
      config.dataToCollect &&
      config.dataToCollect.length > 0
    ) {
      this.registry.injectDataCollectionTool(config.dataToCollect);
    }

    // Inject CRM/sales tools (including transfer_call) and College RAG + Flow tools
    this.registry.injectInternalCrmTools();
    this.registry.injectCollegeTools({
      getFlowEngine: () => this.flowEngine,
      channel: flowChannel,
    });
    this.registry.injectLanguageTool();

    this.llm.initialize(fullPrompt);
    this.stt
      .connect(provider, language)
      .catch((e) =>
        console.error("[ConversationManager] STT connect error:", e),
      );

    if (!this.conversationId && !config.skipGreeting) {
      const assistantName = config.assistantName || DEFAULT_ASSISTANT_NAME;
      const collegeName = collegeConfig.collegeName || "Horizon Institute";
      const greeting =
        provider === "telnyx"
          ? (config.firstMessage || `Hello! Welcome to ${collegeName} admissions and student helpline. I'm ${assistantName}, your AI assistant. I can help you with admissions, fee structures, scholarships, courses, or campus visits. How may I assist you today?`)
          : channel === "voice"
            ? getVoiceGreeting(language)
            : config.firstMessage ||
              `Hi, welcome to ${collegeName}! This is ${assistantName}. How can I help you today?`;
      this.transcript.push({ role: "assistant", content: greeting });
      this.sendToClient({
        event: "transcript",
        data: { text: greeting, isFinal: true, speaker: "agent" },
      });

      const providerName = (
        this.providerConfig?.tts?.provider ||
        process.env.TTS_PROVIDER ||
        "elevenlabs"
      )
        .trim()
        .toLowerCase();
      const voiceId = config.voiceId || this.tts.voiceId || "default";
      const cacheKey = ttsCache.generateKey(providerName, voiceId, greeting);
      const cachedAudio = ttsCache.get(cacheKey);

      if (cachedAudio) {
        console.log(
          `[ConversationManager] Cache hit for greeting! Playing instantly.`,
        );
        if (this.channel && typeof this.channel.sendAudio === "function") {
          let offset = 0;
          const chunkSize = 8192;
          const sendChunks = () => {
            if (offset < cachedAudio.length && this.isCallActive) {
              const end = Math.min(offset + chunkSize, cachedAudio.length);
              this.channel.sendAudio(
                cachedAudio.subarray(offset, end),
                this.tts.sampleRate || 16000,
              );
              offset += chunkSize;
              setTimeout(sendChunks, 5);
            }
          };
          sendChunks();
        }
      } else {
        console.log(
          `[ConversationManager] Cache miss for greeting. Generating and caching...`,
        );
        let audioChunks = [];
        let interrupted = false;

        const onAudio = (chunk) => {
          audioChunks.push(chunk);
        };

        const onInterrupted = () => {
          interrupted = true;
        };

        const onComplete = () => {
          this.tts.removeListener("audio", onAudio);
          this.tts.removeListener("utterance_interrupted", onInterrupted);
          this.tts.removeListener("utterance_complete", onComplete);

          if (audioChunks.length > 0 && !interrupted) {
            ttsCache.set(cacheKey, Buffer.concat(audioChunks));
            console.log(`[ConversationManager] Saved greeting to cache.`);
          } else {
            console.log(
              `[ConversationManager] Greeting was interrupted, bypassing cache save.`,
            );
          }
        };

        this.tts.on("audio", onAudio);
        this.tts.once("utterance_interrupted", onInterrupted);
        this.tts.once("utterance_complete", onComplete);

        this.tts.feedText(greeting);
        this.tts.flush();
      }
    }
  }

  async rehydrateConversation(conversationId) {
    try {
      console.log(
        `[ConversationManager] Rehydrating conversation: ${conversationId}`,
      );
      const conversation =
        await dbService.getCitizenConversation(conversationId);

      if (!conversation) {
        console.log(
          `[ConversationManager] No existing conversation found, starting fresh`,
        );
        return;
      }

      this.language = conversation.language;
      this.deviceId = conversation.deviceId;

      const messages = conversation.messages || [];
      for (const msg of messages) {
        this.transcript.push({
          role: msg.role,
          content: msg.content,
          tool_calls: msg.toolCalls,
          tool_call_id: msg.toolCalls?.[0]?.id,
          name: msg.toolCalls?.[0]?.name,
        });
      }

      if (this.stateManager) {
        const lastUserMsg = [...messages]
          .reverse()
          .find((m) => m.role === "user");
        const lastAssistantMsg = [...messages]
          .reverse()
          .find((m) => m.role === "assistant");

        if (lastUserMsg && !lastAssistantMsg) {
          this.stateManager.startCollecting();
        }
      }

      if (conversation.state && conversation.state.flowEngine) {
        try {
          await this.flowEngine.restoreState(conversation.state.flowEngine);
          console.log(
            `[ConversationManager] Rehydrated flowEngine state`,
          );
        } catch (e) {
          console.error(
            "[ConversationManager] Failed to rehydrate flowEngine:",
            e,
          );
        }
      }

      console.log(
        `[ConversationManager] Rehydrated ${messages.length} messages (clamped to ${this.MAX_CONTEXT_MESSAGES})`,
      );
    } catch (err) {
      console.error(
        "[ConversationManager] Rehydration failed, starting fresh:",
        err,
      );
    }
  }

  async persistMessage(
    role,
    content,
    language,
    clientItemId = null,
    toolCalls = null,
  ) {
    if (!this.conversationId || !this.deviceId) return;

    try {
      if (!clientItemId) {
        clientItemId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      }

      await dbService.saveCitizenMessage({
        conversationId: this.conversationId,
        role,
        content,
        language,
        clientItemId,
        toolCalls,
      });
    } catch (err) {
      console.error(
        "[ConversationManager] Persist message failed (non-fatal):",
        err.message,
      );
    }
  }

  getAllTools() {
    return this.registry.getAllSchemas();
  }

  changeLanguage(newLanguage) {
    console.log(`[ConversationManager] Changing language to ${newLanguage}`);
    const oldLanguage = this.language;
    this.language = newLanguage;
    const baseLang = newLanguage.split("-")[0].toLowerCase();

    if (this.stt) {
      this.stt.disconnect();
      this.stt.connect(this.provider || "browser", newLanguage).catch(e => console.error('[ConversationManager] STT reconnect error:', e));
    }

    const ttsConfig = getTTSConfig(newLanguage);
    if (ttsConfig) {
      this.tts.interrupt();
      if (ttsConfig.provider === "sarvam") {
        const {
          SarvamTTSProvider,
        } = require("../integrations/tts/sarvamTtsProvider");
        this.tts = new SarvamTTSProvider();
        this.setupTtsListeners();
        if (typeof this.tts.setLanguage === "function") {
          this.tts.setLanguage(newLanguage);
        }
        if (ttsConfig.voiceId && typeof this.tts.setVoiceId === "function") {
          this.tts.setVoiceId(ttsConfig.voiceId);
        }
        this.toolExecutor.tts = this.tts;
      }
    } else if (LANGUAGE_TTS_PROVIDERS[baseLang]) {
      this.tts.interrupt();
      this.tts = LANGUAGE_TTS_PROVIDERS[baseLang]();
      this.setupTtsListeners();
      if (typeof this.tts.setLanguage === "function") {
        this.tts.setLanguage(newLanguage);
      }
      this.toolExecutor.tts = this.tts;
    }

    this.transcript.push({
      role: "system",
      content: `[SYSTEM NOTIFICATION] The user has explicitly changed the conversation language to BCP-47 code: ${newLanguage}. From now on, you MUST respond entirely in this language.`,
    });
  }

  getRecentTranscript() {
    if (this.transcript.length <= this.MAX_CONTEXT_MESSAGES)
      return this.transcript;

    let startIndex = this.transcript.length - this.MAX_CONTEXT_MESSAGES;

    while (startIndex > 0 && this.transcript[startIndex].role === "tool") {
      startIndex--;
    }

    return this.transcript.slice(startIndex);
  }

  handleIncomingAudio(audioBuffer) {
    if (this.isCallActive) {
      this.stt.processAudio(audioBuffer);
    }
  }

  handleUserUtterance(text) {
    if (!this.isCallActive) return;

    if (this.stateManager && this.stateManager.phase === "GREETING") {
      this.stateManager.startCollecting();
    }

    if (this.transcript.length > 0) {
      const lastMsg = this.transcript[this.transcript.length - 1];
      if (lastMsg.role === "user") {
        lastMsg.content += " " + text;
        this.llm.generateResponse(
          this.getRecentTranscript(),
          this.getAllTools(),
          "auto",
          this.stateManager ? this.stateManager.getContextInjection() : null,
        );
        return;
      }
    }
    this.transcript.push({ role: "user", content: text });

    this.persistMessage("user", text, this.language).catch((e) =>
      console.error("[ConversationManager] Failed to persist user message:", e),
    );

    this.llm.generateResponse(
      this.getRecentTranscript(),
      this.getAllTools(),
      "auto",
      this.stateManager ? this.stateManager.getContextInjection() : null,
    );
  }

  async handleSpeechStop() {
    if (!this.isCallActive) return;
    if (this.stt && typeof this.stt.disconnect === "function") {
      console.log(
        "[ConversationManager] Frontend signaled speech stop, flushing STT...",
      );
      try {
        await this.stt.disconnect(); // Wait for transcription to finish before resetting chunks
      } catch (e) {
        console.error("[ConversationManager] STT disconnect error:", e);
      }
      if (this.isCallActive) {
        this.stt
          .connect("browser", this.language)
          .catch((e) =>
            console.error("[ConversationManager] STT re-connect error:", e),
          );
      }
    }
  }

  handleFrontendToolResult(toolName, result, toolCallId) {
    console.log(
      `[ConversationManager] Received frontend result for ${toolName}:`,
      result,
    );

    let targetId = toolCallId;
    if (!targetId && this.transcript.length > 0) {
      const lastMsg = this.transcript[this.transcript.length - 1];
      if (lastMsg.tool_calls && lastMsg.tool_calls[0]) {
        targetId = lastMsg.tool_calls[0].id;
      }
    }

    this.transcript.push({
      role: "tool",
      tool_call_id:
        targetId || "call_" + Math.random().toString(36).substring(7),
      name: toolName,
      content: JSON.stringify(result),
    });

    this.sendToClient({
      event: "tool_call_completed",
      toolName,
      toolCallId: targetId || toolCallId,
      result,
      timestamp: Date.now(),
    });

    if (this.stateManager) {
      this.stateManager.onToolResult(toolName, result);
    }

    this.llm.generateResponse(
      this.getRecentTranscript(),
      this.getAllTools(),
      "auto",
      this.stateManager ? this.stateManager.getContextInjection() : null,
    );
  }

  endConversation() {
    if (
      !this.isCallActive &&
      this.state !== "CONNECTING" &&
      this.state !== "CONNECTED"
    )
      return;

    console.log("[ConversationManager] Ending conversation.");
    this.state = "ENDING";
    this.isCallActive = false;

    if (this.silenceTimeout) {
      clearTimeout(this.silenceTimeout);
      this.silenceTimeout = null;
    }

    this.stt.disconnect();
    this.tts.interrupt();

    this.usageTracker.addSTTDuration(
      this.usageTracker.finalize().callDurationSeconds,
    );
    const usage = this.usageTracker.usage;
    const cost = this.costCalculator.calculateCost(usage, this.providerConfig);

    console.log("[ConversationManager] Final Usage:", usage);
    console.log("[ConversationManager] Estimated Cost:", cost);

    this.sendToClient({
      type: "usage.updated",
      usage: usage,
      cost: cost,
    });

    if (this.conversationId) {
      const flowState = this.flowEngine ? this.flowEngine.serializeState() : null;
      dbService
        .saveCitizenConversation({
          id: this.conversationId,
          deviceId: this.deviceId,
          language: this.language,
          channel: "text",
          agentId: this.toolExecutor.agentId,
          state: flowState
            ? { flowEngine: flowState }
            : undefined,
        })
        .catch((e) =>
          console.error(
            "[ConversationManager] Failed to save conversation:",
            e,
          ),
        );
    }

    dbService.saveSession({
      endedAt: new Date(),
      provider: this.channel.getSessionMetadata
        ? this.channel.getSessionMetadata().provider
        : "browser_websocket",
      sttCost: cost.sttCost,
      llmCost: cost.llmCost,
      ttsCost: cost.ttsCost,
      totalCost: cost.totalCost,
      sttDurationSeconds: usage.sttDurationSeconds,
      llmPromptTokens: usage.llmPromptTokens,
      llmCompletionTokens: usage.llmCompletionTokens,
      ttsCharacters: usage.ttsCharacters,
      toolCalls: usage.toolCalls,
      transcript: this.transcript,
    });
  }

  sendToClient(msg) {
    if (this.channel) {
      this.channel.sendControlMessage(msg);
    }
  }
}

const LANGUAGE_TTS_PROVIDERS = {
  hi: () => new SarvamTTSProvider(),
  ta: () => new SarvamTTSProvider(),
  te: () => new SarvamTTSProvider(),
  bn: () => new SarvamTTSProvider(),
  mr: () => new SarvamTTSProvider(),
};

module.exports = { ConversationManager };
