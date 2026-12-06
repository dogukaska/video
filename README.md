# Video ve Ses Araçları

Video ve ses dosyalarını düzenle, Türkçe konuşmaları metne çevir veya metni seslendir. [Video Araçları’nı aç](https://dogukaska.github.io/video/)

- Videodan MP3 veya WAV çıkar. Bir bölümü GIF olarak indir. [Video Araçları](https://dogukaska.github.io/video/)
- MP3, WAV, M4A, MP4, MOV ve desteklenen diğer dosyalardaki Türkçe konuşmayı yazıya çevir. Dosya sınırı 100 MB ve 30 dakikadır. [Sesi Yazıya Çevir](https://dogukaska.github.io/video/ses-yaziya/)
- Türkçe konuşmayı yazıya dök, zaman kodlarını düzenle ve SRT ya da VTT altyazısı indir. Uyumlu tarayıcıda altyazıyı videoya yaz. [Harfiyen](https://dogukaska.github.io/video/harfiyen/) · [Harfiyen kullanım ve lisans bilgileri](harfiyen/README.md)
- Türkçe metni hazır bir sesle veya verdiğin ses örneğiyle seslendir. **Sesi dönüştür** ile 2–9 saniyelik bir konuşmanın sözcüklerini ve ritmini koruyarak ses tınısını değiştir. Çıktı WAV olarak indirilir. Hesabına giriş yaparak ses örneğini isteğe bağlı saklayabilir, değiştirebilir veya silebilirsin. [Metni Seslendir](https://dogukaska.github.io/video/seslendir/)
- Başlangıç ve bitiş zamanlarını seç. Sesi MP3 veya WAV olarak indir ya da videoyu kırpıp isteğe bağlı sessize alarak MP4 çıkar. [Ses Kırp](https://dogukaska.github.io/video/ses-kirp/) · [Video Düzenle](https://dogukaska.github.io/video/duzenle/)
- Videodan tek kareyi PNG olarak indir veya zaman damgalı kareleri tek JPG’de birleştir. [Videodan Kare Al](https://dogukaska.github.io/video/kare/)

İşlem dosyaları ve metinler tarayıcıda işlenir. Hesabına sakladığın ses örneği buluta gönderilir. Konuşma ve ses modelleri ilk kullanımda indirilir. Süre ve biçim desteği cihaz ve tarayıcıya göre değişebilir.

## Kaynaklar ve lisanslar

Harfiyen, Özcan Çelik’in MIT lisanslı [Harfiyen](https://github.com/ozcancelik/harfiyen) projesinden uyarlanmıştır. [Lisanslar ve atıflar](harfiyen/licenses/README.md)

Hızlı Türkçe ses, [Piper tr_TR dfki](https://huggingface.co/rhasspy/piper-voices/tree/main/tr/tr_TR/dfki/medium) kullanır. Model kartında eğitim verisi lisansı CC BY-NC-SA 4.0 olarak belirtilir. Ses örneği için [Chatterbox](https://github.com/resemble-ai/chatterbox), Piper sesbirim modülü için [piper-wasm](https://github.com/diffusionstudio/piper-wasm/tree/69522c832bd52d7c16389e9a8aee568065027689) kullanılır. Diğer kaynaklar [ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm) (çekirdek GPL-2.0+), [lamejs](https://github.com/zhuker/lamejs) (LGPL-3.0) ve [gifenc](https://github.com/mattdesl/gifenc) (MIT).
