# Test Kitchen

TMMi Level 2 süreç alanlarını öğreten, tek kişilik web tabanlı kanıt sınıflandırma oyunu (**SENG 440**).

Oyuncu bir şef olarak tek bir kurgusal yazılım şirketinin kayıtlarını inceler; uygun kanıtları burgere ekler, yetersizleri eksik bilgisini seçerek ocağa gönderir, ilgisizleri çöpe atar, hedef derecesini değerlendirir ve müşterinin itirazına kanıtla cevap verir.

## Öğrenme Akışı

1. **Ana Menü (`MainMenuPage`):** Yeni oturum başlatma veya `localStorage` üzerinden kaldığı yerden devam etme.
2. **Nasıl Oynanır & Şirket Dosyası (`HowToPlayPage`, `CompanyDossierPage`):** 5 adımlı sipariş döngüsü, 3 sınıflandırma alanı, Chef's Choice ipuçları, olay özeti ve K1/K2/K3 süreç alanları rehberi.
3. **8 Soruluk Ön Test (`AssessmentPage`):** LO1–LO3 öğrenme hedeflerine göre başlangıç ölçümü (cevaplar test sırasında gösterilmez).
4. **Oyun Ekranı (`GameScreen`):** 6 sipariş, 20 kanıt kartı, 3 Chef's Choice ipucu hakkı, anlık uzman geri bildirimi.
5. **8 Soruluk Son Test (`AssessmentPage`):** Oyun sonrası öğrenme kazanımı ölçümü.
6. **Sonuç Ekranı (`ResultsPage`):** Toplam oyun puanı, K1/K2/K3 ünite bazlı performans, ön/son test farkı, anonim pilot çıktısı (JSON indir / CSV & JSON kopyala) ve baştan başlatma.

## Çalıştırma

```bash
npm install
npm run dev      # geliştirme sunucusu -> http://localhost:5173/burger/
npm run build    # type-check + production build (dist/)
npm run lint     # oxlint kontrolü
npm test         # Vitest unit + E2E testleri
npm run answer-key # eğitmen cevap anahtarını docs/answer-key.md olarak yeniden üretir
```

* Tasarım sistemi önizlemesi için geliştirme sunucusunda `/?ui-kit` adresini açabilirsiniz (`http://localhost:5173/burger/?ui-kit`).

## Klasörler

| Klasör | Sahibi |
|---|---|
| `src/ui` | Göksu: oyun arayüzü, ortak bileşenler, tasarım token'ları ve görseller |
| `src/game`, `src/data/orders` | Zeynep: oyun motoru, içerik şeması (K1 Göksu, K2 Zeynep, K3 Mert içerik sahipliği) |
| `src/pages`, `src/storage` | Mert: ana menü, rehber/dosya, ön/son test, sonuç ekranı, `localStorage` kayıt/devam, pilot çıktısı ve E2E testler |
| `src/types` | Ortak tipler (`GameEngine`, `GameState`, `OrderContent`) |

## Kayıt/Devam ve Anonim Pilot Çıktısı

* Tüm ilerleme (ön/son test cevapları, sipariş aksiyonları, adım süreleri ve ünite sonuçları) tarayıcı `localStorage` içinde `test-kitchen.session.v1` anahtarıyla saklanır; sayfa yenilendiğinde oyuncu kaldığı yerden devam eder.
* Sonuç ekranından indirilen/kopyalanan pilot çıktısı **tamamen anonimdir** (`tk-xxxxxxxx` rastgele oturum kimliği kullanır; ad, e-posta veya kişisel veri içermez).

## GitHub Pages Yayını

* `vite.config.ts` içinde `base: '/burger/'` tanımlıdır.
* `.github/workflows/deploy.yml` iş akışı her PR'da `lint`, `test` ve `build` çalıştırır; `main`'e merge edildiğinde `dist/` klasörünü otomatik olarak GitHub Pages'e yayınlar (repo ayarlarında **Settings → Pages → Source: GitHub Actions** seçili olmalıdır).

Katkı kuralları için [CONTRIBUTING.md](CONTRIBUTING.md).
