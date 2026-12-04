# Harfiyen · Dijital Çakı

[Harfiyen’in](https://github.com/ozcancelik/harfiyen) özgün web arayüzü, Dijital Çakı’nın Video ve Ses kategorisinde aynı site adresinden çalışır. Türkçe ses ve video dosyalarını yazıya dökebilir, metni ve zaman kodlarını düzenleyebilir, altyazıyı SRT veya VTT olarak indirebilir ya da uyumlu tarayıcıda videoya yazabilirsin. Dosyalar cihazda işlenir.

Bu sürüm Duyu ve Seda modellerini içerir. Duyu dosyaları işlemcide işler ve ilk kullanımda yaklaşık 85 MB indirir. Seda canlı mikrofonu ve otomatik noktalama seçeneğini de destekler. Model dosyaları ilk kullanımdan sonra tarayıcıda saklanır. Özgün projenin çeviri, seslendirme, konuşmacı ayırma ve yüz takibi özellikleri bu dağıtıma dahil değildir.

## Kaynak ve lisans

Arayüz Özcan Çelik’in MIT lisanslı [Harfiyen 0.7.0 kaynak kodundan](https://github.com/ozcancelik/harfiyen/tree/d7baa4ba9d0c0f9c7ad9c847efbe8efc20161098) derlendi. [Uyarlama yaması](upstream.patch), gömülü çalışmayı, dar ekran düzeltmelerini ve bu dağıtımın sunduğu işlevleri içerir. Entegrasyon ve tarayıcı denetimleri OpenAI Codex desteğiyle yapıldı. [Lisanslar ve atıflar](licenses/README.md)

## Derleme

Video deposunun kökünden `node harfiyen/build.mjs` çalıştır. Betik Node.js 24, Python 3.12 ve Git kullanır. Kaynak kodu ve modelleri sabit sürümlerinden indirir, yamayı uygular ve GitHub Pages için `harfiyen/studyo/` çıktısını üretir. Model indirmelerini saklamak için `HARFIYEN_MODEL_CACHE` ile bir dizin seçebilirsin.
