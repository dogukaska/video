import { toWav } from "../lib/audio.js";
import { speechParts } from "./text.mjs";

const $ = id => document.getElementById(id);
const text = $("text");
const sources = [...document.querySelectorAll("[name=source]")];
const sampleRate = 24000;
const maxSeconds = 12;
const take = { record: null, upload: null };
let worker, current, recorder, recordingTimer, openingMic = false;
let referenceUrl, outputUrl;
let counter = 0;
let convertingVoice = false;
let privateVoice, voiceAccount, voiceCloud, voiceHead;
let voiceBusy = false, outputPrivate = false;
const isPrivate = () => source() === "preset" && $("preset").value === "private";
const selectedClip = () => isPrivate() ? privateVoice : take[source()];
const source = () => sources.find(input => input.checked).value;
const presetUrl = () => new URL("voices/" + $("preset").value + ".wav", import.meta.url).href;
const quickVoice = () => !convertingVoice && source() === "preset" && $("preset").value === "piper";
const status = message => $("status").textContent = message;

function controls() {
  const busy = Boolean(current);
  const recording = Boolean(recorder) || openingMic;
  const mode = source();
  $("text-mode").setAttribute("aria-pressed", String(!convertingVoice));
  $("convert-mode").setAttribute("aria-pressed", String(convertingVoice));
  $("text-mode").disabled = $("convert-mode").disabled = busy || recording;
  $("voice-legend").textContent = convertingVoice ? "Hedef ses" : "Ses seç";
  $("original-controls").hidden = !convertingVoice;
  $("original").disabled = busy;
  $("text-controls").hidden = convertingVoice;
  $("preview").hidden = convertingVoice;
  $("generate").textContent = convertingVoice ? "Sesi dönüştür" : "Seslendir";
  const size = quickVoice() ? 64 : convertingVoice ? 410 : 470;
  $("model-note").textContent = `İlk kullanımda yaklaşık ${size} MB model indirilir. İşlem cihazında yapılır.` + (quickVoice() ? "" : " Bu sesle işlem birkaç dakika sürebilir.");
  for (const name of ["preset", "record", "upload"]) $(name + "-controls").hidden = mode !== name;
  for (const input of sources) input.disabled = busy || recording;
  $("preset").disabled = busy;
  $("reference").disabled = busy;
  $("record").disabled = busy || openingMic;
  $("record").textContent = recorder ? "Kaydı durdur" : "Kaydı başlat";
  $("cancel").hidden = !busy;
  $("progress").hidden = !busy;
  const hasInput = convertingVoice ? $("original").files.length > 0 : /[\p{L}\p{N}]/u.test(text.value);
  const enabled = !busy && !recording && (mode === "preset" ? !isPrivate() || privateVoice : take[mode]) && hasInput;
  $("save-private-voice").hidden = !voiceAccount || !take[mode];
  $("delete-private-voice").hidden = !voiceAccount || !voiceHead?.parts;
  $("save-private-voice").disabled = $("delete-private-voice").disabled = busy || recording || voiceBusy;
  $("generate").disabled = $("preview").disabled = !enabled;
  $("text-count").textContent = text.value.length.toLocaleString("tr") + " / 30.000";
}

function showReference() {
  const mode = source();
  const clip = selectedClip();
  if (referenceUrl) URL.revokeObjectURL(referenceUrl);
  referenceUrl = clip ? URL.createObjectURL(clip.blob) : null;
  const player = $("voice-audio");
  player.pause();
  if ((mode === "preset" && !quickVoice() && !isPrivate()) || clip) player.src = clip ? referenceUrl : presetUrl();
  else { player.removeAttribute("src"); player.load(); }
  player.hidden = quickVoice() || ((mode !== "preset" || isPrivate()) && !clip);
  $("voice-name").hidden = !clip;
  $("voice-name").textContent = clip?.name ?? "";
  controls();
}

