# Değişiklik kaydı

## 19 Aralık 2026 · Tekinlerin Sofrası

- Ana ekran Tekinlerin Sofrası oldu. Eski 24 akşam, üç kulüp sonu ve kulüp kaydı `#kulup` altında korunuyor.
- 174 bölümün her birine iç ses, yan olay, altı kişilik yerleştirme ve beş türden bir bulmaca eklendi. 27 özel akşamda iki sözden biri seçilebiliyor. Sonraki bulmacayı çözünce seçilen sözün devamı okunuyor.
- Aile defterine 59 karakter ve rol, 46 bağ, 195 kadro kaydı ve 108 özel konuşma eklendi. 36 yeni portre ve 12 yeni mekân çevrimdışı çalışıyor.
- Kayıtlar önceki karar sırasını koruyor. Yeni hamleler, sözü tutma ve yakınlık aynı hikâye kaydına bağlandı.
- Windows izleyicisi GitHub bağlantısındaki geçici `connectex` zaman aşımında bir sonraki denetim turuna geçiyor. Tek kopya ve ayrışma kontrolleri korundu.

## 17 Aralık 2026 · Yaprak Dökümü’nün beş sezonu

- 174 bölüm için ayrı rol, karar kartı ve sonuçlar yazıldı. 348 temel seçenek ve 28 koşullu yol üç oyun sonuna bağlandı.
- Sezon çizimleri, Aile defteri, serbest bölüm denemeleri ve sofra notlarından bölüme geçiş eklendi. Önceki sürümün sofra kayıtları aynen kullanılabilir.
- Hikâye kaydı doğrulaması, tüm seçeneklerin tarayıcıda oynanması ve çevrimdışı devam mevcut yayın testlerine bağlandı.

## 17 Aralık 2026 · Çevrimdışı açılış

- Kayıtlı sürümü olan oyunda yanıtsız ağ isteği açılışı engelleyebiliyordu. Çevrimdışıyken doğrudan önbellek kullanılıyor. Bağlantı varken yanıt gelmezse 1,8 saniye sonra önbellekteki dosya açılıyor.
- Test sunucusunda yanıtsız bağlantı ve aynı profilde ikinci tarayıcı işlemiyle çevrimdışı açılış sınanıyor.

## 17 Aralık 2026 · Mobil sofra ve dördüncü kural sürümü

- Dikey ve yatay telefonda masa, karar kartları, profil ve seyir defteri yenilendi. [Yeni salon ve masa](design/ART.md), özgün portreler ve Türkçe karakter içeren yazı tipleri çevrimdışı açılıyor.
- Kartlar iki yöne kaydırılabiliyor. Seçim, cevap, koltuk takası, gösterge farkları ve kazanılan yapraklar hareketle gösteriliyor. Sistemin hareketi azaltma ayarı korunuyor.
- 24 komşuya beş sezondan [24 tematik bağ](data/parallels.json) eklendi. Dizi olayları, kulüp kurgusu ve kaynak bağlantıları ayrı sunuluyor.
- Dört akşamın başlangıç gerilimi, tepki tavanı, itirazların güven etkisi ve yaprak koşulları ayarlandı. [Denge ölçümleri](GAME_DESIGN.md) yenilendi.
- Önceki kampanyalar sürüm 3 kurallarını koruyor. Açılış, itiraz, fotoğraf ve final için geçiş testleri eklendi. Dokunma, klavye, yanlış kaydırma, ekran boyutları ve çevrimdışı kaynak notları tarayıcıda sınanıyor.

## 17 Aralık 2026 · Desktop ve Pages

- Git yedeğindeki geçmiş korundu. Ortak ana dal ve HTTPS üzerinden [oyun yayını](https://merogith.github.io/yaprakdokumu/) kuruldu.
- [270b9fd](https://github.com/merogith/yaprakdokumu/commit/270b9fd) ile derleme, kayıt ve tarayıcı kontrollerinden sonra yalnız oyun dosyalarını yayımlayan iş akışı eklendi.
- [98d58a7](https://github.com/merogith/yaprakdokumu/commit/98d58a7) ile tek izleyici kilidi, durum ve durdurma komutları, bağlantı sonrası yeniden deneme, salt okunur çıktı kontrolü ve gönderilen commit doğrulaması eklendi.
- [83565df](https://github.com/merogith/yaprakdokumu/commit/83565df) ile finalde eksik görünen 24. karar düzeltildi. Açılamayan kayıt için yedekleme, içerikten üretilen önbellek sürümü ve alt dizinde sekme simgesi eklendi. Canlı tarayıcı kontrolü genişletildi.
- [526daca](https://github.com/merogith/yaprakdokumu/commit/526daca) ile testin manifesti ayrı sayfa olarak açarken oluşturduğu simge isteği giderildi. Konsol hataları denetlenmeye devam ediyor.
- Oyun kuralları, veri biçimleri, geliştirme ortamı, yayın kontrolleri ve açık işler belgelendi. Oyun içeriği ve model katsayıları değişmedi.

## İlk iki commit

- `d210d2a` ile 24 akşam, yerel kayıt ve çevrimdışı oyun geldi.
- `52bc2d2` ile masaüstü devri, Git eşitleme aracı ve ilk Pages kurulumu hazırlandı.
