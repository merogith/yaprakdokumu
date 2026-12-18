# Yaprak Dökümü · Tekinlerin Sofrası

**[Sofrayı kur](https://merogith.github.io/yaprakdokumu/#sofra)** · [Bulmacalar](https://merogith.github.io/yaprakdokumu/#bulmaca) · [174 bölümü oyna](https://merogith.github.io/yaprakdokumu/#hikaye) · [Aile defteri](https://merogith.github.io/yaprakdokumu/#aile) · [İzleme kulübü](https://merogith.github.io/yaprakdokumu/#kulup)

## Yaprak Dökümü

İstanbul’daki eski evin onarımıyla Necla’nın okul masrafları aynı güne denk geliyor. Ali Rıza olarak parayı nasıl kullanırsın? İlk kararın yıllar sonra bavuluna ne koyabileceğini bile değiştirebilir.

1. **Sofra** ekranında altı kişiden ikisine dokunarak yer değiştir. İpuçlarını tamamlayınca birini dinle. 27 özel sofrada vereceğin söz, sonraki bölümde yeni bir sahne açabilir.
2. **Bulmaca** ekranında hesabı tuttur, fotoğrafı birleştir, portreleri eşleştir, pencereleri aydınlat veya hatıraları sırala. Önceki bölümde söz verdiysen bu bölümün bulmacasını çözerek karşılığını gör. **5 oyun** menüsünde hepsini serbestçe dene.
3. **Hikâye** ekranında bölümün kararını ver. İki yaprağı da kazandıysan kararın çift puan getirir. Dilersen doğrudan karar vererek de ilerleyebilirsin. 16 rol ve 376 seçenek var. 28 özel yol önceki kararlara bağlı. **Bağ**, **Gerçek** ve **Özgürlük** puanları üç sondan birini açar.
4. **Aile** ekranında bir isme dokun. Karakterin geçmişine ve bağlarına bak, onu sofrada dinledikçe açılan konuşmaları tekrar oku. Üstteki kitap simgesinden bütün kararlarını görebilir veya bir bölümü kaydını değiştirmeden deneyebilirsin.

[Sofranın telefon görünümü](docs/tekinler.png) · [Masraf defteri](docs/bulmaca.png) · [Karar ekranı](docs/hikaye.png)

Her bölüm dizideki olaydan başlar. Kararlar, sonuçlar ve oyun sonları bu oyun için yazıldı. [Bölüm verisinde](data/story.json) 174 kaynak adresi var. Finalde tanıtımın anlatmadığı gelişmeler için arşivin final incelemesi ile [son buluşma](https://www.kanald.com.tr/yaprakdokumu/foto-galeri/son-yaprak-ali-riza-bey) ve [dönüş](https://www.kanald.com.tr/yaprakdokumu/foto-galeri/basladigi-yerde-biten-yaprak-dokumu) galerileri de kullanıldı. Şiddet, kayıp ve yas temaları içerir.

## Çarşamba Sofrası

Bir apartmanda eski bir televizyon bulundu. Komşular her çarşamba toplanıp dizi izliyor. Yönetim ortak odayı depoya çevirmek istiyor. Dizinin sonuna kadar sofrayı bir arada tut, televizyonu kimin getirdiğini öğren ve odanın geleceğine karar ver.

![İlk akşamın masa görünümü](docs/masa.png)

İki mod da 2006–2010 arasında yayımlanan Yaprak Dökümü üzerine bağımsız bir hayran çalışmasıdır. Diziyle resmî bağlantısı yoktur. Oyuncu fotoğrafı, dizi müziği ve video kullanılmaz. Portreler ve mekânlar proje için yapay zekâyla üretilmiştir. 18+ aile komedisi, argo, aldatma, maddi sıkıntılar ve yetişkin imaları içerir. Bölüm bağlantıları sürprizleri açık edebilir.

## Oyna

**[Oyuna devam et](https://merogith.github.io/yaprakdokumu/)** · [Kurallar ve finaller](GAME_DESIGN.md) · [Proje durumu](PROJECT_STATE.md)

İlk açılışı internet bağlantısıyla yap. Kurulumdan sonra aynı tarayıcı ve cihazda çevrimdışı devam edebilirsin. Destekleyen tarayıcılarda yükleme seçeneğiyle veya iPhone’da Safari’nin Ana Ekrana Ekle menüsüyle oyunu uygulama olarak açabilirsin. Tarayıcı verilerini silmek yerel kaydı da siler.

Kulüpte sofranın ortasındaki **Yaprak Dökümü** düğmesinden o akşama karşılık gelen bölümü de deneyebilirsin.

Dosyaları indirdiysen `index.html` dosyasını tarayıcıda aç. Kod, çizimler, bölüm notları ve Türkçe yazı tipleri içindedir. Cihazın dosya ön izlemesi betikleri desteklemiyorsa tarayıcıyla açmak gerekir. Yerel dosya kaydı tarayıcıya göre değişir. İnternet üzerinden kurulum için HTTPS gerekir.

### İzleme kulübünün kuralları

1. Bora ile Şükran’a dokunarak yerlerini değiştir. Tarık’a kimin hangi sırada itiraz edeceğini kontrol et. Profil düğmesinden tepkileri öğren.
2. Sofrayı kur. Her sözde kartı sola ya da sağa kaydır veya istediğin düğmeye dokun. Seçeneklerin altında gerilim, güven ve kasaya gelecek net değişimler görünür. Gerilim 100 olursa, güven veya kasa sıfıra düşerse aynı geceyi tekrar denersin.
3. Herkes en az bir söz alır. İtirazdan sonraki bir konuşmayı **İleri sar** ile kesebilirsin. İlk konuşmada 10, ikinci konuşmada 15 gerilim ve her iki halde de 6 güven kaybedersin.
4. Masanın ortasına dokunup **Diziyle bağı gör** satırını aç. Bir yanda bölümdeki olay, diğer yanda komşunun öyküsü var. Kitap simgesi **Seyir defteri**ni açar. Burada geçmiş kararları ve ilgili Kanal D bağlantılarını bulabilirsin. 91. bölüm gecesinde çekilen fotoğrafı unutma.
5. Her başarı bir yaprak verir. Perdeye göre belirlenen gerilim tavanını, güven ve kasa tabanını da tutturmak iki ek yaprak kazandırır. Sürtüşmeler ve yapraklar birlikte üç sondan birini açar.

## Oyun tasarımı

[İlk sürümün tasarım kitabı](docs/Carsamba-Sofrasi.pdf) · [Telefon görünümü](docs/telefon.png) · [İtiraz ekranı](docs/itiraz.png) · [Çizimler ve yazı tipleri](design/ART.md)

- **24 kişi** için Söz, Öfke, İncelik ve İnat puanları, altı temel özellikten biri, bir imza davranışı, hassas konular, kişisel amaç ve üç özel kart bulunur. 66 başlangıç bağı ve sonradan oluşabilen sürtüşmeler vardır.
- **192 kart** içinde 24 açılış, 24 itiraz, 72 kişisel ve 72 ortak konu vardır. Her kartın iki kararı bulunur. Bir kampanya sekizer sözden 192 tur sürer. Kart seçimine göre aynı kampanyada kataloğun tamamı görünmeyebilir.
- **Hafıza** ilk karardan sonra itiraz metnini değiştirir. İtirazda alınan karar bağı günceller. 16 itirazda aynı iki kişi daha sonra yine buluşur. Diğer 8 itirazın sonucu o akşam görülür.
- **Denge** için [ölçümler](docs/report.json), [bir tam kampanya](docs/samples.json) ve [üç sonun çözümü](docs/finals.json) bulunur. Son dosya sürprizleri açık eder. Otomatik oyuncu düşük gerilimli masayla başlayıp en zayıf göstergeyi koruduğunda kaybetmedi. Gerçek oyuncu testi yapılmadı.

## Kaynaklar ve sınırlar

Kanal D’nin 174 bölüm tanıtımını içeren araştırma dizininden seçilmiş 24 bölümün numaraları ve resmî adresleri [episodes.json](data/episodes.json) içindedir. Beş sezondan bu 24 bölümün her biri [bir komşuyla eşleşir](data/parallels.json). Olaylar Kanal D tanıtımlarına dayanır. Kulüple kurulan benzerlikler oyunun yorumudur. Notlar çevrimdışı okunabilir, kaynak sayfaları için bağlantı gerekir. Özellikle 9, 20, 86, 91, 100, 102 ve 173. bölüm sofraları tematik referanstır. 96. bölümdeki oyuncu değişimi ayrıca tanıtımda yer alır. Komşuların kişisel öykülerini ve diyaloglarını diziye ait olay veya alıntı olarak aktarmayın.

[Resmî bölüm sayfaları](https://www.kanald.com.tr/yaprakdokumu/bolumler) · [Ay Yapım](https://www.ayyapim.com/tr/yaprak-dokumu)

## Geliştirme ve kontrol

Node.js 24 ile kök dizinden çalıştır. Harici npm paketine ihtiyaç yoktur. Arayüz kontrolü için Python 3.13 sanal ortamında bir defa `python -m pip install -r tools/requirements-ui.txt` ve `python -m playwright install --only-shell chromium` çalıştır.

```sh
node tools/verify.mjs
node tools/preview.mjs
node tools/smoke.mjs
python tools/check_ui.py
node tools/check_sync.mjs
```

- `data/` içindeki dokuz JSON dosyası içerik ve denge verilerini taşır. Sofra için `tools/model.mjs`, dizi için `tools/story.mjs` kullanılır. Arayüzler `design/` altındadır. `tools/preview.mjs` tek dosyalık dağıtımı üretir. Üretilen HTML’yi elle değiştirme.
- `node tools/check_story.mjs` hikâyeyi ayrı sınar. `verify.mjs` bunu zaten çalıştırır. `python tools/check_ui.py --live` iki modu da yayında doğrular.
- `tools/check_ui.py` Python, Playwright ve Chromium ile yerel bir test sunucusu kullanır. GitHub Pages alt yolunu taklit eder, cihazı çevrimdışı yapar, kumandayı ve kayıt yüklemeyi dener. Bir tam kampanya boyunca yatay taşmayı ve kaynak menüsünü denetler. `tools/book.py` ReportLab, WebP okuyabilen Pillow ve Noto yazı tiplerini kullanır.
- Tarayıcıda hikâye `yd.hikaye.1`, sofra `carsamba.kulup.1` anahtarını kullanır. Kaydedilen kararlar yeniden oynatılır. Eski sofra kayıtları sürüm 3 kurallarıyla korunur. Yeni sofralarda sürüm 4 geçerlidir. Yeni kampanya yalnız kendi modundaki kaydı sıfırlar.
- PWA için `design/sw.template` dosyasını düzenle. `preview.mjs`, `index.html` ile `sw.js` dosyalarını ve içerik değiştikçe yeni önbellek sürümünü üretir. Haricî kaynak bağlantıları internet gerektirir.
- `python tools/check_ui.py --screenshots` dört ekran görüntüsünü yeniler. Varsayılan test görselleri değiştirmez. `node tools/check_sync.mjs` geçici yerel Git kopyalarında ağ kesintisini, çift izleyiciyi, çakışmayı ve iki yönlü güncellemeyi sınar.

## GitHub Pages

[GitHub Actions](https://github.com/merogith/yaprakdokumu/actions/workflows/pages.yml) ana dalı derler ve testler geçince beş oyun dosyasını yayımlar. Canlı sürüm için `python tools/check_ui.py --live` çalıştır. Komut gerçek adresteki uygulamayı yerel kopyayla karşılaştırır ve 24 akşamı çevrimdışı oynar.

## Codex Desktop ve GitHub

[Kurulum, eşitleme ve yayın](GITHUB.md) · [Proje notları](AGENTS.md)

[Mimari ve veri yapıları](ARCHITECTURE.md) · [Değişiklikler](CHANGELOG.md) · [Yol haritası](ROADMAP.md) · [Açık işler](TODO.md)

ZIP ile gelen projede `node tools/sync.mjs restore` Git geçmişini korur. `init` yayınlanabilir oyun deposunu kurar. `sync` bir seferlik eşitler. `watch` açık kaldığı sürece temiz çalışma ağacındaki commit’leri iki yönde denetler. `pages` ayrıca GitHub Pages yayınını ayarlar.