async function decodeSample(blob, original = false) {
  if (blob.size > 25 * 1024 * 1024) throw Error("Örnek ses 25 MB’tan küçük olmalı.");
  const context = new OfflineAudioContext(1, 1, sampleRate);
  let decoded;
  try { decoded = await context.decodeAudioData(await blob.arrayBuffer()); }
  catch { throw Error("Örnek ses açılamadı. WAV, MP3 veya M4A deneyebilirsin."); }
  if (original && decoded.duration > 9) throw Error("Dönüştürülecek konuşma en fazla 9 saniye olabilir.");
  if (decoded.duration < 2) throw Error("En az 2 saniyelik bir kayıt seç.");
  const channels = Array.from({ length: decoded.numberOfChannels }, (_, index) => decoded.getChannelData(index));
  const audio = new Float32Array(Math.min(decoded.length, sampleRate * maxSeconds));
  let power = 0;
  for (let i = 0; i < audio.length; i++) {
    audio[i] = channels.reduce((sum, channel) => sum + channel[i], 0) / channels.length;
    power += audio[i] ** 2;
  }
  if (Math.sqrt(power / audio.length) < .001) throw Error("Örnek ses çok sessiz. Konuşmanın duyulduğu bir kayıt seç.");
  return audio;
}

for (const input of sources) input.addEventListener("change", () => { status(""); showReference(); });
$("preset").addEventListener("change", () => {
  showReference();
  if (isPrivate()) loadPrivateVoice();
});
text.addEventListener("input", controls);
$("original").addEventListener("change", () => { status(""); controls(); });
for (const [id, convert] of [["text-mode", false], ["convert-mode", true]]) {
  $(id).addEventListener("click", () => {
    convertingVoice = convert;
    $("quick-voice").disabled = convert;
    if (convert && $("preset").value === "piper") $("preset").value = "berrak";
    status("");
    showReference();
  });
}
$("reference").addEventListener("change", () => {
  const file = $("reference").files[0];
  if (file) take.upload = { blob: file, name: file.name, key: ++counter };
  status("");
  showReference();
});

$("record").addEventListener("click", async () => {
  if (recorder) { if (recorder.state === "recording") recorder.stop(); return; }
  openingMic = true;
  controls();
  let stream;
  try {
    if (!navigator.mediaDevices?.getUserMedia || !globalThis.MediaRecorder) throw Error("Mikrofon bu tarayıcıda açılamıyor. Bir ses dosyası seçebilirsin.");
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const capture = new MediaRecorder(stream);
    const chunks = [];
    capture.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    capture.onerror = () => status("Kayıt tamamlanamadı.");
    capture.onstop = () => {
      clearTimeout(recordingTimer);
      for (const track of stream.getTracks()) track.stop();
      recorder = null;
      const blob = new Blob(chunks, { type: capture.mimeType || chunks[0]?.type });
      if (blob.size) {
        take.record = { blob, name: "Mikrofon kaydı", key: ++counter };
        status("Kayıt hazır.");
      }
      showReference();
    };
    capture.start();
    recorder = capture;
    recordingTimer = setTimeout(() => { if (capture.state === "recording") capture.stop(); }, maxSeconds * 1000);
    status("Kaydediliyor…");
  } catch (error) {
    for (const track of stream?.getTracks() ?? []) track.stop();
    status(error.name === "NotAllowedError" ? "Mikrofon izni verilmedi. Bir ses dosyası da seçebilirsin." : error.message);
  } finally {
    openingMic = false;
    controls();
  }
});

document.querySelectorAll("[data-tone]").forEach(button => button.addEventListener("click", () => {
  const at = text.selectionStart;
  const prefix = at && !/\s/.test(text.value[at - 1]) ? " " : "";
  text.setRangeText(prefix + "[" + button.dataset.tone + "] ", at, at, "end");
  text.focus();
  controls();
}));

function finish(job, message) {
  if (current !== job) return;
  current = null;
  status(message);
  controls();
}

