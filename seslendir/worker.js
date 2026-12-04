import { SpeechEngine } from "./engine.mjs";
import { createPiper } from "./piper.mjs";

const engine = new SpeechEngine();
const speak = createPiper();
const maxSourceSamples = 24000 * 9;
let prompt;
let voiceKey;
const modelNames = {
  speech_encoder: "Ses modeli",
  piper: "Türkçe okuma modeli",
  conditional_decoder: "Ses üretim modeli",
};

async function speakWithVoice(text, intensity, progress) {
  const source = await speak(text, intensity);
  if (source.length <= maxSourceSamples) return engine.convert(source, prompt, progress);
  const middle = text.length / 2;
  const breaks = [...text.matchAll(/\s+/g)].map(match => match.index);
  if (!breaks.length) throw Error("Bir cümle tamamlanamadı. Cümleyi kısaltıp yeniden dene.");
  const split = breaks.reduce((a, b) => Math.abs(a - middle) < Math.abs(b - middle) ? a : b);
  const first = await speakWithVoice(text.slice(0, split), intensity, progress);
  const second = await speakWithVoice(text.slice(split).trimStart(), intensity, progress);
  const joined = new Float32Array(first.length + second.length);
  joined.set(first);
  joined.set(second, first.length);
  return joined;
}

self.onmessage = async ({ data }) => {
  const { id, samples, voice, parts, original, quick } = data;
  const notify = message => postMessage({ id, ...message });
  const progress = name => notify(name === "decoding"
    ? { type: "decoding" }
    : { type: "model", message: modelNames[name] + " hazırlanıyor…" });
  try {
    if (!quick && (voice !== voiceKey || !prompt)) {
      const next = await engine.encode(samples, progress);
      if (prompt) for (const tensor of Object.values(prompt)) tensor.dispose();
      prompt = next;
      voiceKey = voice;
    }
    if (original) {
      notify({ type: "part", index: 0 });
      const audio = await engine.convert(original, prompt, progress);
      postMessage({ id, type: "audio", index: 0, audio }, [audio.buffer]);
    }
    for (const [index, part] of parts.entries()) {
      notify({ type: "part", index });
      if (index === 0) progress("piper");
      const audio = quick ? await speak(part.text, part.intensity) : await speakWithVoice(part.text, part.intensity, progress);
      postMessage({ id, type: "audio", index, audio }, [audio.buffer]);
    }
    notify({ type: "done" });
  } catch (error) {
    console.error(error);
    notify({ type: "error", message: error.message?.startsWith("Ses ") || error.message?.startsWith("Bir cümle")
      ? error.message
      : "Ses oluşturulamadı. Sekmeyi yenileyip kısa bir metinle yeniden dene." });
  }
};
