const intensities = { sakin: .3, doğal: .5, vurgulu: .8 };
const sentences = new Intl.Segmenter("tr", { granularity: "sentence" });
const words = new Intl.Segmenter("tr", { granularity: "word" });
const limit = 105;

function splitSentence(text) {
  const pieces = [];
  let piece = "";
  for (const { segment } of words.segment(text)) {
    if (piece.length + segment.length > limit && piece.trim()) {
      pieces.push(piece.trim());
      piece = "";
    }
    if (segment.length > limit) {
      pieces.push(...segment.match(/.{1,105}/gu));
    } else {
      piece += segment;
    }
  }
  if (piece.trim()) pieces.push(piece.trim());
  return pieces;
}

export function speechParts(text) {
  const parts = [];
  let intensity = intensities.doğal;
  const append = section => {
    let group = "";
    for (const { segment } of sentences.segment(section)) {
      const sentence = segment.trim().replace(/\s+/g, " ");
      if (!sentence) continue;
      for (const piece of sentence.length > limit ? splitSentence(sentence) : [sentence]) {
        if (group && group.length + piece.length + 1 > limit) {
          parts.push({ text: group, intensity });
          group = "";
        }
        group = group ? group + " " + piece : piece;
      }
    }
    if (group) parts.push({ text: group, intensity });
  };
  let start = 0;
  for (const match of text.matchAll(/\[\s*([\p{L}]+)\s*\]/gu)) {
    const name = match[1].toLocaleLowerCase("tr");
    const nextIntensity = intensities[name === "sakın" ? "sakin" : name === "dogal" ? "doğal" : name];
    if (typeof nextIntensity !== "number") continue;
    append(text.slice(start, match.index));
    intensity = nextIntensity;
    start = match.index + match[0].length;
  }
  append(text.slice(start));
  return parts;
}
