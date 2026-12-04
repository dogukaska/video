import { seek } from "../lib/gif.js?v=4";

const $ = id => document.getElementById(id);
let player, videoUrl, imageUrl;

function clearResult() {
  $("result").hidden = true;
  $("download").removeAttribute("href");
  $("preview").removeAttribute("src");
  if (imageUrl) URL.revokeObjectURL(imageUrl);
  imageUrl = null;
}

function timestamp(time) {
  const tenths = Math.floor(time * 10);
  const minutes = Math.floor(tenths / 600);
  const seconds = String(Math.floor(tenths / 10) % 60).padStart(2, "0");
  return minutes + ":" + seconds + "," + tenths % 10;
}

$("file").onchange = () => {
  clearResult();
  if (player) {
    player.pause();
    player.remove();
    player.removeAttribute("src");
    player.load();
    player = null;
  }
  if (videoUrl) URL.revokeObjectURL(videoUrl);
  $("work").hidden = true;
  const file = $("file").files[0];
  $("status").textContent = file ? "Video açılıyor…" : "";
  if (!file) return;
  const video = document.createElement("video");
  player = video;
  video.controls = true;
  video.playsInline = true;
  video.preload = "auto";
  video.onloadedmetadata = () => {
    if (player !== video) return;
    if (!video.videoWidth || !Number.isFinite(video.duration) || video.duration <= 0) {
      $("status").textContent = "Bu dosyada süre bilgisiyle birlikte okunabilen bir video görüntüsü bulunamadı.";
      return;
    }
    $("status").textContent = video.videoWidth + " × " + video.videoHeight + " px · " + timestamp(video.duration);
    $("work").hidden = false;
  };
  video.onerror = () => {
    if (player !== video) return;
    clearResult();
    $("work").hidden = true;
    $("status").textContent = "Tarayıcı bu videoyu açamadı. Video Düzenle aracında MP4’e dönüştürüp tekrar seçebilirsin.";
  };
  videoUrl = URL.createObjectURL(file);
  video.src = videoUrl;
  $("player").replaceChildren(video);
};

$("mode").onchange = () => {
  clearResult();
  $("status").textContent = "";
  $("count-label").hidden = $("mode").value !== "sheet";
};
$("count").onchange = () => { clearResult(); $("status").textContent = ""; };

async function contactSheet(video, canvas, count) {
  const columns = Math.sqrt(count);
  const cellWidth = 320, cellHeight = 180, labelHeight = 28;
  canvas.width = columns * cellWidth;
  canvas.height = columns * (cellHeight + labelHeight);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#2e3033";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = "16px sans-serif";
  ctx.fillStyle = "#faf9f6";
  const scale = Math.min(cellWidth / video.videoWidth, cellHeight / video.videoHeight);
  const width = video.videoWidth * scale, height = video.videoHeight * scale;
  for (let i = 0; i < count; i++) {
    const time = video.duration * (i + 0.5) / count;
    await seek(video, time);
    const left = (i % columns) * cellWidth, top = Math.floor(i / columns) * (cellHeight + labelHeight);
    ctx.drawImage(video, left + (cellWidth - width) / 2, top + (cellHeight - height) / 2, width, height);
    ctx.fillText(timestamp(time), left + 8, top + cellHeight + 19);
    $("status").textContent = (i + 1) + " / " + count + " kare hazır.";
  }
}

$("make").onclick = async () => {
  const video = player;
  if (!video || $("make").disabled) return;
  const sheet = $("mode").value === "sheet";
  const start = video.currentTime;
  const canvas = document.createElement("canvas");
  const controls = ["file", "mode", "count", "make"];
  clearResult();
  video.pause();
  video.controls = false;
  controls.forEach(id => { $(id).disabled = true; });
  $("status").textContent = "Görsel hazırlanıyor…";
  try {
    if (sheet) {
      await contactSheet(video, canvas, Number($("count").value));
    } else {
      await seek(video, Math.min(start, Math.max(0, video.duration - 0.001)));
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext("2d").drawImage(video, 0, 0);
    }
    const blob = await new Promise(resolve => canvas.toBlob(resolve, sheet ? "image/jpeg" : "image/png", 0.92));
    if (!blob) throw Error("Görsel kaydedilemedi.");
    imageUrl = URL.createObjectURL(blob);
    const name = $("file").files[0].name.replace(/\.[^.]+$/, "") || "video";
    $("preview").src = imageUrl;
    $("download").href = imageUrl;
    $("download").download = name + (sheet ? "-kare-ozeti.jpg" : "-" + timestamp(start).replace(":", "-") + ".png");
    $("result").hidden = false;
    $("status").textContent = sheet ? "Kare özeti hazır." : timestamp(start) + " anındaki kare hazır.";
  } catch (error) {
    $("status").textContent = error.message || "Kare alınamadı.";
  } finally {
    canvas.width = canvas.height = 0;
    if (sheet && !video.error) video.currentTime = start;
    video.controls = true;
    controls.forEach(id => { $(id).disabled = false; });
  }
};
