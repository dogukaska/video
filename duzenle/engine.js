import { createFF, mountVideo } from "../lib/ff.js?v=4";

const infoPath = "/edit-info.json";
const outputPath = "/edited.mp4";

export async function openVideo(file, signal, onStatus) {
  const ff = await createFF(onStatus, undefined, signal);
  signal.throwIfAborted();
  onStatus("Video bilgileri okunuyor…");
  const { path } = await mountVideo(ff, file);
  const info = await readInfo(ff, path);
  const video = videoTrack(info);
  if (!video) throw new Error("Dosyada düzenlenebilir bir video bulunamadı.");
  const duration = positive(info.format?.duration) || positive(video.duration);
  if (!duration) throw new Error("Videonun süresi belirlenemedi.");
  return {
    duration, ff, path,
    hasAudio: info.streams.some(stream => stream.codec_type === "audio"),
  };
}

function videoTrack(info) {
  return info.streams?.find(stream => stream.codec_type === "video" && !stream.disposition?.attached_pic);
}

async function readInfo(ff, path) {
  try {
    await ff.ffprobe(["-v", "error", "-show_streams", "-show_format", "-of", "json", "-o", infoPath, path]);
    // Bu WebAssembly derlemesi rapor üretse de -1 dönebilir.
    return JSON.parse(await ff.readFile(infoPath, "utf8"));
  } catch {
    throw new Error("Video bilgileri okunamadı. Geçerli bir video dosyası seç.");
  } finally {
    await ff.deleteFile(infoPath).catch(() => {});
  }
}

function positive(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : 0;
}

/**
 * Boyut sınırı için görüntü bit hızı ve en büyük yükseklik. targetBytes yoksa null.
 * Ses 96 kb/sn; kapsayıcı payı için hedefin %92'si kullanılır.
 */
export function sizePlan(targetBytes, length, hasAudio, factor = 0.92) {
  if (!targetBytes) return null;
  const audio = hasAudio ? 96_000 : 0;
  const video = Math.floor((targetBytes * 8 * factor) / length - audio);
  if (video < 120_000) throw new Error("Bu süre için boyut sınırı çok düşük. Daha kısa bir bölüm seç veya sınırı büyüt.");
  // düşük bit hızında daha küçük çözünürlük daha net görünür
  const height = video < 500_000 ? 480 : video < 1_400_000 ? 720 : video < 3_500_000 ? 1080 : 0;
  return { video, audio, height };
}

export async function exportMP4(source, options, onProgress) {
  const { ff, path } = source;
  const length = options.end - options.start;
  let plan = options.targetBytes ? sizePlan(options.targetBytes, length, source.hasAudio && !options.mute) : null;
  for (let attempt = 0; ; attempt++) {
    const blob = await encodeOnce(source, options, plan, onProgress);
    // tek geçişli kodlama hedefi biraz aşabilir; aşarsa daha düşük bit hızıyla bir kez daha dene
    if (!plan || blob.size <= options.targetBytes || attempt === 1) {
      if (plan && blob.size > options.targetBytes) throw new Error("Video sınırın altına indirilemedi. Daha kısa bir bölüm seç.");
      return blob;
    }
    plan = sizePlan(options.targetBytes, length, source.hasAudio && !options.mute, 0.92 * options.targetBytes / blob.size * 0.95);
  }
}

async function encodeOnce(source, { start, end, mute }, plan, onProgress) {
  const { ff, path } = source;
  const length = end - start;
  const progress = ({ time }) => {
    if (Number.isFinite(time)) onProgress(Math.min(99, Math.max(0, Math.floor(time / 10000 / length))));
  };
  ff.on("progress", progress);
  try {
    const result = await ff.exec([
      "-hide_banner", "-ss", start.toFixed(6), "-i", path, "-t", length.toFixed(6),
      "-map", "0:V:0",
      ...(mute ? ["-an"] : ["-map", "0:a:0?", "-c:a", "aac", "-b:a", plan ? "96k" : "160k"]),
      "-vf", plan?.height
        ? `scale=-2:'min(${plan.height},ih)':flags=bicubic,pad=ceil(iw/2)*2:ceil(ih/2)*2`
        : "pad=ceil(iw/2)*2:ceil(ih/2)*2",
      "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", plan ? "veryfast" : "fast",
      ...(plan ? ["-b:v", String(plan.video), "-maxrate", String(Math.round(plan.video * 1.3)), "-bufsize", String(plan.video * 2)] : ["-crf", "22"]),
      "-threads", "1",
      "-movflags", "+faststart", outputPath,
    ]);
    if (result !== 0) throw new Error("Video işlenemedi. Geçerli bir video veya daha kısa bir bölüm dene.");
    const outputVideo = videoTrack(await readInfo(ff, outputPath));
    if (!outputVideo || outputVideo.nb_frames === "0") throw new Error("Seçilen aralıkta video karesi bulunamadı.");
    const bytes = await ff.readFile(outputPath);
    return new Blob([bytes], { type: "video/mp4" });
  } finally {
    ff.off("progress", progress);
    await ff.deleteFile(outputPath).catch(() => {});
  }
}
