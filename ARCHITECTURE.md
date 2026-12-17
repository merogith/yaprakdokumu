# Mimari

Tarayıcıdaki tek oyunculu oyun için sunucu, hesap veya npm paketi gerekmez. Node.js 24 doğrulama, derleme ve Git işlemlerini yürütür. Python ve Playwright gerçek tarayıcı kontrollerinde kullanılır.

## Kaynaktan yayına

| Dosya | Sorumluluk |
| --- | --- |
| [tools/load.mjs](tools/load.mjs) | Yedi JSON dosyasını okur ve modeli oluşturur. |
| [tools/model.mjs](tools/model.mjs) | Durum geçişlerini, söz sırasını, masa tepkisini, hafızayı ve finali hesaplar. |
| [design/sofra.template](design/sofra.template) | Yerleşim, stiller, kartlar, diyaloglar ve tarayıcı kaydı. |
| [tools/preview.mjs](tools/preview.mjs) | Veri, model ve dört WebP portre dosyasını tek HTML içinde birleştirir. Servis çalışanını da üretir. |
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
| [personal](data/personal.json) ve [common](data/common.json) | Kartta `id`, `tag`, `title`, `quote`, `left` ve `right` bulunur. Kişisel kartta `owner` gerekir. Her seçenekte `label`, `reply` ve sırasıyla gerilim, güven, kasa değişimlerini veren üç tam sayılı `delta` dizisi vardır. |
| [retorts](data/retorts.json) | `episode`, `owner`, `against`, `opening.left/right`, `returnAt`. Seçenekte ayrıca `relationship` ve `recall` bulunur. Sonraki karşılaşma yoksa `returnAt` boş değerdir. |
| [bonds](data/bonds.json) | Sırasız `a` ve `b` çifti, başlangıç `value` değeri ve `why` açıklaması. Kayıtsız çiftin başlangıcı sıfırdır. |
| [rules](data/rules.json) | `turns`, `acts`, `tags`, `traits`, `insistenceRate` ve `relationCap`. Kural sürümü ile tarayıcı kayıt anahtarının sürümü ayrıdır. |

Kimlikler portre konumunu, açılış sırasını ve eski kayıtların anlamını belirler. Dizileri yeniden sıralamadan önce eski kararların aynı sonucu verdiğini denetle.

## Durum ve kalıcılık

`begin` masayı kurar. `draw` yarı rastgele seçimi, `play` kararın yeni durumunu döndürür. Aynı masa, başlangıç sayısı ve kararlar aynı sonucu üretir. `advance` başarılı akşamdan sonraki akşama etkileri, kart geçmişini, ilişki değişikliklerini ve hatıraları taşır. Ekran sırası `seat → card → reply → card/end` biçimindedir.

`localStorage` anahtarı `carsamba.kulup.1` altında önceki başarılı akşamlar için `journal`, güncel `seats`, `picks` ve `phase` saklanır. Göstergeler, yapraklar ve ilişkiler kararlar yeniden oynatılarak kurulur. Geçersiz veri önce `carsamba.kulup.1.backup.<zaman>` anahtarına kopyalanır. Kopyalama başarısız olursa o sekmede kayıt yazımı kapanır. Kayıt biçimi veya karar anlamları değişecekse geçiş kodu ve eski kayıtla test ekle.

## Çevrimdışı çalışma

Manifestin başlangıcı, kapsamı ve kimliği `./` kullanır. HTTPS veya localhost gerekir. Öğeler kurulumda yeniden indirilir. HTML, servis çalışanı şablonu, manifest ve simgelerin SHA-256 özetinden önbellek adı türetilir. Etkinleşme aşamasında yalnız bu oyunun eski önbellekleri silinir. Önce ağ denenir, ulaşılmazsa kurulu sürüm kullanılır. Yeni servis çalışanının devreye girmesi için önceki sürümün açık sekmelerini kapatmak gerekebilir. Kayıtlar bu önbelleğin dışında kalır.
