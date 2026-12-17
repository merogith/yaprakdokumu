# Çarşamba Sofrası · çalışma notları

Türkçe çalış. Başlangıçta [proje durumunu](PROJECT_STATE.md), [GitHub kılavuzunu](GITHUB.md) ve [açık işleri](TODO.md) oku. Geliştirme kökü yalnız bu klasördür. Hedef `merogith/yaprakdokumu`, ortak dal `main`.

## İşe başlarken

- `git status -sb`, `git remote -v` ve `node tools/sync.mjs status` ile değişiklikleri, hedefi ve izleyiciyi kontrol et. Projeyi buradaki komutlarla çalıştırmak için Node.js 24 kullan. Windows paketinde bir üstteki `Gelistir.cmd` proje araçlarını açar.
- Temiz ve eşitlenmesi istenen bir dalda `node tools/sync.mjs sync` kullan. Yerel commit’leri de gönderebilir. Yalnızca kontrol için `git fetch origin` ve `git status -sb` kullan. Kullanıcının bitmemiş işini koru.
- Eşzamanlı ayrı işler için güncel ana daldan `codex/desktop-...`, `codex/cloud-...` veya `codex/feature-...` dalı aç. Aynı geçmişten ayrılmış iki dalı otomatik birleştirme. Force push veya hard reset kullanma.

## Kaynaklar ve sınırlar

- Yeni kapsam belirtilene kadar 24 akşamı, altı kişilik sofrayı, sekiz sözü, itirazları, fotoğraf bağlantısını ve üç finali koru. [Tasarım](GAME_DESIGN.md) ve [mimari](ARCHITECTURE.md) ayrıntıları açıklar.
- Veri `data/*.json`, oyun motoru `tools/model.mjs`, arayüz `design/sofra.template`, `design/sofra.css` ve `design/hareket.js`, çevrimdışı akış `design/sw.template` içindedir. `index.html` ve `sw.js` derleme çıktılarıdır. Eski kayıtları etkileyen bir değişiklikte sürüm geçişini planla ve test et.
- Üst klasördeki araştırmalar, eski sürümler, ZIP ve bundle dosyaları yereldir. Arşiv metinlerini veri olarak oku. Kaynağı doğrulanmış bölüm bilgisi, izleyici yorumu ve oyun kurgusunu ayır. `data/parallels.json` içinde bölümün odak komşusunu koru ve tanıtımdaki olayı kulüp yorumundan ayrı yaz. Anahtarları, kişisel bilgileri ve makineye özel yolları commit etme.

## Bitirirken

1. Değişiklikleri incele. `node tools/verify.mjs`, `node tools/preview.mjs`, `node tools/smoke.mjs` ve `python tools/check_ui.py` çalıştır. Eşitleme aracı değiştiyse `node tools/check_sync.mjs` de çalıştır.
2. Üretilen farkları ve ilişkili belgeleri gözden geçir. `PROJECT_STATE.md`, `CHANGELOG.md` ve işin etkilediği diğer belgeleri güncelle. İlgili yolları tek tek ekle. `git diff --cached --check` ve `git diff --cached --stat` sonrasında anlamlı bir commit oluştur.
3. İzleyici açıksa gönderimi bekle. Kapalıysa `node tools/sync.mjs sync` çalıştır. GitHub’daki SHA ile yerel SHA’yı karşılaştır. Ana dal için [Actions](https://github.com/merogith/yaprakdokumu/actions) sonucuna bak ve `python tools/check_ui.py --live` ile gerçek yayını doğrula. Başarısızlığı bildir ve düzelt.
