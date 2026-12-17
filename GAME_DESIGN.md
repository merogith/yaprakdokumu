# Çarşamba Sofrası · oyun kuralları

Oyuncu, apartmanın ortak odasında her çarşamba kurulan izleme kulübünü yönetir. Altı komşunun yerlerini seçer, konuşmalarına yön verir ve 24 akşam boyunca odayı açık tutmaya çalışır. İlk hedef geceyi bitirmek, uzun vadeli hedef ise komşular arasındaki sürtüşmeleri yönetmektir.

## Bir akşamın akışı

1. **Hazırlık.** İki portreye art arda dokunarak komşuları değiştir. Altı sandalye bir halka oluşturur. Altı komşuluk bağının toplamının iki katı, perde ve önceki açılıştan gelen gerilime eklenir. Pozitif bağ sürtüşmeyi artırır.
2. **İlk söz.** Akşamın odak kişisi açılışı yapar. Seçim, itiraz metnini ve sonraki akşamın başlangıcını etkiler. İlk kararda kartın kendi gerilim farkı negatifse sonraki akşama −5 gerilim taşınır. Diğer durumda +3 gerilim taşınır. Bu ikinci durumda güven veya kasa farkı 3’ü aşarsa ilgili göstergeye +5 gelir.
3. **İtiraz.** Odak kişisiyle itirazcı komşuysa ikinci, diğer durumlarda üçüncü söz itiraza ayrılır. Seçim ikilinin sürtüşmesini bir puan değiştirir. Değer −3 ile +3 arasında kalır. 16 itirazda ikili ileride aynı masaya döner. Kalan sekizinde sonuç o akşam görülür.
4. **Söz sırası.** Her akşam sekiz söz vardır. Bitirilen akşamda herkes en az bir, en çok iki defa konuşur. Aynı kişinin arka arkaya konuşması mümkündür. Kumanda da bir sözü tüketir.
5. **Karar.** İki düğmede masa tepkisi dahil net değişim görünür. İtirazdan sonra bir defa ileri sarabilirsin. O kişinin ilk sözünde gerilim 10, ikinci sözünde 15 azalır. Güven her iki durumda 6 azalır. Kasa değişmez.
6. **Kapanış.** Gerilim 100, güven 0 veya kasa 0 olursa akşam kaybedilir. Son kartta da bu kural geçerlidir. Yeniden kurulan masaya önceki başarılı akşamların sonuçları taşınır. Başarısız denemedeki kararlar kalıcılaşmaz.

## Konuşmacı ve tepkiler

Söz, Öfke, İncelik ve İnat 1–5 arasındadır. Başlangıç ağırlığı `100 × (2 + Söz)` olarak hesaplanır. Kürsü özelliği bunu 1,30 ile çarpar. Daha önce söz alanlar için katsayı 0,65 olur. Hemen tekrar konuşmak için ayrıca 0,45, Yankı özelliğinde 0,90 uygulanır. Başka birinin son konusu tetikleyiciyle eşleşirse ağırlık İnat başına %12 artar. Kalan söz sayısı henüz konuşmayanların sayısına düştüğünde tekrarlar kapanır.

Yakın komşuların sevdiği ve sevmediği konular, Öfke, İncelik ve ikili sürtüşme masa tepkisini belirler. Fitil ve Tampon komşu tepkilerini, Hesap para konularında kasayı, Tanık sır konularında güveni etkiler. Tam hesap [modelde](tools/model.mjs), katsayılar ve dört perdenin eşikleri [kurallarda](data/rules.json) bulunur.

## Yapraklar ve sonlar

Bir başarı bir yaprak verir. Perdenin gerilim tavanını aşmamak bir yaprak, güven **ve** kasayı tabanın üstünde veya tam tabanda tutmak bir yaprak daha kazandırır. En çok 72 yaprak toplanır. İlişki farkı, değişmiş ikililerin son değeri ile başlangıç değeri arasındaki farkların toplamıdır. Aşağıdaki ilk uygun satır uygulanır.

| Son | Yaprak | İlişki farkı |
| --- | ---: | ---: |
| Perde yeniden açılıyor | En az 56 | En çok −4 |
| Aynı saatte, haftaya | En az 42 | 8’den az |
| Sessiz grup | Diğer tüm durumlar | — |

**Hafıza örneği.** 14. akşamda izlenen 91. bölümün fotoğraf kararı, 23. akşamda izlenen 173. bölümün açılışını etkiler. Toplu fotoğraf −4 gerilim ve +5 güven getirir. Diğer seçenekte +6 gerilim ve −3 güven uygulanır.

## İçerik sınırı

24 yetişkin komşu, kişisel öyküler ve replikler bu oyun için yazıldı. 72 kişisel, 72 ortak, 24 açılış ve 24 itiraz kartında toplam 384 seçenek bulunur. Bir kampanyada 192 söz hakkı olması, her kartın görüleceği anlamına gelmez. [Tasarım kitabı](docs/Carsamba-Sofrasi.pdf) ilk sürümü belgeler. Oynanışa ilişkin değişikliklerde kuralları, testleri ve bu özeti birlikte güncelle.
