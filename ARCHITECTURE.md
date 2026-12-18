# Mimari

Tarayıcıdaki tek oyunculu oyun için sunucu, hesap veya npm paketi gerekmez. Node.js 24 doğrulama, derleme ve Git işlemlerini yürütür. Python ve Playwright gerçek tarayıcı kontrollerinde kullanılır.

## Kaynaktan yayına

| Dosya | Sorumluluk |
| --- | --- |
| [tools/load.mjs](tools/load.mjs) | Dokuz JSON dosyasını okur ve sofra modelini oluşturur. |
| [tools/story.mjs](tools/story.mjs) | 174 bölümün seçimlerini doğrular, izleri ve sonu hesaplar. |
| [tools/family.mjs](tools/family.mjs) | Sofraları ve bölüm oyunlarını üretir, kayıtları doğrular. Söz, yakınlık, yaprak ve ortak son puanlarını hesaplar. |
| [design/family.js](design/family.js) | Sofra, kişisel konuşmalar, beş oyun, ilişki sayfaları ve oyuncu araması. |
| [data/family.json](data/family.json) | Bölüm başına konuklar, iç ses, yan olay ve görsel. Portreler, roller, ilişkiler ve 27 akşamın sözleri. |
| [design/hikaye.js](design/hikaye.js) ve [hikaye.css](design/hikaye.css) | Mod geçişi, Aile defteri, hikâye kaydı ve serbest oyun. |
| [tools/model.mjs](tools/model.mjs) | Durum geçişlerini, söz sırasını, masa tepkisini, hafızayı ve finali hesaplar. |
| [design/sofra.template](design/sofra.template) | Yerleşim, kartlar, diyaloglar ve tarayıcı kaydı. |
| [sofra.css](design/sofra.css) ve [hareket.js](design/hareket.js) | Telefon, yatay ekran ve masaüstü düzenleri. Kartı sürükleme, koltuk takası, göstergeler ve hareketi azaltma tercihi. |
| [tools/preview.mjs](tools/preview.mjs) | Veri, model, arayüz, dört portre grubu, [mekân, simgeler, WOFF2 dosyaları ve lisansları](design/ART.md) tek HTML içinde birleştirir. Servis çalışanını da üretir. |
| [design/sw.template](design/sw.template) | Kurulum, önbellek temizliği ve ağ kesintisindeki yanıtlar. |
| [tools/output.mjs](tools/output.mjs) | Normal çalıştırmada çıktı yazar. `--check` ile değişiklik yapmadan baytların güncel olduğunu denetler. |
| [tools/sync.mjs](tools/sync.mjs) | Git geçmişini, hesabı ve hedefi kontrol eder. Eşitleme ve Pages ayarlarını yönetir. |
| [pages.yml](.github/workflows/pages.yml) | Linux üzerinde doğrular, ardından beş dosyayı Pages’e yollar. |

`index.html` ve `sw.js` üretilen dosyalardır. İkisini de kaynakla birlikte sürümle. `docs/report.json`, `docs/samples.json` ve `docs/finals.json` doğrulamadan üretilir. Kitap için [tools/book.py](tools/book.py) ayrıca ReportLab, WebP destekli Pillow ve Noto yazı tiplerini bekler. Gerekirse yazı tipi klasörünü `NOTO_FONTS` ile seç.

## Veri sözleşmesi

| JSON | Alanlar ve anlamları |
| --- | --- |
| [characters](data/characters.json) | `id` 1–24, `name`, `age`, `role`, `bio`, `portrait`, `motive`, `aside`, `signature`. `talk`, `temper`, `tact`, `insistence` 1–5. Konular `likes`, `hates` ve `trigger`. Özellik `trait`, etiketi `traitName`. |
| [episodes](data/episodes.json) | `id` akşam sırası, `tv` dizi bölümü. `cast` altı ayrı kişi içerir. `focus` ilk konuşmacı, `intro` hazırlık, `outro` kapanış, `source` bölüm adresidir. Açılış seçeneğinde ek olarak `echo` vardır. |
| [parallels](data/parallels.json) | `tv` ve `focus` ile aynı akşama bağlanır. `season`, `character`, `theme`, `event` ve `parallel` alanları içerir. `event` dizi notudur. `parallel` kulübün kurgusudur. |
| [personal](data/personal.json) ve [common](data/common.json) | Kartta `id`, `tag`, `title`, `quote`, `left` ve `right` bulunur. Kişisel kartta `owner` gerekir. Her seçenekte `label`, `reply` ve sırasıyla gerilim, güven, kasa değişimlerini veren üç tam sayılı `delta` dizisi vardır. |
| [retorts](data/retorts.json) | `episode`, `owner`, `against`, `opening.left/right`, `returnAt`. Seçenekte ayrıca `relationship` ve `recall` bulunur. Sonraki karşılaşma yoksa `returnAt` boş değerdir. |
| [bonds](data/bonds.json) | Sırasız `a` ve `b` çifti, başlangıç `value` değeri ve `why` açıklaması. Kayıtsız çiftin başlangıcı sıfırdır. |
| [rules](data/rules.json) | `turns`, `acts`, `tags`, `traits`, `insistenceRate`, `relationCap`, `openingRelief`, `maxReaction`, `trustPerBond` ve eski eşikler için `legacyBonus`. Kural sürümü ile tarayıcı kayıt anahtarının sürümü ayrıdır. |

