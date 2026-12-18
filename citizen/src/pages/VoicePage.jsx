// import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
// import { Link } from 'react-router-dom';

// import { useSession } from '../hooks/useSession';
// import { useLanguage } from '../i18n/LanguageProvider';
// import { fetchLanguages } from '../lib/api';

// import { VoiceStage } from '../components/voice/VoiceStage';
// import { Orb } from 'orb-ui';
// import { VoiceWaves } from '../components/voice/VoiceWaves';
// import { TranscriptCard } from '../components/voice/TranscriptCard';
// import { SyncBanner } from '../components/sync/SyncBanner';
// import { Button } from '../components/ui/Button';
// import { Pill } from '../components/ui/Pill';

// const COPY = {
//   en: {
//     offlineTitle: "You're offline",
//     offlineBody: 'Voice needs a live connection to turn your speech into text. Everything you have already read still works — and your typed messages will be sent later.',
//     noVoiceTitle: 'Voice not yet available in this language',
//     noVoiceBody: 'Our voice assistant does not have a voice for this language yet. You can still ask anything in the chat, and read any scheme guide offline.',
//     goToChat: 'Ask in Chat instead',
//     repeat: 'Repeat that',
//     switchToTyping: 'Switch to typing',
//     end: 'End',
//     title: 'Speak naturally',
//     subtitle: 'Tap the mic, then ask in your own words. Interrupt any time by speaking again.',
//     listening: 'Listening',
//   },
//   hi: {
//     offlineTitle: 'आप ऑफ़लाइन हैं',
//     offlineBody: 'आवाज़ को टेक्स्ट में बदलने के लिए लाइव कनेक्शन चाहिए। आपने जो पढ़ा है वह सब काम करता रहेगा — और आपके टाइप किए संदेश बाद में भेजे जाएंगे।',
//     noVoiceTitle: 'इस भाषा में आवाज़ अभी उपलब्ध नहीं',
//     noVoiceBody: 'हमारे वॉयस सहायक के पास इस भाषा की आवाज़ अभी नहीं है। आप फिर भी चैट में कुछ भी पूछ सकते हैं और कोई भी योजना गाइड ऑफ़लाइन पढ़ सकते हैं।',
//     goToChat: 'चैट में पूछें',
//     repeat: 'फिर से सुनाएं',
//     switchToTyping: 'टाइपिंग पर जाएं',
//     end: 'समाप्त',
//     title: 'स्वाभाविक रूप से बोलें',
//     subtitle: 'माइक दबाएं, फिर अपने शब्दों में पूछें। दोबारा बोलकर कभी भी बीच में रोकें।',
//     listening: 'सुन रहा हूँ',
//   },
//   mr: {
//     offlineTitle: 'तुम्ही ऑफलाइन आहात',
//     offlineBody: 'आवाज मजकूर करण्यासाठी थेट कनेक्शन हवे. तुम्ही वाचलेले सर्व चालू राहील — आणि टाइप केलेले संदेश नंतर पाठवले जातील.',
//     noVoiceTitle: 'या भाषेत आवाज अद्याप उपलब्ध नाही',
//     noVoiceBody: 'आमच्या वॉयस सहाय्यकाकडे या भाषेची आवाज अद्याप नाही. तरीही तुम्ही चॅटमध्ये काहीही विचारू शकता आणि कोणताही योजना मार्गदर्शन ऑफलाइन वाचू शकता.',
//     goToChat: 'चॅटमध्ये विचारा',
//     repeat: 'पुन्हा सांगा',
//     switchToTyping: 'टाइपिंगवर जा',
//     end: 'समाप्त',
//     title: 'नैसर्गिकपणे बोला',
//     subtitle: 'माइक दाबा, मग तुमच्या शब्दांत विचारा. पुन्हा बोलून कधीही थांबवू शकता.',
//     listening: 'ऐकत आहे',
//   },
//   ta: {
//     offlineTitle: 'நீங்கள் ஆஃப்லைனில் இருக்கிறீர்கள்',
//     offlineBody: 'குரலை உரையாக மாற்ற உயிர் இணைப்பு தேவை. நீங்கள் ஏற்கனவே படித்த அனைத்தும் தொடர்ந்து செயல்படும் — நீங்கள் தட்டச்சு செய்த செய்திகள் பின்னர் அனுப்பப்படும்.',
//     noVoiceTitle: 'இந்த மொழிக்கு குரல் இன்னும் இல்லை',
//     noVoiceBody: 'எங்கள் குரல் உதவியாளருக்கு இந்த மொழிக்கான குரல் இன்னும் கிடைக்கவில்லை. நீங்கள் சாட்டில் எதையும் கேட்கலாம், எந்தத் திட்ட வழிகாட்டலையும் ஆஃப்லைனில் படிக்கலாம்.',
//     goToChat: 'சாட்டில் கேளுங்கள்',
//     repeat: 'மீண்டும் கேளுங்கள்',
//     switchToTyping: 'தட்டச்சுக்குச் செல்லவும்',
//     end: 'முடி',
//     title: 'இயல்பாகப் பேசுங்கள்',
//     subtitle: 'மைக்ரை அழுத்தி, உங்கள் சொற்களில் கேளுங்கள். மீண்டும் பேசி எப்போது வேண்டும் நிறுத்தலாம்.',
//     listening: 'கேட்பது',
//   },
//   te: {
//     offlineTitle: 'మీరు ఆఫ్లైన్‌లో ఉన్నారు',
//     offlineBody: 'మీ మాటను పాఠ్యంగా మార్చడానికి లైవ్ కనెక్షన్ కావాలి. మీరు ఇప్పటికే చదివినదంతా కొనసాగుతుంది — మీరు టైప్ చేసిన సందేశాలు తర్వాత పంపబడుతాయి.',
//     noVoiceTitle: 'ఈ భాషలో వాయిస్ ఇంకా అందుబాటులో లేదు',
//     noVoiceBody: 'మా వాయిస్ సహాయకుడికి ఈ భాషకు వాయిస్ ఇంకా లేదు. మీరు ఇప్పటికీ చాట్‌లో ఏదైనా అడగవచ్చు, ఏ పథకం మార్గదర్శకాన్నైనా ఆఫ్‌లైన్‌లో చదవవచ్చు.',
//     goToChat: 'చాట్‌లో అడగండి',
//     repeat: 'మళ్లీ చెప్పండి',
//     switchToTyping: 'టైపింగ్‌కు వెళ్లండి',
//     end: 'ముగించు',
//     title: 'సహజంగా మాట్లాడండి',
//     subtitle: 'మైక్ నొక్కి, మీ మాటలో అడగండి. మళ్లీ మాట్లాడి ఎప్పుడైనా ఆపవచ్చు.',
//     listening: 'వింటోంది',
//   },
//   bn: {
//     offlineTitle: 'আপনি অফলাইনে আছেন',
//     offlineBody: 'ভয়েসকে টেক্সটে রূপান্তর করতে লাইভ সংযোগ প্রয়োজন। আপনি যা পড়েছেন সব চলতে থাকবে — আপনার টাইপ করা বার্তা পরে পাঠানো হবে।',
//     noVoiceTitle: 'এই ভাষায় ভয়েস এখনো নেই',
//     noVoiceBody: 'আমাদের ভয়েস সহায়কের এই ভাষার জন্য ভয়েস এখনো নেই। তবুও আপনি চ্যাটে যেকোনো প্রশ্ন করতে পারেন এবং যেকোনো প্রকল্প নির্দেশিকা অফলাইনে পড়তে পারেন।',
//     goToChat: 'চ্যাটে জিজ্ঞাসা করুন',
//     repeat: 'আবার বলুন',
//     switchToTyping: 'টাইপিংয়ে যান',
//     end: 'শেষ',
//     title: 'স্বাভাবিকভাবে বলুন',
//     subtitle: 'মাইকে চাপ দিন, তারপর নিজের ভাষায় জিজ্ঞাসা করুন। যেকোনো সময় আবার বলে থামাতে পারেন।',
//     listening: 'শুনছে',
//   },
// };

