# Desktop ve GitHub arasında çalışma

Oyun, farklı makinelerde normal Git commit’leriyle ilerler. Araştırma ve eski tasarımlar bu klasörün dışındadır. Yalnız bu deponun dosyaları gönderilir. Özel erişim anahtarı veya .env kullanılması gerekmez.

## İlk bağlantı

1. Git, Node.js 24 ve GitHub CLI hazır olmalı. `gh auth status` ile github.com üzerindeki etkin hesabın `merogith` olduğunu kontrol et. Oturum yoksa kendi bilgisayarında `gh auth login --hostname github.com --web --git-protocol https` ile giriş yap. Doğrulama bilgilerini sohbete veya dosyalara yazma.
2. ZIP ile gelindiyse önce `node tools/sync.mjs restore` çalıştır. Zaten Git kopyasıysa bu komut durumu gösterir. Git klasörü yoksa komşu `../yaprakdokumu.bundle` içinden geçmişi kurtarır. Düzenlenmiş çalışma dosyalarına yazmaz. Bu yüzden ilk kurulumdan önce paket yapısını koru. Alternatif olarak paketin kökünden `git clone yaprakdokumu.bundle calisma` ile yeni bir dizine geç, orada `git remote set-url origin https://github.com/merogith/yaprakdokumu.git` uygula.
3. `node tools/sync.mjs init` hesap adını ve proje geçmişini kontrol eder. Temiz dalda testleri çalıştırır. Hedef bulunmazsa GitHub CLI ile **herkese açık** `merogith/yaprakdokumu` deposunu oluşturur. Varsa görünürlüğünü değiştirmez. Boş depoya main’i gönderir. Var olan bağımsız geçmişte, yanlış kullanıcıda veya yetki hatasında durur. Yeni bir uzak dal da bu komutla açılabilir. Orijinal çalışma dışındaki dizinleri kapsamaz.
4. `git rev-parse HEAD` çıktısıyla `gh api repos/merogith/yaprakdokumu/commits/main --jq .sha` değerini karşılaştır. Birbirine eşit olduklarında kod GitHub’dadır.
5. Herkese açık oyunu yayımlamak için eşit ve temiz main üzerinde `node tools/sync.mjs pages` çalıştır. Bu adım GitHub Pages yönetim yetkisi ister. Mevcut başka bir yayın kaynağını değiştirmez. `gh api repos/merogith/yaprakdokumu/pages --jq "[.status,.html_url]"` ile durumu kontrol et. Yayın tamamlanınca sayfadaki oyun adını ve simgeleri doğrula. Pages etkinleşince ana dala gelen commit’ler yeniden yayımlanır.

Bilgisayarda Git kimliği tanımlı değilse bu proje için `git config --local user.name merogith` ve `git config --local user.email 78686733+merogith@users.noreply.github.com` kullanılabilir. Kişisel e-postayı yayımlamamak için göndermeden önce commit’lerin yazar bilgilerini kontrol et.

## Birden çok ortam

- İlk gönderimden sonra ikinci bilgisayarda `git clone https://github.com/merogith/yaprakdokumu.git` ile çalış. Mevcut paket varsa onun içinde de `init` kullanılabilir. İki kopyanın ilk ortak commit’i `d210d2a`.
- **Tek seferlik** eşitleme için temiz çalışma ağacında `node tools/sync.mjs sync` çalıştır. Görünür ve yazılabilir bir uzak dal gerekir. Sadece bir taraf ilerlediğinde gönderir veya alır.
- **Sürekli** eşitleme için güvenilen bir depoda ayrı terminalden `node tools/sync.mjs watch` çalıştır. Bağlanan her bilgisayarda ayrı açılır. Çalıştığı sürece ilk kontrolden sonra her 60 saniyede kontrol eder. Temiz ağaçtaki yerel commit’ler testlerden sonra otomatik gönderilir. Uzak commit’ler yalnız hızlı ileri alma ile uygulanır. Çalışma dosyaları değişmişse bekler. Dal değişirse, yetki sorunu olursa, testler başarısız olursa ya da geçmişler ayrışırsa durur. `Ctrl+C` ile sonlandır. Bu işlem masaüstü oturumu açıkken çalışır. Bilgisayar kapandığında veya terminal sonlandığında yeniden başlatmak gerekir.
- Bu yöntem commit edilmemiş dosyaları, editördeki anlık yazıyı, oyun kayıtlarını veya Codex sohbetini eşitlemez. `watch` açıksa o dalda oluşturulan tüm commit’ler gönderileceği için commit kapsamına dikkat et. Sohbet veya bulut görevi sona erdiğinde arka plan sürecinin açık kaldığını varsayma.
- Aynı anda iki farklı iş yürütmek için güncel main’den `git switch -c codex/desktop-<konu>` ve diğer ortamda `git switch -c codex/cloud-<konu>` gibi ayrı dallar aç. İlk gönderim için değişiklikleri commit ettikten sonra `init` çalıştır. Sonra o dalda `sync` veya `watch` kullan. Her dal için GitHub’da pull request ile inceleme ve birleştirme yapılabilir. Bu araç pull request birleştirmez. GitHub web arayüzü, terminal ve Codex aynı uzak depoyu paylaşır.

## Bağlantı ve uyuşmazlıklar

GitHub bağlantısındaki 403, kullanılan entegrasyonun yetkisine bağlı olabilir. Kendi GitHub CLI oturumunda `gh api user --jq .login` ve `gh repo view merogith/yaprakdokumu` ile kontrol et. Hesapta erişim yoksa `init` buna rağmen içeriklerin üzerine yazmaz. Depo oluşturulmuş fakat boşsa kullanıcı tarafından seçilen GitHub entegrasyonunun erişimini de kontrol et.

Çakışmada `git status`, `git fetch origin` ve `git log --oneline --graph --all -20` ile iki tarafı karşılaştır. Farkları incelemeden force-push, hard reset veya otomatik birleştirme yapma. Yerel kayıtlarla uzaktaki kodu kaybetmemek için iki ayrı dalda karşılaştır.
