# Blue Sky — MIAT Loyalty App (Prototype)

MIAT-ын Blue Sky гишүүнчлэлийн аппын **туршилтын загвар**. Бүх өгөгдөл mock. API холбох хэсэг бэлэн үлдсэн.

## Утсанд суулгах
1. GitHub Pages хаягийг утсан дээрээ нээнэ.
2. **iPhone (Safari):** Share → *Add to Home Screen*
3. **Android (Chrome):** ⋮ цэс → *Install app* / *Add to Home screen*

## Бүтэц
| Файл | Тайлбар |
|---|---|
| `index.html` | Бүтэн апп (нэг файл, фонт, icon суусан, офлайн ажиллана) |
| `manifest.webmanifest`, `sw.js`, `icons/` | PWA: home screen-д суулгах, офлайн кэш |
| `src/template.html` | Засварлах эх код |
| `src/build.py` | `template.html` → `index.html` угсрах скрипт (Phosphor icon, Manrope фонтыг subset хийж суулгана) |

## MIAT API холбох
`index.html` доторх `CONFIG` болон `API` давхаргыг харна уу:
- `CONFIG.USE_MOCK = false`
- `CONFIG.BASE_URL`, `CONFIG.BOOKING_URL`, `CONFIG.API_KEY`-г бодит утгаар солих
- `TODO:` тэмдэглэгээтэй 11 endpoint: нэвтрэлт, гишүүн, гүйлгээ, миль нэхэмжлэх, шагнал, нислэг хайх, захиалга, төлбөр, check-in

## Шинэчлэх
`src/template.html`-ийг засаад:
```bash
npm i @phosphor-icons/web@2 @fontsource-variable/manrope --prefix /tmp/deps
pip install fonttools brotli
python3 src/build.py index.html
```
Дараа нь `sw.js` доторх `VERSION`-ийг ахиулна.