// export default function VoicePage() {
//   const { language } = useLanguage();
//   const {
//     status,
//     isOnline,
//     isSpeaking,
//     isListening,
//     silenceMs,
//     transcript,
//     outbox,
//     lastError,
//     connect,
//     toggleListening,
//     stopMicrophone,
//     changeLanguage,
//     replayLastReply,
//     hasReplayableAudio,
//   } = useSession();

//   const [capabilities, setCapabilities] = useState(null);
//   const copy = COPY[language.code] || COPY.en;

//   // Capabilities decide whether the mic is offered at all. Until the registry
//   // resolves, treat TTS as unavailable rather than promising voice that may not
//   // exist for this language.
//   useEffect(() => {
//     let alive = true;
//     fetchLanguages()
//       .then((data) => {
//         if (alive) setCapabilities(data.languages);
//       })
//       .catch(() => {
//         if (alive) setCapabilities([]);
//       });
//     return () => {
//       alive = false;
//     };
//   }, []);

//   const entry = useMemo(
//     () => capabilities?.find((l) => l.code === language.code) || null,
//     [capabilities, language.code],
//   );

//   const capabilitiesLoaded = capabilities !== null;
//   const voiceAvailable = capabilitiesLoaded ? !!entry?.tts : false;
//   const sttAvailable = capabilitiesLoaded ? !!entry?.stt : false;
//   const micUsable = isOnline && voiceAvailable && sttAvailable;

//   // The socket carries both directions (mic audio in, TTS audio out), so it
//   // must be open before the mic is meaningful. We now delay connection until
//   // the user interacts, so they don't get an automatic greeting.

//   // Switching language mid-call must not drop the session — the server keeps
//   // the transcript and just re-prompted.
//   const firstLang = useRef(language.code);
//   useEffect(() => {
//     if (firstLang.current === language.code) return;
//     firstLang.current = language.code;
//     changeLanguage(language.code);
//   }, [language.code, changeLanguage]);

//   // Leaving the page must release the mic, otherwise the browser keeps the
//   // recording indicator on with nobody listening.
//   useEffect(() => () => stopMicrophone(), [stopMicrophone]);

//   const statusLabel = useMemo(() => {
//     if (!isOnline) return 'idle';
//     if (!capabilitiesLoaded) return 'connecting';
//     if (status === 'connecting') return 'connecting';

//     if (status === 'ready') {
//       if (isSpeaking) return 'speaking';
//       if (isListening) return 'listening';
//       return 'thinking';
//     }

//     return 'idle';
//   }, [isOnline, capabilitiesLoaded, isSpeaking, isListening, status]);

