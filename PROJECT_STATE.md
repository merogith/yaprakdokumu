# Proje durumu · 17 Aralık 2026

**Çarşamba Sofrası** özgün komşuların birlikte dizi izlediği, altı kişilik masa düzenine ve iki seçenekli kararlara dayalı bir tarayıcı oyunudur. [Oyunu aç](https://merogith.github.io/yaprakdokumu/) · [Ana depo](https://github.com/merogith/yaprakdokumu) · [Yayın geçmişi](https://github.com/merogith/yaprakdokumu/actions/workflows/pages.yml)

## Devralınan sürüm

Git geçmişi `d210d2a` ve `52bc2d2` ile başlar. İlk masaüstü kurulumunda karakterler, kartlar, öykü, sayısal denge ve portreler korundu. 24 akşam, 24 yetişkin, 66 başlangıç bağı, 192 kart, 384 seçenek, üç final ve cihaz içi kayıt var. Yayın kaynağı GitHub Actions, geliştirme dalı `main`.

## Doğrulananlar

| Kontrol | Sonuç |
| --- | --- |
| İçerik ve model | Akşam başına 60 farklı halka düzeni, 128 otomatik kampanya, 24 konuşmacı ve ileride geri dönen 16 karar kontrol edildi. |
| Kayıt | Üç final kayıttan açıldı. Geçersiz veri yedeklendi. Yedekleme engellendiğinde önceki veri korundu. |
| Tarayıcı | 320, 390 ve 1280 piksel genişliklerinde hazırlık, karar, ileri sarma ve çevrimdışı yeniden yükleme geçti. Dar ekranda kampanya boyunca yatay taşma görülmedi. |
| Yayın | [526daca çalışması](https://github.com/merogith/yaprakdokumu/actions/runs/50034185505) başarılı. Canlı HTTPS yanıtları 200. Beş dosya yerel derlemeyle aynı. İlk yayındaki iki karar sürüm geçişinden sonra çevrimdışı açıldı. |
| Git | İkinci izleyici engellendi. Bağlantı kesilmesi, bekleyen taslak, ayrışma ve eski derleme senaryoları iki yerel kopyada doğrulandı. İzleyici `83565df` commit’ini GitHub’a kendisi gönderdi. |

İzleyici durumu makineye ve açık terminale bağlıdır. Her oturumda `node tools/sync.mjs status` ile doğrula. Canlı yayının güncel olup olmadığını son çalışmanın sonucundan ve `python tools/check_ui.py --live` ile kontrol et.

## Sınırlar ve sıradaki iş

Fiziksel Android ve iPhone kurulumu ile gerçek oyuncu testi bekliyor. Otomatik strateji her akşamı geçebiliyor. Bu sonuç yeni oyuncular için zorluğu ölçmez. Tarayıcı verileri temizlenirse oyun kaydı da silinir. Cihazlar arası kayıt aktarımı yoktur. Dizi bağlantıları internet gerektirir.

[Oynanış](GAME_DESIGN.md) · [Kod ve veri yapıları](ARCHITECTURE.md) · [Kurulum](GITHUB.md) · [Değişiklikler](CHANGELOG.md) · [Öncelikler](TODO.md) · [Yol haritası](ROADMAP.md)
