# Video Araçları

Videonun sesini MP3/WAV olarak çıkarır, bir parçasını GIF yapar. Her şey tarayıcıda; dosya hiçbir yere yüklenmez.

[Sesi Yazıya Çevir](https://dogukaska.github.io/video/ses-yaziya/) ses dosyaları ile MP4, MOV, WebM ve diğer video dosyalarındaki Türkçe konuşmayı metne çevirir. Dosya sınırı 100 MB ve 30 dakikadır.

[Metni Seslendir](https://dogukaska.github.io/video/seslendir/) Türkçe metni dokuz hazır sesle veya verdiğin ses örneğiyle WAV’a çevirir. Uzun metinde ton etiketleri kullanabilirsin. Sesi Dönüştür bölümünde 2–9 saniyelik bir konuşmayı seçtiğin sesle oluşturabilirsin. Modeller ilk kullanımda indirilir ve işlem tarayıcıda yapılır.

Hızlı Türkçe sesi, tını dönüştürme modeline ihtiyaç duymadan WAV üretir. Türkçe metin, [Piper tr_TR dfki](https://huggingface.co/rhasspy/piper-voices/tree/main/tr/tr_TR/dfki/medium) ile okunur. Model kartında eğitim verisinin lisansı CC BY-NC-SA 4.0 olarak belirtilir. [Chatterbox](https://github.com/resemble-ai/chatterbox) ses örneğinin tınısını uygular. Piper’ın eSpeak tabanlı sesbirim modülü ve verileri yayımlanmış npm paketlerinin sabit sürümlerinden yüklenir. [Derleme kaynağı](https://github.com/diffusionstudio/piper-wasm/tree/69522c832bd52d7c16389e9a8aee568065027689)

Adres: https://dogukaska.github.io/video/

Tarayıcının açamadığı videolar (ör. iPhone HEVC .mov) için yedek çözücü: [ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm) (çekirdek GPL-2.0+).

Kütüphaneler: [lamejs](https://github.com/zhuker/lamejs) (LGPL-3.0, MP3), [gifenc](https://github.com/mattdesl/gifenc) (MIT, GIF).

Video Araçları’nda ses çıkarma ve GIF oluşturma özelliklerine Claude, videodaki konuşmayı yazıya çevirme ve Türkçe konuşma tanıma testlerine OpenAI Codex katkıda bulundu.

[Video Düzenle](https://dogukaska.github.io/video/duzenle/) videoyu seçilen zaman aralığına kırpar, isteğe bağlı olarak sesi kaldırır ve cihazda H.264 MP4 üretir. Araç ve tarayıcı doğrulaması OpenAI Codex desteğiyle geliştirildi.

[Harfiyen](https://dogukaska.github.io/video/harfiyen/) Türkçe yazıya döküm ve video altyazısı için Özcan Çelik’in MIT lisanslı [Harfiyen projesini](https://github.com/ozcancelik/harfiyen) kullanır. Video Araçları’na entegrasyon ve tarayıcı denetimleri OpenAI Codex desteğiyle yapıldı. [Derleme ve lisans bilgileri](harfiyen/README.md)

[Videodan Kare Al](https://dogukaska.github.io/video/kare/) tarayıcının oynatabildiği bir videoda seçilen anı özgün çözünürlükte PNG olarak kaydeder. Kare özeti, videonun eşit aralıklı 4, 9 veya 16 karesini zaman damgalarıyla tek bir JPG’de birleştirir.