//   const onToggle = useCallback(async () => {
//     if (!micUsable) return;

//     if (status === 'idle' || status === 'error') {
//       const greetings = {
//         'en': 'Namaste! I am Sahayak, your citizen assistant. Tell me which government scheme you need help with and I will guide you through it step by step.',
//         'hi': 'नमस्ते! मैं सहायक हूँ। मुझे बताएं कि आपको किस सरकारी योजना में मदद चाहिए और मैं आपको कदम-दर-कदम मार्गदर्शन करूँगा।',
//         'mr': 'नमस्कार! मी सहायक आहे. तुम्हाला कोणत्या सरकारी योजनेसाठी मदत हवी आहे ते सांगा आणि मी तुम्हाला टप्प्याटप्प्याने मार्गदर्शन करेन.',
//         'ta': 'வணக்கம்! நான் சகாயக். உங்களுக்கு எந்த அரசு திட்டத்தில் உதவி தேவை என்று சொல்லுங்கள், நான் உங்களுக்கு வழிகாட்டுகிறேன்.',
//         'te': 'నమస్కారం! నేను సహాయక్. మీకు ఏ ప్రభుత్వ పథకంలో సహాయం కావాలో చెప్పండి, నేను మీకు మార్గనిర్దేశం చేస్తాను.',
//         'bn': 'নমস্কার! আমি সহায়ক। আপনার কোন সরকারি প্রকল্পে সাহায্য প্রয়োজন তা বলুন, আমি আপনাকে গাইড করব।'
//       };
//       const baseCode = language.code.split('-')[0];
//       const greeting = greetings[baseCode] || greetings.en;

//       const ok = await connect({
//         language: language.code,
//         mode: 'voice',
//         config: { firstMessage: greeting }
//       });
//       if (!ok) return;
//     }

//     await toggleListening();
//   }, [micUsable, toggleListening, status, connect, language.code]);

//   if (status === 'idle') {
//     return (
//       <div className="flex flex-col items-center justify-center h-[calc(100vh-var(--nav-h))] bg-paper px-4">
//         <div className="w-20 h-20 rounded-full bg-forest text-white flex items-center justify-center mb-6 shadow-md shadow-forest/20">
//           <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//             <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" strokeLinecap="round" strokeLinejoin="round"/>
//             <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8" strokeLinecap="round" strokeLinejoin="round"/>
//           </svg>
//         </div>
//         <h1 className="font-display text-3xl text-ink mb-3">{copy.title}</h1>
//         <p className="text-ink-2 mb-10 text-center max-w-md leading-relaxed">
//           {copy.subtitle}
//         </p>
//         <Button
//           onClick={onToggle}
//           disabled={!micUsable}
//           className="px-8 py-4 text-[17px] font-medium rounded-pill shadow-lg shadow-forest/20 hover:-translate-y-0.5 transition-transform"
//         >
//           Start Conversation
//         </Button>
//         {(!micUsable && isOnline) && (
//           <p className="mt-4 text-xs text-mustard-2 text-center max-w-sm">
//             {capabilitiesLoaded && !voiceAvailable ? copy.noVoiceTitle : 'Loading voice capabilities...'}
//           </p>
//         )}
//       </div>
//     );
//   }

//   return (
//     <div className="flex flex-col h-[calc(100vh-var(--nav-h))]">
//       <SyncBanner isOnline={isOnline} syncStatus={outbox} languageCode={language.code} />

//       <div className="flex-1 overflow-y-auto">
//         <div className="max-w-2xl mx-auto px-4 py-10">
//           <header className="text-center mb-8">
//             <h1 className="font-display text-3xl text-ink mb-2">{copy.title}</h1>
//             <p className="text-sm text-ink-2 max-w-md mx-auto">{copy.subtitle}</p>
//           </header>

//           {!isOnline && (
//             <div className="rounded-md bg-mustard/10 border border-mustard/40 p-4 mb-6" role="alert">
//               <h2 className="font-medium text-mustard-2 mb-1">{copy.offlineTitle}</h2>
//               <p className="text-sm text-ink-2">{copy.offlineBody}</p>
//               <Link
//                 to="/chat"
//                 className="inline-block mt-3 text-sm text-forest hover:underline min-h-[36px]"
//               >
//                 {copy.goToChat}
//               </Link>
//             </div>
//           )}

//           {isOnline && capabilitiesLoaded && !voiceAvailable && (
//             <div className="rounded-md bg-paper-2 border border-line p-4 mb-6" role="alert">
//               <h2 className="font-medium text-ink mb-1">{copy.noVoiceTitle}</h2>
//               <p className="text-sm text-ink-2">{copy.noVoiceBody}</p>
//               <Link
//                 to="/chat"
//                 className="inline-block mt-3 text-sm text-forest hover:underline min-h-[36px]"
//               >
//                 {copy.goToChat}
//               </Link>
//             </div>
//           )}

//           <div className="rounded-md border border-line bg-white p-8">
//             <VoiceStage
//               status={statusLabel}
//               isOnline={isOnline}
//               voiceAvailable={micUsable}
//               languageLabel={language.nativeLabel || language.label}
//               languageCode={language.code}
//               error={lastError}
//             >
//               <div className="flex flex-col items-center gap-4">
//                 <div className="flex items-center gap-3">
//                   <Pill variant="neutral">
//                     {language.nativeLabel || language.label}
//                   </Pill>
//                   {isListening && <VoiceWaves active />}
//                 </div>

