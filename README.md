# Video Araçları

Videonun sesini MP3/WAV olarak çıkarır, bir parçasını GIF yapar. Her şey tarayıcıda; dosya hiçbir yere yüklenmez.

[Sesi Yazıya Çevir](https://dogukaska.github.io/video/ses-yaziya/) ses dosyaları ile MP4, MOV, WebM ve diğer video dosyalarındaki Türkçe konuşmayı metne çevirir. Dosya sınırı 100 MB ve 30 dakikadır.

Adres: https://dogukaska.github.io/video/

Tarayıcının açamadığı videolar (ör. iPhone HEVC .mov) için yedek çözücü: [ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm) (çekirdek GPL-2.0+).

Kütüphaneler: [lamejs](https://github.com/zhuker/lamejs) (LGPL-3.0, MP3), [gifenc](https://github.com/mattdesl/gifenc) (MIT, GIF).

Video Araçları’nda ses çıkarma ve GIF oluşturma özelliklerine Claude, videodaki konuşmayı yazıya çevirme ve Türkçe konuşma tanıma testlerine OpenAI Codex katkıda bulundu.

[Video Düzenle](https://dogukaska.github.io/video/duzenle/) videoyu seçilen zaman aralığına kırpar, isteğe bağlı olarak sesi kaldırır ve cihazda H.264 MP4 üretir. Araç ve tarayıcı doğrulaması OpenAI Codex desteğiyle geliştirildi.

[Harfiyen](https://dogukaska.github.io/video/harfiyen/) Türkçe yazıya döküm ve video altyazısı için Özcan Çelik’in MIT lisanslı [Harfiyen projesini](https://github.com/ozcancelik/harfiyen) kullanır. Video Araçları’na entegrasyon ve tarayıcı denetimleri OpenAI Codex desteğiyle yapıldı. [Derleme ve lisans bilgileri](harfiyen/README.md)
