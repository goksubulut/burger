# Nasıl çalışıyoruz

Basit tutuyoruz, sadece birkaç kural var:

**1. `main`'e direkt push yok.** Kendi branch'inde çalış, bitince PR aç. Merge'leri Göksu yapıyor.

**2. Branch adı:** `<tür>/<isim>-<konu>`
örn. `feature/goksu-evidence-cards`, `fix/zeynep-score-bug`, `chore/mert-github-pages`
(tür: `feature`, `fix`, `refactor`, `docs`, `test`, `chore`)

**3. Commit mesajı:** `feat(ui): add evidence card` gibi ([Conventional Commits](https://www.conventionalcommits.org/)). Kafana takılırsa sorun değil, PR başlığı düzgün olsun yeter.

**4. Klasörler:** `src/ui` Göksu, `src/game` + `src/data` Zeynep, `src/pages` + `src/storage` Mert. Başkasının klasörüne dokunman gerekirse bir haber ver.

**5. PR açmadan önce** `npm run build` çalışıyor mu bir bak. PR'da ne yaptığını kısaca yaz, UI ise bir ekran görüntüsü at.

O kadar. Takıldığın yerde sor