//                 <div className=" flex justify-center">
//                   <Orb
//                     state={statusLabel}
//                     disabled={!micUsable}
//                     interactive={false}
//                     theme="cloud"
//                     size={260}
//                   />
//                 </div>

//                 {isListening && silenceMs > 0 && (
//                   <div className="w-full max-w-[200px] mt-2 animate-in fade-in zoom-in duration-200">
//                     <div className="flex justify-between text-[11px] font-medium text-ink-2 mb-1.5 px-1">
//                       <span>Sending...</span>
//                       <span>{((2000 - silenceMs) / 1000).toFixed(1)}s</span>
//                     </div>
//                     <div className="h-1.5 w-full bg-paper-2 border border-line rounded-full overflow-hidden">
//                       <div
//                         className="h-full bg-forest transition-all duration-75 ease-linear"
//                         style={{ width: `${(silenceMs / 2000) * 100}%` }}
//                       />
//                     </div>
//                   </div>
//                 )}
//               </div>
//             </VoiceStage>

//             <div className="mt-8 pt-6 border-t border-line">
//               <TranscriptCard entries={transcript} languageCode={language.code} />
//             </div>

//             <div className="mt-6 flex flex-col sm:flex-row gap-2 justify-center">
//               <Link
//                 to="/chat"
//                 className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-pill border border-line-2 text-ink-2 hover:bg-paper-2 transition-colors"
//               >
//                 {copy.switchToTyping}
//               </Link>
//               <Button
//                 variant="secondary"
//                 onClick={replayLastReply}
//                 disabled={!hasReplayableAudio()}
//               >
//                 {copy.repeat}
//               </Button>
//               <Button
//                 variant="ghost"
//                 onClick={() => {
//                   stopMicrophone();
//                 }}
//                 disabled={!isListening}
//               >
//                 {copy.end}
//               </Button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, CircleHelp, FileText, Search } from "lucide-react";

import { useSession } from "../hooks/useSession";
import { useLanguage } from "../i18n/LanguageProvider";
import { fetchLanguages } from "../lib/api";

import { VoiceStage } from "../components/voice/VoiceStage";
import { Logo } from "../components/ui/Logo";
import { Orb } from "orb-ui";
import { VoiceWaves } from "../components/voice/VoiceWaves";
import { TranscriptCard } from "../components/voice/TranscriptCard";
import { SyncBanner } from "../components/sync/SyncBanner";
import { Button } from "../components/ui/Button";
import { Pill } from "../components/ui/Pill";

