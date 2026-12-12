# Test Kitchen
TMMi Level 2 süreç alanlarını öğreten, tek kişilik web tabanlı kanıt sınıflandırma oyunu.

## Çalıştırma

```bash
npm install
npm run dev      # geliştirme sunucusu
npm run build    # type-check + production build
npm run lint
npm test
```

## Klasörler

| Klasör | Sahibi |
|---|---|
| `src/ui` | Göksu: oyun arayüzü, ortak component'ler, stiller |
| `src/game`, `src/data/orders` | Zeynep: oyun motoru, içerik |
| `src/pages`, `src/storage` | Mert: menü, testler, sonuç, kayıt |
| `src/types` | Ortak tipler |

Katkı kuralları için [CONTRIBUTING.md](CONTRIBUTING.md).
