# Proje durumu · 19 Aralık 2026

**Yaprak Dökümü** tarayıcıda çalışır. [Tekinlerin Sofrası](https://merogith.github.io/yaprakdokumu/#sofra) · [Hikâye](https://merogith.github.io/yaprakdokumu/#hikaye) · [İzleme kulübü](https://merogith.github.io/yaprakdokumu/#kulup) · [Ana depo](https://github.com/merogith/yaprakdokumu) · [Yayın geçmişi](https://github.com/merogith/yaprakdokumu/actions/workflows/pages.yml)

## Devralınan sürüm

Git geçmişi `d210d2a` ve `52bc2d2` ile başlar. İlk masaüstü kurulumunda karakterler, kartlar, öykü, sayısal denge ve portreler korundu. 24 akşam, 24 yetişkin, 66 başlangıç bağı, 192 kart, 384 seçenek, üç final ve cihaz içi kayıt var. Yayın kaynağı GitHub Actions, geliştirme dalı `main`.

## Güncel oyun

İlk açılışta Tekinlerin Sofrası görünür. 174 bölümde farklı düzen, bulmaca, iç ses ve yan olay vardır. Her bölümde iki yaprak toplanabilir. [Aile verisi](data/family.json) 59 karakter ve rolü, 46 bağı, 195 kadro kaydını, 36 portreli kişi için 108 konuşmayı ve 27 akşamın 54 kararını ve devamlarını içerir. Kişilerin sırası ve bulmaca tohumları kayıtla birlikte korunmalıdır.

[Hikâyede](data/story.json) 5 sezon, 174 bölüm, 16 oynanabilir rol, 376 seçenek ve üç oyun sonu var. 28 ek yol önceki bir kararla açılır. Aile defteri her bölüme serbest erişim verir. Bu denemeler puan ve kayıtları değiştirmez. Sofradaki 24 bölüm notu da ilgili sahneyi açar. İki kampanya aynı cihazda ayrı yerel kayıtlar kullanır.

Arşivdeki K001–K174 numaraları ve tanıtım bağlantıları tek tek kontrol edildi. Dizinin olay örgüsü her bölümde başlangıç noktasıdır. Kararlar ile sonuçlar oyuncunun alternatif hikâyesidir. Son bölümün olayları için tanıtıma ek olarak arşivdeki final incelemesi ve Kanal D galerileri kullanıldı.

Kural sürümü 4. Kartları kaydırarak veya düğmeyle seçebilirsin. Komşuların [24 bölümle eşleşmeleri](data/parallels.json) masadan, profillerden ve seyir defterinden açılır. Olaylar için yerel dizin ve Kanal D tanıtımları kullanıldı. Beş sezona ait kısa notlar oyuna gömülüdür. Arşivin kendisi depoya dahil değildir.

[Ölçümlerde](docs/report.json) son perdenin rastgele kararlarla tek akşam başarı oranı %55,9’dan %62,6’ya çıktı. Düşük gerilimli masa ve göstergeleri koruyan kararlarla ilk perdede üç yaprak oranı %98,2’den %92,6’ya indi. [Kural değişiklikleri](GAME_DESIGN.md) yeni kampanyalarda uygulanır.

## Doğrulananlar

| Kontrol | Sonuç |
| --- | --- |
| Tekinler | 174 sofra ve 174 bulmaca modelde çözüldü. Tarayıcıda beş tür, sözün devamı, çift puan, portre araması, yakınlık, serbest mod ve çevrimdışı kayıt sınandı. |
| Hikâye | 174 bölüm, 376 seçimin metni ve sonucu, koşullu yollar, sezon geçişleri, üç son, serbest oyun ve iki kaydın birbirinden bağımsızlığı tarayıcıda sınandı. |
| İçerik ve model | Akşam başına 60 farklı halka düzeni, 128 otomatik kampanya, 24 konuşmacı ve ileride geri dönen 16 karar kontrol edildi. |
| Kayıt | Üç final kayıttan açıldı. Sürüm 3 açılışı, itirazı, fotoğrafı ve 66 yapraklı finali yeniden oynatıldı. Geçersiz veri yedeklendi. Yedekleme engellendiğinde önceki veri korundu. |
| Tarayıcı | 320, 375, 390, 844 ve 1280 piksel genişliklerinde hazırlık, karar, ileri sarma ve çevrimdışı yeniden yükleme geçti. 320 × 640 ekranda 192 karar ve 24 bölüm bağlantısı sınandı. Klavye, iki yönlü kaydırma, kısa hareket iptali ve hareketi azaltma ayarı denetlendi. |
| Çevrimdışı açılış | Yanıtsız bağlantıda ve tarayıcı tamamen kapatıldıktan sonra aynı profille yeni işlemde kayıt kontrol edilir. |
| Mobil sürüm | [3de2c20 çalışması](https://github.com/merogith/yaprakdokumu/actions/runs/50073315299) geçti. Canlı adreste beş dosya eşleşti. Tarayıcı tamamen kapatıldığında görülen ağ beklemesi için süre sınırı ve iki test eklendi. |
| İlk yayın | [526daca çalışması](https://github.com/merogith/yaprakdokumu/actions/runs/50034185505) başarılı. Canlı HTTPS yanıtları 200. Beş dosya yerel derlemeyle aynı. İlk yayındaki iki karar sürüm geçişinden sonra çevrimdışı açıldı. |
| Git | İkinci izleyici engellendi. Bağlantı kesilmesi, bekleyen taslak, ayrışma ve eski derleme senaryoları iki yerel kopyada doğrulandı. İzleyici `83565df` commit’ini GitHub’a kendisi gönderdi. |

İzleyici durumu makineye ve açık terminale bağlıdır. Her oturumda `node tools/sync.mjs status` ile doğrula. Canlı yayının güncel olup olmadığını son çalışmanın sonucundan ve `python tools/check_ui.py --live` ile kontrol et.

## Sınırlar ve sıradaki iş

Fiziksel Android ve iPhone kurulumu ile gerçek oyuncu testi bekliyor. Otomatik strateji her akşamı geçebiliyor. Bu sonuç yeni oyuncular için zorluğu ölçmez. Tarayıcı verileri temizlenirse oyun kaydı da silinir. Cihazlar arası kayıt aktarımı yoktur. Dizi bağlantıları internet gerektirir.

[Oynanış](GAME_DESIGN.md) · [Kod ve veri yapıları](ARCHITECTURE.md) · [Kurulum](GITHUB.md) · [Değişiklikler](CHANGELOG.md) · [Öncelikler](TODO.md) · [Yol haritası](ROADMAP.md)