const COPY = {
  en: {
    offlineTitle: "You're offline",
    offlineBody:
      "Voice needs a live connection to turn your speech into text. Everything you have already read still works — and your typed messages will be sent later.",
    noVoiceTitle: "Voice not yet available in this language",
    noVoiceBody:
      "Our voice assistant does not have a voice for this language yet. You can still ask anything in the chat, and read any scheme guide offline.",
    goToChat: "Ask in Chat instead",
    repeat: "Repeat that",
    switchToTyping: "Switch to typing",
    startListening: "Start listening",
    stopListening: "Stop listening",
    title: "Speak with College AI Voice",
    subtitle:
      "Tap the mic and ask about Admissions, Fees, Scholarships, Courses, or Hostel in your own language.",
    listening: "Listening",
    startConversation: "Start Conversation",
    loadingVoice: "Loading voice capabilities…",
    statusConnecting: "Connecting",
    statusSpeaking: "Speaking",
    statusListening: "Listening",
    statusThinking: "Thinking",
    statusIdle: "Ready",
  },
  hi: {
    offlineTitle: "आप ऑफ़लाइन हैं",
    offlineBody:
      "आवाज़ को टेक्स्ट में बदलने के लिए लाइव कनेक्शन चाहिए। आपने जो पढ़ा है वह सब काम करता रहेगा — और आपके टाइप किए संदेश बाद में भेजे जाएंगे।",
    noVoiceTitle: "इस भाषा में आवाज़ अभी उपलब्ध नहीं",
    noVoiceBody:
      "हमारे वॉयस सहायक के पास इस भाषा की आवाज़ अभी नहीं है। आप फिर भी चैट में कुछ भी पूछ सकते हैं और कोई भी योजना गाइड ऑफ़लाइन पढ़ सकते हैं।",
    goToChat: "चैट में पूछें",
    repeat: "फिर से सुनाएं",
    switchToTyping: "टाइपिंग पर जाएं",
    startListening: "सुनना शुरू करें",
    stopListening: "सुनना रोकें",
    title: "स्वाभाविक रूप से बोलें",
    subtitle:
      "माइक दबाएं, फिर अपने शब्दों में पूछें। दोबारा बोलकर कभी भी बीच में रोकें।",
    listening: "सुन रहा हूँ",
    startConversation: "बातचीत शुरू करें",
    loadingVoice: "आवाज़ क्षमताएँ लोड हो रही हैं…",
    statusConnecting: "कनेक्ट हो रहा है",
    statusSpeaking: "बोल रहा है",
    statusListening: "सुन रहा है",
    statusThinking: "सोच रहा है",
    statusIdle: "तैयार",
  },
  mr: {
    offlineTitle: "तुम्ही ऑफलाइन आहात",
    offlineBody:
      "आवाज मजकूर करण्यासाठी थेट कनेक्शन हवे. तुम्ही वाचलेले सर्व चालू राहील — आणि टाइप केलेले संदेश नंतर पाठवले जातील.",
    noVoiceTitle: "या भाषेत आवाज अद्याप उपलब्ध नाही",
    noVoiceBody:
      "आमच्या वॉयस सहाय्यकाकडे या भाषेची आवाज अद्याप नाही. तरीही तुम्ही चॅटमध्ये काहीही विचारू शकता आणि कोणताही योजना मार्गदर्शन ऑफलाइन वाचू शकता.",
    goToChat: "चॅटमध्ये विचारा",
    repeat: "पुन्हा सांगा",
    switchToTyping: "टाइपिंगवर जा",
    startListening: "ऐकणे सुरू करा",
    stopListening: "ऐकणे थांबवा",
    title: "नैसर्गिकपणे बोला",
    subtitle:
      "माइक दाबा, मग तुमच्या शब्दांत विचारा. पुन्हा बोलून कधीही थांबवू शकता.",
    listening: "ऐकत आहे",
    startConversation: "संभाषण सुरू करा",
    loadingVoice: "व्हॉइस क्षमता लोड होत आहेत…",
    statusConnecting: "कनेक्ट होत आहे",
    statusSpeaking: "बोलत आहे",
    statusListening: "ऐकत आहे",
    statusThinking: "विचार करत आहे",
    statusIdle: "तयार",
  },
  ta: {
    offlineTitle: "நீங்கள் ஆஃப்லைனில் இருக்கிறீர்கள்",
    offlineBody:
      "குரலை உரையாக மாற்ற உயிர் இணைப்பு தேவை. நீங்கள் ஏற்கனவே படித்த அனைத்தும் தொடர்ந்து செயல்படும் — நீங்கள் தட்டச்சு செய்த செய்திகள் பின்னர் அனுப்பப்படும்.",
    noVoiceTitle: "இந்த மொழிக்கு குரல் இன்னும் இல்லை",
    noVoiceBody:
      "எங்கள் குரல் உதவியாளருக்கு இந்த மொழிக்கான குரல் இன்னும் கிடைக்கவில்லை. நீங்கள் சாட்டில் எதையும் கேட்கலாம், எந்தத் திட்ட வழிகாட்டலையும் ஆஃப்லைனில் படிக்கலாம்.",
    goToChat: "சாட்டில் கேளுங்கள்",
    repeat: "மீண்டும் கேளுங்கள்",
    switchToTyping: "தட்டச்சுக்குச் செல்லவும்",
    startListening: "கேட்கத் தொடங்கு",
    stopListening: "கேட்பதை நிறுத்து",
    title: "இயல்பாகப் பேசுங்கள்",
    subtitle:
      "மைக்ரை அழுத்தி, உங்கள் சொற்களில் கேளுங்கள். மீண்டும் பேசி எப்போது வேண்டும் நிறுத்தலாம்.",
    listening: "கேட்பது",
    startConversation: "உரையாடலைத் தொடங்கு",
    loadingVoice: "குரல் திறன்கள் ஏற்றப்படுகின்றன…",
    statusConnecting: "இணைக்கிறது",
    statusSpeaking: "பேசுகிறது",
    statusListening: "கேட்கிறது",
    statusThinking: "சிந்திக்கிறது",
    statusIdle: "தயார்",
  },
  te: {
    offlineTitle: "మీరు ఆఫ్‌లైన్‌లో ఉన్నారు",
    offlineBody:
      "మీ మాటను పాఠ్యంగా మార్చడానికి లైవ్ కనెక్షన్ కావాలి. మీరు ఇప్పటికే చదివినదంతా కొనసాగుతుంది — మీరు టైప్ చేసిన సందేశాలు తర్వాత పంపబడుతాయి.",
    noVoiceTitle: "ఈ భాషలో వాయిస్ ఇంకా అందుబాటులో లేదు",
    noVoiceBody:
      "మా వాయిస్ సహాయకుడికి ఈ భాషకు వాయిస్ ఇంకా లేదు. మీరు ఇప్పటికీ చాట్‌లో ఏదైనా అడగవచ్చు, ఏ పథకం మార్గదర్శకాన్నైనా ఆఫ్‌లైన్‌లో చదవవచ్చు.",
    goToChat: "చాట్‌లో అడగండి",
    repeat: "మళ్లీ చెప్పండి",
    switchToTyping: "టైపింగ్‌కు వెళ్లండి",
    startListening: "వినడం ప్రారంభించండి",
    stopListening: "వినడం ఆపండి",
    title: "సహజంగా మాట్లాడండి",
    subtitle: "మైక్ నొక్కి, మీ మాటలో అడగండి. మళ్లీ మాట్లాడి ఎప్పుడైనా ఆపవచ్చు.",
    listening: "వింటోంది",
    startConversation: "సంభాషణ ప్రారంభించండి",
    loadingVoice: "వాయిస్ సామర్థ్యాలు లోడ్ అవుతున్నాయి…",
    statusConnecting: "కనెక్ట్ అవుతోంది",
    statusSpeaking: "మాట్లాడుతోంది",
    statusListening: "వింటోంది",
    statusThinking: "ఆలోచిస్తోంది",
    statusIdle: "సిద్ధం",
  },
  bn: {
    offlineTitle: "আপনি অফলাইনে আছেন",
    offlineBody:
      "ভয়েসকে টেক্সটে রূপান্তর করতে লাইভ সংযোগ প্রয়োজন। আপনি যা পড়েছেন সব চলতে থাকবে — আপনার টাইপ করা বার্তা পরে পাঠানো হবে।",
    noVoiceTitle: "এই ভাষায় ভয়েস এখনো নেই",
    noVoiceBody:
      "আমাদের ভয়েস সহায়কের এই ভাষার জন্য ভয়েস এখনো নেই। তবুও আপনি চ্যাটে যেকোনো প্রশ্ন করতে পারেন এবং যেকোনো প্রকল্প নির্দেশিকা অফলাইনে পড়তে পারেন।",
    goToChat: "চ্যাটে জিজ্ঞাসা করুন",
    repeat: "আবার বলুন",
    switchToTyping: "টাইপিংয়ে যান",
    startListening: "শোনা শুরু করুন",
    stopListening: "শোনা বন্ধ করুন",
    title: "স্বাভাবিকভাবে বলুন",
    subtitle:
      "মাইকে চাপ দিন, তারপর নিজের ভাষায় জিজ্ঞাসা করুন। যেকোনো সময় আবার বলে থামাতে পারেন।",
    listening: "শুনছে",
    startConversation: "কথোপকথন শুরু করুন",
    loadingVoice: "ভয়েস সক্ষমতা লোড হচ্ছে…",
    statusConnecting: "সংযোগ হচ্ছে",
    statusSpeaking: "বলছে",
    statusListening: "শুনছে",
    statusThinking: "ভাবছে",
    statusIdle: "প্রস্তুত",
  },
};