function render(job) {
  const pause = Math.round(sampleRate * .12);
  const length = job.pieces.reduce((sum, piece) => sum + piece.length, 0) + pause * (job.pieces.length - 1);
  if (length <= 0) throw Error("Ses oluşturulamadı.");
  const buffer = new AudioBuffer({ length, sampleRate });
  let offset = 0;
  for (const piece of job.pieces) {
    buffer.copyToChannel(piece, 0, offset);
    offset += piece.length + pause;
  }
  const player = $("output");
  player.pause();
  if (outputUrl) URL.revokeObjectURL(outputUrl);
  outputUrl = URL.createObjectURL(toWav(buffer));
  player.src = outputUrl;
  outputPrivate = job.private;
  $("download").href = outputUrl;
  $("download").download = job.convert ? "dijital-caki-donusturulen-ses.wav" : job.preview ? "dijital-caki-onizleme.wav" : "dijital-caki-seslendirme.wav";
  $("result-title").textContent = job.preview ? "Kısa önizleme" : "Oluşturulan ses";
  $("result").hidden = false;
  finish(job, job.convert ? "Dönüştürülen ses hazır." : job.preview ? "Önizleme hazır." : "Seslendirme hazır.");
}

function getWorker() {
  if (worker) return worker;
  worker = new Worker(new URL("worker.js", import.meta.url), { type: "module" });
  worker.onerror = error => {
    console.error(error.message || error);
    worker?.terminate();
    worker = null;
    if (current) finish(current, "Ses motoru başlatılamadı. Tarayıcıyı güncelle veya başka bir cihazda dene.");
  };
  worker.onmessage = ({ data }) => {
    const job = current;
    if (!job || data.id !== job.id) return;
    if (data.type === "model") {
      $("progress").removeAttribute("value");
      status(data.message);
    } else if (data.type === "part") {
      $("progress").value = data.index;
      status(job.convert ? "Ses dönüştürülüyor…" : `${data.index + 1} / ${job.count} bölüm seslendiriliyor…`);
    } else if (data.type === "decoding") {
      status(job.convert ? "Seçilen sese dönüştürülüyor…" : "Ses dalgası hazırlanıyor…");
    } else if (data.type === "audio") {
      job.pieces[data.index] = data.audio;
      $("progress").value = data.index + 1;
    } else if (data.type === "done") {
      try { render(job); }
      catch (error) { finish(job, error.message); }
    } else if (data.type === "error") {
      finish(job, data.message);
    }
  };
  return worker;
}

async function start(preview) {
  if (current) return;
  const originalFile = convertingVoice ? $("original").files[0] : null;
  const parts = originalFile ? [] : speechParts(text.value).filter(part => /[\p{L}\p{N}]/u.test(part.text));
  if (!originalFile && !parts.length) {
    status("Okunacak bir metin yaz.");
    return;
  }
  if (preview) parts.splice(1);
  const mode = source();
  const clip = selectedClip();
  const url = presetUrl();
  const job = current = { id: ++counter, count: originalFile ? 1 : parts.length, preview, convert: Boolean(originalFile), private: isPrivate(), pieces: [] };
  status("Ses örneği hazırlanıyor…");
  $("progress").max = job.count;
  $("progress").removeAttribute("value");
  controls();
  try {
    if (quickVoice()) {
      getWorker().postMessage({ id: job.id, parts, quick: true });
      return;
    }
    const blob = clip?.blob ?? await fetch(url).then(response => {
      if (!response.ok) throw Error("Hazır ses yüklenemedi.");
      return response.blob();
    });
    const samples = await decodeSample(blob);
    const original = originalFile ? await decodeSample(originalFile, true) : null;
    if (current !== job) return;
    const transfer = original ? [samples.buffer, original.buffer] : [samples.buffer];
    getWorker().postMessage({ id: job.id, samples, voice: clip?.key ?? url, parts, original }, transfer);
  } catch (error) {
    finish(job, error.message);
  }
}

$("generate").addEventListener("click", () => start(false));
$("preview").addEventListener("click", () => start(true));
$("cancel").addEventListener("click", () => {
  worker?.terminate();
  worker = null;
  if (current) finish(current, "Seslendirme iptal edildi.");
});
window.addEventListener("pagehide", () => {
  if (recorder?.state === "recording") recorder.stop();
});
showReference();

// Hızlandırma bir sonraki gezinmede devreye girer. Açık sayfayı yenileme.
if (navigator.serviceWorker) navigator.serviceWorker.register("compute-sw.js").catch(() => {});


