import * as localOrt from '../vendor/chatterbox/ort.wasm.min.mjs';
const phonemizerModule = 'https://cdn.jsdelivr.net/npm/@mintplex-labs/piper-tts-web@1.0.5/dist/piper-o91UDS6e.js';
const phonemizerAssets = 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/';

const modelRevision = '9642c3d66c983be64ac78d7c95eaa30aee17f638';
export const piperModelUrl = 'https://huggingface.co/rhasspy/piper-voices/resolve/' + modelRevision + '/tr/tr_TR/dfki/medium/tr_TR-dfki-medium.onnx';

async function cachedBytes(url) {
  const request = new Request(url);
  const cache = await globalThis.caches?.open('dc-piper-tr-dfki-v1').catch(() => null);
  const hit = await cache?.match(request);
  if (hit) return hit.arrayBuffer();
  const response = await fetch(request);
  if (!response.ok) throw new Error('Türkçe konuşma modeli indirilemedi.');
  const cacheWrite = cache?.put(request, response.clone()).catch(() => {});
  const bytes = await response.arrayBuffer();
  await cacheWrite;
  return bytes;
}

function at24k(samples, rate) {
  if (rate === 24000) return samples;
  const scaled = new Float32Array(Math.floor(samples.length * 24000 / rate));
  for (let i = 0; i < scaled.length; i++) {
    const position = i * rate / 24000;
    const left = Math.floor(position);
    const right = Math.min(left + 1, samples.length - 1);
    scaled[i] = samples[left] + (samples[right] - samples[left]) * (position - left);
  }
  return scaled;
}

export function createPiper({
  ort = localOrt,
  modelUrl = piperModelUrl,
  configUrl = new URL('piper-model.json', import.meta.url),
  assets = phonemizerAssets,
  moduleUrl = phonemizerModule,
} = {}) {
  let setup;
  let phonemizer;
  let printed;
  let diagnostic;

  async function load() {
    const [weights, config] = await Promise.all([
      cachedBytes(modelUrl),
      fetch(configUrl).then(response => {
        if (!response.ok) throw new Error('Türkçe konuşma modeli ayarları açılamadı.');
        return response.json();
      }),
    ]);
    const session = await ort.InferenceSession.create(weights, { executionProviders: ['wasm'] });
    return { session, config };
  }

  async function phonemes(text, voice) {
    phonemizer ??= import(moduleUrl).then(({ createPiperPhonemize }) => createPiperPhonemize({
      noInitialRun: true,
      print: line => { printed = line; },
      printErr: line => { diagnostic = line; },
      locateFile: name => new URL(name, assets).href,
    }));
    let module;
    try { module = await phonemizer; }
    catch (err) { phonemizer = undefined; throw err; }
    printed = diagnostic = '';
    module.callMain(['-l', voice, '--input', JSON.stringify([{ text }]), '--espeak_data', '/espeak-ng-data']);
    const ids = printed && JSON.parse(printed).phoneme_ids;
    if (!ids?.length) throw new Error(diagnostic || 'Metin seslendirmeye hazırlanamadı.');
    return BigInt64Array.from(ids, BigInt);
  }

  return async function speak(text, intensity = 0.5) {
    const content = text.trim();
    if (!content) throw new Error('Seslendirilecek metin yok.');
    setup ??= load().catch(error => { setup = undefined; throw error; });
    const { session, config } = await setup;
    const ids = await phonemes(content, config.espeak.voice);
    const { noise_scale, length_scale, noise_w } = config.inference;
    const style = Math.max(0, Math.min(1, intensity)) - 0.5;
    const inputs = {
      input: new ort.Tensor('int64', ids, [1, ids.length]),
      input_lengths: new ort.Tensor('int64', BigInt64Array.of(BigInt(ids.length)), [1]),
      scales: new ort.Tensor('float32', Float32Array.of(noise_scale * (1 + style * 0.45), length_scale * (1 - style * 0.27), noise_w * (1 + style * 0.35)), [3]),
    };
    const result = await session.run(inputs);
    const output = result[session.outputNames[0]];
    const samples = at24k(new Float32Array(output.data), config.audio.sample_rate);
    output.dispose();
    return samples;
  };
}
