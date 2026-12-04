import assert from "node:assert/strict";
import { test } from "node:test";
import { speechParts } from "../seslendir/text.mjs";

test("Türkçe ton etiketi sonraki etikete kadar geçerli kalır", () => {
  assert.deepEqual(speechParts("Merhaba. [SAKİN] Bir dakika. Geliyorum.\n[VURGULU] Dikkat! [doğal] Tamam."), [
    { text: "Merhaba.", intensity: .5 },
    { text: "Bir dakika. Geliyorum.", intensity: .3 },
    { text: "Dikkat!", intensity: .8 },
    { text: "Tamam.", intensity: .5 },
  ]);
});

test("uzun Türkçe metin, sözcükler ve noktalama korunarak parçalara ayrılır", () => {
  const text = "Çığ düşmüş, gölün üzerinde üç küçük ışık görünüyormuş ".repeat(15).trim();
  const parts = speechParts("[sakin] " + text);
  assert.equal(parts.map(part => part.text).join(" "), text);
  assert.ok(parts.every(part => part.text.length <= 105 && part.intensity === .3));
  assert.deepEqual(speechParts("  [sakin] [vurgulu]  "), []);
});