function clearPrivatePlayback() {
  privateVoice = null;
  worker?.terminate();
  worker = null;
  if (current) finish(current, "Oturum değişti. İşlem durduruldu.");
  if (outputPrivate) {
    $("output").pause();
    $("output").removeAttribute("src");
    $("output").load();
    $("download").removeAttribute("href");
    $("result").hidden = true;
    if (outputUrl) URL.revokeObjectURL(outputUrl);
    outputUrl = null;
    outputPrivate = false;
  }
}

function privateStatus(text) { $("private-status").textContent = text; }

async function checkPrivateVoice() {
  const cloud = voiceCloud;
  if (!cloud) return;
  const head = await cloud.head();
  if (cloud !== voiceCloud) return;
  const changed = voiceHead?.revision !== head?.revision;
  if (changed) privateVoice = null;
  voiceHead = head;
  $("private-voice").hidden = $("private-voice").disabled = !head?.parts;
  if (isPrivate() && !head?.parts) $("preset").value = convertingVoice ? "berrak" : "piper";
  if (changed) {
    showReference();
    if (isPrivate()) await loadPrivateVoice();
  } else controls();
}

async function loadPrivateVoice() {
  const cloud = voiceCloud;
  const head = voiceHead;
  if (!head?.parts || !cloud || privateVoice) return;
  privateStatus("Ses örneğin açılıyor…");
  try {
    const blob = await cloud.read(head, "audio/wav");
    if (voiceCloud !== cloud || voiceHead !== head) return;
    privateVoice = { blob, name: "Benim sesim", key: head.revision };
    privateStatus("");
    if (isPrivate()) showReference();
  } catch {
    if (voiceCloud === cloud) privateStatus("Ses örneğin açılamadı. Seçimi yeniden yapabilirsin.");
  }
}

async function savePrivateVoice(remove = false) {
  const cloud = voiceCloud;
  const head = voiceHead;
  const clip = take[source()];
  if (!cloud || voiceBusy || (!remove && !clip)) return;
  if (head?.parts && !confirm(remove ? "Hesabındaki ses örneği silinsin mi?" : "Hesabındaki ses örneği bu kayıtla değiştirilsin mi?")) return;
  voiceBusy = true;
  controls();
  privateStatus(remove ? "Ses örneği siliniyor…" : "Ses örneğin kaydediliyor…");
  try {
    let wav = null;
    if (!remove) {
      const samples = await decodeSample(clip.blob);
      const buffer = new AudioBuffer({ length: samples.length, sampleRate });
      buffer.copyToChannel(samples, 0);
      wav = toWav(buffer);
    }
    if (voiceCloud !== cloud) return;
    await cloud.save(wav, head);
    if (voiceCloud !== cloud) return;
    await checkPrivateVoice();
    privateStatus(remove ? "Hesaptaki ses silindi." : "Benim sesim hesabına eklendi.");
  } catch (error) {
    if (voiceCloud === cloud) {
      privateStatus(error instanceof Error ? error.message : "Ses örneği kaydedilemedi. Yeniden dene.");
      await checkPrivateVoice().catch(() => {});
    }
  } finally {
    voiceBusy = false;
    controls();
  }
}

$("save-private-voice").addEventListener("click", () => savePrivateVoice());
$("delete-private-voice").addEventListener("click", () => savePrivateVoice(true));
window.addEventListener("focus", () => {
  if (!voiceBusy) checkPrivateVoice().catch(() => {});
});
import("/hesap/cloud.js?v=1").then(async module => {
  if (!await module.available()) return;
  $("voice-account").hidden = false;
  const client = await module.connect();
  const setSession = session => {
    const userId = session?.user.id ?? null;
    if (userId === (voiceAccount ?? null)) return;
    if (voiceAccount) clearPrivatePlayback();
    voiceAccount = userId;
    voiceCloud = userId ? module.backups(client, userId, "voice") : null;
    voiceHead = null;
    $("voice-login").hidden = Boolean(userId);
    $("private-voice").hidden = $("private-voice").disabled = true;
    if (isPrivate()) $("preset").value = convertingVoice ? "berrak" : "piper";
    showReference();
    setTimeout(() => checkPrivateVoice().catch(() => privateStatus("Hesaptaki ses kontrol edilemedi.")), 0);
  };
  setSession(await module.currentSession());
  client.auth.onAuthStateChange((_, session) => setSession(session));
}).catch(() => {});
