# GitHub, eşitleme ve yayın

[Depo](https://github.com/merogith/yaprakdokumu) · [Oyun](https://merogith.github.io/yaprakdokumu/) · [Yayın geçmişi](https://github.com/merogith/yaprakdokumu/actions/workflows/pages.yml)

## Yeni bir geliştirme ortamı

Git, GitHub CLI, Node.js 24 ve Python 3.13 kullan. Yalnızca oynamak için tarayıcı yeterlidir. Node tarafında npm paketi yoktur. Windows devir paketinde `Gelistir.cmd` doğru Node ve Python sürümlerini yalnız o terminale ekler.

```sh
git clone https://github.com/merogith/yaprakdokumu.git
cd yaprakdokumu
git status -sb
git remote -v
git log --oneline -10
gh auth status
gh api user --jq .login
node --version
python --version
```

Hesap `merogith` olmalı. Oturum yoksa `gh auth login --hostname github.com --web --git-protocol https` ile tarayıcıda doğrula. Gizli bilgi paylaşma. Başka bir kimlikle gönderme yapma. Bu depo için yerel yazar bilgisi gerekirse GitHub’ın yayımlanmayan e-posta adresini kullan.

```sh
git config --local user.name merogith
git config --local user.email 78686733+merogith@users.noreply.github.com
```

**Paketten kurtarma.** Çalışma dosyaları var ve `.git` eksikse bir üst klasördeki `yaprakdokumu.bundle` ile `node tools/sync.mjs restore` çalışır. Mevcut dosyaları değiştirmez. Elinde sadece bundle varsa önce `git clone -b main -o paket ./yaprakdokumu.bundle yaprakdokumu`, sonra oyun klasöründe `git remote add origin https://github.com/merogith/yaprakdokumu.git` ve `git branch --unset-upstream` kullan. Ortak ilk commit `d210d2a` olmalıdır. Bu kurtarma işlemi için tam geçmiş gerekir.

## Günlük komutlar

| Komut | Davranış |
| --- | --- |
| `node tools/sync.mjs status` | Git durumu, hedef ve bu kopyada çalışan izleyicinin işlem numarası. |
| `node tools/sync.mjs init` | Hesabı, kökü, geçmişi, testleri ve hedefi denetler. Depo yoksa herkese açık oluşturur. Var olan deponun görünürlüğünü değiştirmez. Yeni dalın ilk gönderimini de yapar. |
| `node tools/sync.mjs sync` | Tek kontrol yapar. Temiz dal yalnız gerideyse hızlı ileri alır, yalnız ilerideyse yerel testleri çalıştırıp sınanan SHA’yı gönderir ve uzak SHA’yı kontrol eder. |
| `node tools/sync.mjs watch` | Ayrı terminalde hemen başlar. Her kontrolden 60 saniye sonra yenisini çalıştırır. Windows paketinde `Izle.cmd` aynı işi yapar. |
| `node tools/sync.mjs stop` | Çalışan izleyicinin sonraki denetimden önce kapanmasını ister. Açık terminalde Ctrl+C ile de durdurabilirsin. |
| `node tools/sync.mjs pages` | Temiz ve uzakla eşit `main` üzerinde test, Actions kaynağı, HTTPS ve site adresi kontrollerini yapar. Yayın yoksa kurar. Farklı bir ayarı değiştirmez. |

İzleyici terminal kapanırsa durur. Bilgisayar açılınca kendiliğinden başlamaz. Yeni oturumda durumuna bak. Sürekli terminal kullanılamıyorsa başta ve her tamamlanan işin sonunda tek seferlik eşitleme yap. Kilit her çalışma kopyasının Git dizinindedir. Bu makinede başlatılan arka plan oturumunun kayıtları `.git/sofra-watch.log` ve `.git/sofra-watch.err` dosyalarındadır.

**Paylaşılan birim commit’tir.** İzleyici dosya eklemez, commit oluşturmaz. Editörde kaydedilmemiş yazı, çalışma ağacındaki taslak, sohbet ve cihazdaki oyun kaydı paylaşılmaz. Dalda oluşturduğun tüm yerel commit’ler temiz ağaçta gönderilebilir. Gizli dosyaları ve araştırma arşivini dışarıda tut.

## Ayrı işler ve sorun giderme

- Ortak `main` güncelse `git switch -c codex/desktop-konu` ile bir dal aç. Diğer ortamda `codex/cloud-konu` veya `codex/feature-konu` kullan. İlk gönderim için `init`, sonrasında o dal için `sync` ya da `watch` çalıştır. İncelemeyi pull request üzerinden yap. İzlenen dal değişirse izleyici durur.
- Yerel değişiklikler varken uzak dal alınabilir ama çalışma ağacına uygulanmaz. Geçici ağ hatasında izleyici yeniden dener. Tek seferlik komut hatayı bildirir. Yetki, test veya ayrışma hatasında nedeni incele.
- Ayrışmada `git fetch origin`, `git status -sb` ve `git log --oneline --graph --all -20` ile iki tarafı karşılaştır. Geçmişleri ayrı dallarda koru. Force push, hard reset ve otomatik çakışma çözümü kullanma.
- GitHub bir iş akışı değişikliğini yetki nedeniyle reddederse aynı hesaba ait yetkili Git bağlantısını kullan. CLI oturumunda gerekirse `gh auth refresh --hostname github.com --scopes workflow` ile tarayıcıdan doğrula. Genel Git ayarlarına erişim anahtarı yazma.

## Yayını doğrulama

[İş akışı](.github/workflows/pages.yml) ana dala gelen gönderimlerde ve pull request’lerde oyunu yeniden derler. Çıktı farkı, test hatası veya tarayıcı hatası yayını engeller. Ana dalda iki yerel Git kopyasıyla izleyici testi de çalışır. Yalnız başarılı ana dal işi `index.html`, `app.webmanifest`, `sw.js`, `simge192.png` ve `simge512.png` dosyalarını yayımlar. Gerekirse aynı işi `gh workflow run pages.yml --ref main` ile yeniden başlat.

```sh
git rev-parse HEAD
gh api repos/merogith/yaprakdokumu/commits/main --jq .sha
gh run list --workflow pages.yml --branch main --limit 3
gh api repos/merogith/yaprakdokumu/pages --jq "[.build_type,.https_enforced,.html_url]"
python tools/check_ui.py --live
```

İki SHA eşit olmalı. Doğru çalışmanın hem test hem yayın işi bittikten sonra canlı testi yap. Bu test gerçek adresteki dosyaları yerel sürümle karşılaştırır ve izole tarayıcıda bağlantıyı keserek oyunu sürdürür. Hata varsa `gh run view ÇALIŞMA_NUMARASI --log-failed` ile nedeni araştır.
