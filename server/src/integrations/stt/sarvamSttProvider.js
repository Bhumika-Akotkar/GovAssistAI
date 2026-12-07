const { EventEmitter } = require('events');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const axios = require('axios');
const { SarvamAIClient } = require('sarvamai');
const { STTProvider } = require('../ProviderInterfaces');

function detectAudioContainer(buffer) {
  if (!buffer || buffer.length < 12) return { ext: null, mime: null };
  // RIFF....WAVE
  if (buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WAVE') {
    return { ext: '.wav', mime: 'audio/wav' };
  }
  // EBML / WebM / Matroska: 1A 45 DF A3
  if (buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3) {
    return { ext: '.webm', mime: 'audio/webm' };
  }
  // OggS
  if (buffer.subarray(0, 4).toString('ascii') === 'OggS') {
    return { ext: '.ogg', mime: 'audio/ogg' };
  }
  // MP4 / M4A ftyp
  if (buffer.subarray(4, 8).toString('ascii') === 'ftyp') {
    return { ext: '.mp4', mime: 'audio/mp4' };
  }
  return { ext: null, mime: null };
}

class SarvamSTTProvider extends STTProvider {
  constructor() {
    super();
    this.client = new SarvamAIClient({ apiSubscriptionKey: process.env.SARVAM_API_KEY || '' });
    this.chunks = [];
    this.isConnected = false;
  }

  async connect(provider = 'browser', language = 'hi-IN') {
    console.log(`[SarvamSTTProvider] Ready to record for language: ${language}...`);
    this.language = language;
    this.isConnected = true;
    this.chunks = [];
  }

  processAudio(audioBuffer) {
    if (this.isConnected && audioBuffer && audioBuffer.length > 0) {
      this.chunks.push(audioBuffer);
    }
  }

  async _transcribeWithDeepgramFallback(buffer, mime, langCode) {
    const dgKey = process.env.DEEPGRAM_API_KEY;
    if (!dgKey) return null;
    const baseLang = String(langCode || 'en').split('-')[0].toLowerCase();
    const res = await axios.post(
      `https://api.deepgram.com/v1/listen?model=nova-2&smart_format=true&language=${encodeURIComponent(baseLang)}`,
      buffer,
      {
        headers: {
          Authorization: `Token ${dgKey}`,
          'Content-Type': mime || 'audio/webm',
        },
        timeout: 15000,
      }
    );
    return res.data?.results?.channels?.[0]?.alternatives?.[0]?.transcript || '';
  }

  async disconnect() {
    if (!this.isConnected) return;
    this.isConnected = false;

    if (this.chunks.length === 0) {
      return;
    }

    const fullBuffer = Buffer.concat(this.chunks);
    this.chunks = [];

    if (fullBuffer.length < 1500) {
      console.warn(`[SarvamSTTProvider] Ignoring too-short audio (${fullBuffer.length} bytes).`);
      return;
    }

    const detected = detectAudioContainer(fullBuffer);
    const ext = detected.ext || '.webm';
    const mime = detected.mime || 'audio/webm';

    if (!detected.ext) {
      console.warn(`[SarvamSTTProvider] Audio missing container header (${fullBuffer.length} bytes), attempting Deepgram fallback or skipping.`);
      try {
        const dgText = await this._transcribeWithDeepgramFallback(fullBuffer, 'audio/webm', this.language);
        if (dgText && dgText.trim()) {
          this.emit('transcript', dgText.trim(), true);
          return;
        }
      } catch (dgErr) {
        console.warn('[SarvamSTTProvider] Deepgram fallback failed:', dgErr.message);
      }
      this.emit('error', new Error('Incomplete audio capture — please hold or speak a bit longer.'));
      return;
    }

    const tempPath = path.join(os.tmpdir(), `${crypto.randomUUID()}${ext}`);
    try {
      fs.writeFileSync(tempPath, fullBuffer);
      console.log(`[SarvamSTTProvider] Transcribing audio (${ext}) of size ${fullBuffer.length} bytes...`);
      const fileStream = fs.createReadStream(tempPath);
      const langCode = this.language.includes('-') ? this.language : `${this.language}-IN`;

      const reqPayload = {
        file: fileStream,
        model: 'saaras:v4',
        language_code: langCode,
        mode: 'transcribe',
      };
      // Only specify sample_rate for raw/WAV PCM; compressed containers carry their own codec rate (e.g. 48kHz Opus)
      if (ext === '.wav') {
        reqPayload.sample_rate = 16000;
      }

      const response = await this.client.speechToText.transcribe(reqPayload);
      if (response && response.transcript) {
        this.emit('transcript', response.transcript, true);
      } else {
        this.emit('error', new Error('No speech detected in audio.'));
      }
    } catch (error) {
      console.error('[SarvamSTTProvider] Transcription error:', error.message || error);
      // Fallback to Deepgram pre-recorded API if Sarvam rejects the container/codec
      try {
        const dgText = await this._transcribeWithDeepgramFallback(fullBuffer, mime, this.language);
        if (dgText && dgText.trim()) {
          console.log('[SarvamSTTProvider] Recovered transcript via Deepgram fallback:', dgText);
          this.emit('transcript', dgText.trim(), true);
          return;
        }
      } catch (dgErr) {
        console.warn('[SarvamSTTProvider] Deepgram fallback failed:', dgErr.message);
      }
      this.emit('error', error);
    } finally {
      try {
        if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
      } catch {}
    }
  }
}

module.exports = { SarvamSTTProvider, detectAudioContainer };
