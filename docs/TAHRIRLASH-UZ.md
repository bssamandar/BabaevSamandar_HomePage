# Saytni tahrirlash bo‘yicha qisqa qo‘llanma (O‘zbekcha)

Sayt uch tilda ishlaydi: **ingliz (EN), o‘zbek (UZ), rus (RU)**. Har bir sahifaning yuqori o‘ng
burchagida til almashtirgich bor.

## 1. Brauzer orqali tahrirlash (eng oson yo‘l)

1. GitHub’da shaxsiy kirish tokenini yarating: **Settings → Developer settings → Personal access
   tokens → Fine-grained tokens → Generate new token**. Faqat ushbu sayt repozitoriyasini tanlang,
   **Contents: Read and write** ruxsatini bering. Tokenni hech kimga bermang.
2. `https://<sayt-manzili>/admin/` sahifasini oching → **Sign In Using Access Token** → tokenni kiriting.
3. Endi forma orqali tahrirlashingiz mumkin:
   - **Photo events** — yangi tadbir qo‘shish, rasm yuklash (_Images_ ro‘yxatiga), rasmni o‘chirish
     (ro‘yxatdan olib tashlang), tadbirni butunlay o‘chirish (⋮ → _Delete_).
     Yuklangan rasmlar avtomatik WebP formatiga o‘tkaziladi, kichraytiriladi va GPS/kamera
     ma’lumotlari o‘chiriladi.
   - **Academic records** — nashrlar, yangiliklar, ma’ruzalar, mukofotlar, ilmiy safarlar, loyihalar.
   - **Pages** — profil, tarjimai hol, tadqiqotlar, o‘qitish, talabalar, CV, sayt sozlamalari.
4. **Save** tugmasi bosilgach, o‘zgarish GitHub’ga saqlanadi va sayt bir necha daqiqada avtomatik yangilanadi.

Har bir matn maydonida uchta til bor: **English**, **O‘zbekcha**, **Русский**. Biror til bo‘sh
qolsa, inglizcha matn ko‘rsatiladi.

**“Hide on the live site (draft)”** belgisi qo‘yilgan yozuv saytda ko‘rinmaydi (qoralama).
Hozircha saytda `[SAMPLE]` deb belgilangan namunaviy yozuvlar bor — ular faqat qoralama, haqiqiy
ma’lumot bilan almashtiring yoki o‘chiring.

## 2. GitHub sahifasida qo‘lda tahrirlash

Barcha ma’lumotlar oddiy JSON fayllarda:

| Nima                                        | Fayl                                                         |
| ------------------------------------------- | ------------------------------------------------------------ |
| Profil, aloqa, ilmiy profil havolalari      | `src/data/profile.json`                                      |
| Nashrlar                                    | `src/data/publications.json`                                 |
| Yangiliklar                                 | `src/data/news.json`                                         |
| Tarjimai hol                                | `src/data/biography.json`                                    |
| Tadqiqotlar                                 | `src/data/research.json`                                     |
| O‘quv kurslari                              | `src/data/teaching.json`                                     |
| Ma’ruzalar, mukofotlar, safarlar, loyihalar | `talks.json`, `awards.json`, `visits.json`, `projects.json`  |
| Fotosurat tadbirlari                        | `src/content/photos/<tadbir>.json`                           |
| Rasmlar                                     | `public/photos/<yil>/<tadbir>/`                              |
| CV (PDF)                                    | `public/documents/cv.pdf` + `src/data/site.json` → `"cvPdf"` |

Faylni GitHub’da oching → ✏️ (Edit) → o‘zgartiring → **Commit changes**. Sayt avtomatik yangilanadi.

Tarjima qilinadigan matn shunday yoziladi:

```json
"title": { "en": "Numerical Analysis", "uz": "Sonli tahlil", "ru": "Численный анализ" }
```

Batafsil (ingliz tilida, misollar bilan): [MAINTENANCE.md](MAINTENANCE.md).