Kimlikler portre konumunu, açılış sırasını ve eski kayıtların anlamını belirler. Dizileri yeniden sıralamadan önce eski kararların aynı sonucu verdiğini denetle.

## Durum ve kalıcılık

`begin` masayı kurar. `draw` yarı rastgele seçimi, `play` kararın yeni durumunu döndürür. Aynı masa, başlangıç sayısı ve kararlar aynı sonucu üretir. `advance` başarılı akşamdan sonraki akşama etkileri, kart geçmişini, ilişki değişikliklerini ve hatıraları taşır. Ekran sırası `seat → card → reply → card/end` biçimindedir.

`model(data, version)` varsayılan olarak sürüm 4 kullanır. `version` alanı olmayan kayıt, ilk akşamın koltuk seçimini geçmişse sürüm 3 ile oynatılır. Bu sürümde eski yaprak eşikleri, +9 tepki tavanı ve eski güven hesabı korunur. Yeni kampanyaya geçildiğinde model güncellenir. [Eski kayıt örneği](tools/fixtures/v3.json), ilk sürümün otomatik final yolundan üretilmiştir.

`localStorage` anahtarı `carsamba.kulup.1` altında önceki başarılı akşamlar için `journal`, kural sürümü `version`, güncel `seats`, `picks` ve `phase` saklanır. Göstergeler, yapraklar ve ilişkiler kararlar yeniden oynatılarak kurulur. Geçersiz veri önce `carsamba.kulup.1.backup.<zaman>` anahtarına kopyalanır. Kopyalama başarısız olursa o sekmede kayıt yazımı kapanır. Kayıt biçimi veya karar anlamları değişecekse geçiş kodu ve eski kayıtla test ekle.

## Hikâye kaydı

Adres sonundaki `#sofra`, `#bulmaca`, `#hikaye` ve `#aile` aynı bölümün ekranlarıdır. Çarşamba Sofrası ayrı kaydıyla `#kulup` altında açılır. Adreste seçim yoksa `yd.oyun` anahtarı son modu hatırlar. İlk girişte Tekinlerin Sofrası açılır. [story.json](data/story.json) dizisinde sıra bölüm numarasıdır. Her kayıtta rol, ilişkili kişi, olay, kaynak, seçenek ve sonuçlar bulunur. `requires: [91, 1]` gibi bir koşul, 91. bölümün sıfırdan sayılan 1. seçeneği oynandıysa üçüncü şıkkı açar.

`yd.hikaye.1` değerinde `version: 1`, şık numaraları `picks` ve `view` bulunur. Aşamalar `choose → reply → choose/final`. `storyModel.replay` bütün seçimlerin oynanabildiğini sınar. Dizi sırasını ve şıkların anlamını değiştirmek kayıt geçişi gerektirir. Geçersiz veri yedeklenemezse yazma kapanır. Başka bir sekme kaydı değiştirirse üzerine yazılmaz. Serbest seçimler yalnızca bellekte tutulur.

İsteğe bağlı `home` alanının anahtarı sıfır tabanlı bölüm indisidir. Yalnızca oynanan sofraların yerleri, kartları, sayaçları, seçilen konuk ve söz indisleri tutulur. Kayıt açılırken bütün konuklar ve parçalar doğrulanır. `familyModel.tally` puan, yakınlık ve bonusları kararlardan ve çözümlerden üretir. Eski kayıtlar ek alan olmadan açılır. Önceki sürümlerin yüklenebilmesi için aynı bölümde konukların sırası, oyun türü, karıştırma tohumu ve seçenek sırası sabit kalmalıdır.

Bölüm ve konuk sıraları arşiv kodlarıyla aynı anlamı taşımaz. `people` içindeki ilk kişinin oyun kimliği 1’dir. `portraits` her çizimin kişi kimliğine karşılığını tutar. `art` 1–18 aralığında bir mekân seçer. Üç ayrı sahne görselinin her birinde iki sütun ve üç sıra vardır. Yırtık fotoğraf oyununda her sahne yeniden altıya bölünür.

## Çevrimdışı çalışma

Manifestin başlangıcı, kapsamı ve kimliği `./` kullanır. HTTPS veya localhost gerekir. Öğeler kurulumda yeniden indirilir. HTML, servis çalışanı şablonu, manifest ve simgelerin SHA-256 özetinden önbellek adı türetilir. Etkinleşme aşamasında yalnız bu oyunun eski önbellekleri silinir. Kayıtlı dosya varsa tarayıcı çevrimdışıyken doğrudan önbellekten açılır. Bağlantı var görünüyorsa ağ denenir. Yanıt gecikirse 1,8 saniye sonunda istek iptal edilerek kayıtlı kopyaya dönülür. İlk kurulumda dosya indirilmeden bu süre sınırı uygulanmaz. Yeni servis çalışanının devreye girmesi için önceki sürümün açık sekmelerini kapatmak gerekebilir. Kayıtlar bu önbelleğin dışında kalır.
