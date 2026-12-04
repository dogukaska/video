import * as ort from "./vendor/chatterbox/ort.wasm.min.mjs";

ort.env.wasm.numThreads = globalThis.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 2) : 1;
ort.env.wasm.wasmPaths = new URL("./vendor/chatterbox/", import.meta.url).href;
const base = "https://huggingface.co/ipsilondev/chatterbox-multilingual-ONNX-q4/resolve/aa4a29a4535badd08b38d55e17112a2bce9a84f0/onnx/";
const SILENCE = 4299;
const intTensor = values => new ort.Tensor("int64", BigInt64Array.from(values, BigInt), [1, values.length]);

export async function modelBytes(url) {
  const cache = await globalThis.caches?.open("dijital-caki-ses-modelleri-v1").catch(() => null);
  const saved = await cache?.match(url);
  if (saved) return new Uint8Array(await saved.arrayBuffer());
  const response = await fetch(url).catch(() => null);
  if (!response?.ok) throw Error("Ses modeli indirilemedi. Bağlantını kontrol edip yeniden dene.");
  const store = cache?.put(url, response.clone()).catch(() => {});
  const bytes = await response.arrayBuffer();
  await store;
  return new Uint8Array(bytes);
}

export async function loadSession(url) {
  return ort.InferenceSession.create(await modelBytes(url), { executionProviders: ["wasm"] });
}

export class SpeechEngine {
  constructor() {
    this.sessions = new Map();
  }

  async session(name, progress) {
    if (this.sessions.has(name)) return this.sessions.get(name);
    progress(name);
    const session = await loadSession(base + name + ".onnx");
    this.sessions.set(name, session);
    return session;
  }

  async encode(samples, progress) {
    const encoder = await this.session("speech_encoder", progress);
    return encoder.run({ audio_values: new ort.Tensor("float32", samples, [1, samples.length]) });
  }

  async convert(samples, target, progress) {
    const original = await this.encode(samples, progress);
    const tokens = intTensor([...target.audio_tokens.data, ...original.audio_tokens.data, SILENCE, SILENCE, SILENCE]);
    for (const tensor of Object.values(original)) tensor.dispose();
    const decoder = await this.session("conditional_decoder", progress);
    progress("decoding");
    const output = await decoder.run({
      speech_tokens: tokens,
      speaker_embeddings: target.speaker_embeddings,
      speaker_features: target.speaker_features,
    });
    return new Float32Array(output.waveform.data);
  }
}
