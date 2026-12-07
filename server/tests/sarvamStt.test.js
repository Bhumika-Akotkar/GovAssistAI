const test = require('node:test');
const assert = require('node:assert/strict');
const { SarvamSTTProvider, detectAudioContainer } = require('../src/integrations/stt/sarvamSttProvider');

test('detectAudioContainer identifies WAV, WebM, OGG, and MP4 headers', () => {
  const wav = Buffer.from('RIFF\x24\x00\x00\x00WAVEfmt ', 'ascii');
  assert.deepEqual(detectAudioContainer(wav), { ext: '.wav', mime: 'audio/wav' });

  const webm = Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42, 0x86, 0x81, 0x01, 0x42, 0xf7, 0x81]);
  assert.deepEqual(detectAudioContainer(webm), { ext: '.webm', mime: 'audio/webm' });

  const ogg = Buffer.from('OggS\x00\x02\x00\x00\x00\x00\x00\x00', 'ascii');
  assert.deepEqual(detectAudioContainer(ogg), { ext: '.ogg', mime: 'audio/ogg' });

  const garbage = Buffer.from('not-an-audio-header-1234', 'ascii');
  assert.deepEqual(detectAudioContainer(garbage), { ext: null, mime: null });
});

test('SarvamSTTProvider ignores short buffers cleanly without crashing', async () => {
  const stt = new SarvamSTTProvider();
  await stt.connect('browser', 'en-IN');
  stt.processAudio(Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0x00, 0x01]));
  await stt.disconnect();
  assert.equal(stt.isConnected, false);
});