/* ────────────────────────────────────────────────────────────────────────── */
/*  Live status pill shown above the orb                                     */
/* ────────────────────────────────────────────────────────────────────────── */
function StatusPill({ status, copy }) {
  const map = {
    listening: {
      label: copy.statusListening,
      dot: "bg-forest",
      text: "text-forest",
      bg: "bg-forest/10 border-forest/30",
    },
    speaking: {
      label: copy.statusSpeaking,
      dot: "bg-terra",
      text: "text-terra",
      bg: "bg-terra/10 border-terra/30",
    },
    thinking: {
      label: copy.statusThinking,
      dot: "bg-mustard-2",
      text: "text-mustard-2",
      bg: "bg-mustard/10 border-mustard/30",
    },
    connecting: {
      label: copy.statusConnecting,
      dot: "bg-ink-3 animate-pulse",
      text: "text-ink-2",
      bg: "bg-paper-2 border-line",
    },
    idle: {
      label: copy.statusIdle,
      dot: "bg-ink-3",
      text: "text-ink-2",
      bg: "bg-paper-2 border-line",
    },
  };
  const s = map[status] || map.idle;
  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${s.bg} ${s.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </div>
  );
}

export default function VoicePage() {
  const { language } = useLanguage();
  const {
    status,
    isOnline,
    isSpeaking,
    isListening,
    silenceMs,
    transcript,
    outbox,
    lastError,
    connect,
    toggleListening,
    stopMicrophone,
    changeLanguage,
    replayLastReply,
    hasReplayableAudio,
  } = useSession();

  const [capabilities, setCapabilities] = useState(null);
  const copy = COPY[language.code] || COPY.en;

  useEffect(() => {
    let alive = true;
    fetchLanguages()
      .then((data) => {
        if (alive) setCapabilities(data.languages);
      })
      .catch(() => {
        if (alive) setCapabilities([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  const entry = useMemo(
    () => capabilities?.find((l) => l.code === language.code) || null,
    [capabilities, language.code],
  );

  const capabilitiesLoaded = capabilities !== null;
  const voiceAvailable = capabilitiesLoaded ? !!entry?.tts : false;
  const sttAvailable = capabilitiesLoaded ? !!entry?.stt : false;
  const micUsable = isOnline && voiceAvailable && sttAvailable;

  const firstLang = useRef(language.code);
  useEffect(() => {
    if (firstLang.current === language.code) return;
    firstLang.current = language.code;
    changeLanguage(language.code);
  }, [language.code, changeLanguage]);

  useEffect(() => () => stopMicrophone(), [stopMicrophone]);

  const statusLabel = useMemo(() => {
    if (!isOnline) return "idle";
    if (!capabilitiesLoaded) return "connecting";
    if (status === "connecting") return "connecting";
    if (status === "ready") {
      if (isSpeaking) return "speaking";
      if (isListening) return "listening";
      return "thinking";
    }
    return "idle";
  }, [isOnline, capabilitiesLoaded, isSpeaking, isListening, status]);

  const onToggle = useCallback(async () => {
    if (!micUsable) return;
    if (status === "idle" || status === "error") {
      const ok = await connect({
        language: language.code,
        mode: "voice",
        config: {},
      });
      if (!ok) return;
    }
    await toggleListening();
  }, [micUsable, toggleListening, status, connect, language.code]);

  /* ── Idle / Welcome screen ────────────────────────────────────────────── */
  if (status === "idle") {
    const sampleQuestions = [
      "What is the B.Tech CSE annual fee with hostel?",
      "Am I eligible for a merit scholarship?",
      "When do 2026 admissions and counseling start?",
    ];

    return (
      <div className="relative flex min-h-[calc(100vh-var(--nav-h))] flex-col items-center justify-center overflow-hidden bg-paper px-4 py-10">
        {/* Ambient radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(640px 360px at 25% 20%, rgba(18,49,99,0.08), transparent 65%), radial-gradient(560px 320px at 80% 80%, rgba(13,148,136,0.09), transparent 65%)",
          }}
        />

        <div className="relative w-full max-w-2xl rounded-lg border border-line bg-white p-6 shadow-[0_24px_60px_-20px_rgba(18,49,99,0.16)] sm:p-10">
          <div className="flex flex-col items-center text-center">
            {/* Animated Soundwave Emblem */}
            <div className="relative mb-6 flex items-center justify-center">
              <span
                aria-hidden="true"
                className="absolute h-24 w-24 rounded-full bg-[#0D9488]/15 animate-ping"
                style={{ animationDuration: "2.8s" }}
              />
              <span
                aria-hidden="true"
                className="absolute h-20 w-20 rounded-full border border-[#123163]/20 bg-[#EEF4FF]"
              />
              <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-lg bg-gradient-to-br from-[#3B43C6] to-[#2E35A8] shadow-md">
                <Logo size={42} className="rounded-lg" />
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0D7A6F]/25 bg-[#ECFDF5] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0D7A6F]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0D7A6F] animate-pulse" />
              Multilingual AI Voice Desk · {language.label}
            </span>

            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {copy.title}
            </h1>
            <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-ink-2">
              {copy.subtitle}
            </p>
          </div>

          {/* 3-Step How it Works */}
          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { step: "01", title: "Tap Start", desc: "Allow mic access to connect live" },
              { step: "02", title: "Speak Naturally", desc: "Ask in English, Hindi, or 10+ languages" },
              { step: "03", title: "Interrupt Anytime", desc: "Speak again to steer Aria instantly" },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-lg border border-line bg-paper/80 p-3.5 text-left"
              >
                <span className="font-mono text-[10px] font-bold text-[#0D9488]">
                  STEP {item.step}
                </span>
                <div className="mt-0.5 text-xs font-bold text-ink">{item.title}</div>
                <div className="mt-0.5 text-[11px] text-ink-3">{item.desc}</div>
              </div>
            ))}
          </div>

          {/* Sample Voice Prompts */}
          <div className="mt-6 rounded-lg border border-line bg-[#F8FAFC] p-4">
            <div className="text-[10px] font-bold uppercase tracking-wider text-ink-3">
              Try saying things like
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {sampleQuestions.map((q) => (
                <span
                  key={q}
                  className="rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-ink-2"
                >
                  “{q}”
                </span>
              ))}
            </div>
          </div>

          {/* Primary Action */}
          <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onToggle}
              disabled={!micUsable}
              className="inline-flex w-full flex-1 items-center justify-center gap-2.5 rounded-lg bg-[#0D9488] px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-teal-900/15 transition hover:-translate-y-0.5 hover:bg-[#0F766E] disabled:opacity-50 disabled:hover:translate-y-0"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                aria-hidden="true"
              >
                <rect x="9" y="2" width="6" height="12" rx="3" />
                <path
                  d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{copy.startConversation}</span>
            </button>

            <Link
              to="/chat"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-line bg-white px-5 py-3.5 text-sm font-semibold text-ink-2 transition hover:border-[#123163] hover:text-[#123163]"
            >
              {copy.switchToTyping}
            </Link>
          </div>

          {!micUsable && isOnline && (
            <p className="mt-4 text-center text-xs font-medium text-amber-700">
              {capabilitiesLoaded && !voiceAvailable
                ? copy.noVoiceTitle
                : copy.loadingVoice}
            </p>
          )}

          {!isOnline && (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-center text-xs text-amber-900">
              <strong>{copy.offlineTitle}:</strong> {copy.offlineBody}
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ── Active conversation ──────────────────────────────────────────────── */
  const transcriptEntries = Array.isArray(transcript) ? transcript : [];
  const isHindi = language.code.startsWith("hi");

  const quickActions = [
    {
      icon: Search,
      flow: "admission-guide",
      title: isHindi ? "एडमिशन गाइड" : "Admissions Guide",
      caption: isHindi ? "पात्रता और तारीखें देखें" : "Eligibility & seat steps",
    },
    {
      icon: CheckCircle2,
      flow: "fee-calculator",
      title: isHindi ? "फीस कैलकुलेटर" : "Fee Calculator",
      caption: isHindi ? "ट्यूशन और हॉस्टल फीस" : "Tuition, hostel & waivers",
    },
    {
      icon: FileText,
      flow: "scholarship-finder",
      title: isHindi ? "स्कॉलरशिप जांच" : "Scholarships",
      caption: isHindi ? "मेधावी व सरकारी छूट" : "Check merit & EWS grants",
    },
    {
      icon: CircleHelp,
      flow: "campus-visit-booking",
      title: isHindi ? "कैंपस विजिट" : "Campus Visit",
      caption: isHindi ? "काउंसलर से कॉल बुक करें" : "Book advisor counseling",
    },
  ];

  return (
    <div className="flex h-[calc(100vh-var(--nav-h))] flex-col bg-paper">
      <SyncBanner
        isOnline={isOnline}
        syncStatus={outbox}
        languageCode={language.code}
      />

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto h-full max-w-[1600px] px-3 py-3 sm:px-4 xl:px-6">
          <div className="grid h-full gap-4 lg:grid-cols-[400px_minmax(0,1fr)]">
            <aside className="flex min-h-0 flex-col rounded-lg border border-line bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="font-display text-base font-bold text-ink">
                  {isHindi ? "बातचीत" : "Live Transcript"}
                </span>
                <span className="rounded-full border border-[#123163]/20 bg-[#EEF4FF] px-2.5 py-0.5 text-[11px] font-bold text-[#123163]">
                  {
                    transcriptEntries.filter(
                      (entry) => entry.type !== "tool_call",
                    ).length
                  }
                </span>
              </div>

              <div className="min-h-0 flex-1 notranslate">
                <TranscriptCard
                  entries={transcriptEntries}
                  languageCode={language.code}
                />
              </div>
            </aside>

            <main className="rounded-lg border border-line bg-white px-4 py-5 shadow-sm sm:px-6">
              <div className="flex h-full flex-col justify-between">
                <div className="flex flex-col items-center text-center">
                  <div className="mb-2 flex justify-center">
                    <StatusPill status={statusLabel} copy={copy} />
                  </div>

                  <h1 className="font-display text-[1.6rem] font-extrabold leading-tight text-ink sm:text-[1.95rem]">
                    {isHindi
                      ? "नमस्ते! मैं आर्या हूँ — कॉलेज एआई वॉयस"
                      : "Hello! I'm Aria, College AI Voice"}
                  </h1>
                  <p className="mt-1 max-w-xl text-xs leading-snug text-ink-2 sm:text-sm">
                    {isHindi
                      ? "एडमिशन, कोर्स, फीस, स्कॉलरशिप और हॉस्टल के बारे में अपनी भाषा में पूछें।"
                      : "Ask naturally about Admissions, Programs, Exact Fees, Scholarships, or Campus Visits."}
                  </p>

                  <div className="relative mt-2 flex w-full justify-center">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute h-[210px] w-[210px] rounded-full bg-forest/10 blur-3xl"
                    />
                    <div className="relative flex items-center justify-center">
                      <Orb
                        state={statusLabel}
                        disabled={!micUsable}
                        interactive={false}
                        theme="cloud"
                        size={240}
                      />
                    </div>
                  </div>

                  <div className="mt-2 flex flex-col items-center gap-2 sm:flex-row">
                    <Button
                      type="button"
                      variant={isListening ? "secondary" : "primary"}
                      onClick={onToggle}
                      disabled={!micUsable || status === "connecting"}
                      aria-pressed={isListening}
                      className="min-w-[180px] rounded-full px-4 py-2 text-sm font-semibold"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          aria-hidden="true"
                        >
                          <rect x="9" y="2" width="6" height="12" rx="3" />
                          <path
                            d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        {isListening ? copy.stopListening : copy.startListening}
                      </div>
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => stopMicrophone()}
                      disabled={!isListening && status !== "ready"}
                      className="min-w-[120px] bg-red-500 hover:bg-red-600  text-white rounded-full px-4 py-2 text-sm font-semibold"
                    >
                      End call
                    </Button>
                  </div>

                  {isListening && silenceMs > 0 && (
                    <div className="mt-2 w-full max-w-[220px] animate-in fade-in zoom-in duration-200">
                      <div className="mb-1.5 flex justify-between px-1 text-[11px] font-medium text-ink-2">
                        <span>Sending…</span>
                        <span>{((2000 - silenceMs) / 1000).toFixed(1)}s</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full border border-line bg-paper-2">
                        <div
                          className="h-full bg-forest transition-all duration-75 ease-linear"
                          style={{ width: `${(silenceMs / 2000) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {lastError && (
                    <p className="mt-2 max-w-sm text-center text-[11px] text-terra">
                      {lastError}
                    </p>
                  )}
                </div>

                <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                  {quickActions.map(({ icon: Icon, flow, title, caption }) => (
                    <Link
                      key={title}
                      to={`/chat?flow=${encodeURIComponent(flow)}`}
                      className="group rounded-md border border-line bg-paper p-2.5 text-center shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#0C357A] hover:bg-[#EBF1FA] hover:shadow-md"
                    >
                      <div className="mx-auto mb-1.5 grid h-8 w-8 place-items-center rounded-md bg-[#0C357A]/10 text-[#0C357A] group-hover:bg-[#0C357A] group-hover:text-white transition-colors">
                        <Icon size={15} strokeWidth={2.2} />
                      </div>
                      <div className="text-xs font-bold text-ink">
                        {title}
                      </div>
                      <div className="mt-0.5 text-[10px] leading-snug text-ink-3">
                        {caption}
                      </div>
                    </Link>
                  ))}
                </div>

                <div className="mt-2 flex flex-col justify-center gap-2 sm:flex-row">
                  <Link
                    to="/chat"
                    className="inline-flex min-h-[36px] items-center justify-center gap-2 rounded-full border border-line-2 px-4 py-2 text-sm text-ink-2 transition-colors hover:bg-paper-2"
                  >
                    {copy.switchToTyping}
                  </Link>
                  <Button
                    variant="secondary"
                    onClick={replayLastReply}
                    disabled={!hasReplayableAudio()}
                  >
                    {copy.repeat}
                  </Button>
                </div>
              </div>
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
