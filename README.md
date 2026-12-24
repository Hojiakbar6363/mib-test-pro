# MIB TEST PRO

Huquqiy ta’lim va imtihonga tayyorgarlik uchun PWA (React + Vite).
Mustaqil o‘quv ilovasi — Majburiy ijro byurosining rasmiy mahsuloti emas.

> Ichida “Sud hujjatlari va boshqa organlar hujjatlarini ijro etish to‘g‘risida”gi Qonun matni,
> 42 ta test va 14 ta yozma savol bor. **Matn eski tahrir** (masalan, 33¹-modda yo‘q).
> Imtihondan oldin lex.uz dagi amaldagi tahrir bilan solishtiring.

## Onlayn versiya
https://hojiakbar6363.github.io/mib-test-pro/ — Chrome’da oching va “Bosh ekranga qo‘shish”ni tanlang.

## Android ilova (APK)
`MIB TEST PRO.apk` faylini telefonga yuklab, oching. So‘ralsa, “Noma’lum manbalardan o‘rnatish”ga
ruxsat bering. Android 7.0 va undan yuqori. Internet shart emas.
Qayta yig‘ish: `android/build-apk.sh` (ichidagi izohga qarang). Yangilanish eski ilova ustiga
o‘rnatilishi uchun `android/release.keystore` faylini saqlang.

## A) Telefonga o‘rnatish (kompyuterda dasturlash shart emas)
Avval B bo‘limidagi `npm install` va `npm run build` ni bajaring: `dist` papkasi paydo bo‘ladi. Uni HTTPS hostingga joylash kerak.
1. https://app.netlify.com/drop sahifasini oching (bepul; sayt saqlanib qolishi uchun ro‘yxatdan o‘ting).
2. `dist` papkasini sahifaga sudrab tashlang.
3. Berilgan `https://...netlify.app` manzilini Android’da **Chrome** orqali oching.
4. ⋮ menyu → **Ilovani o‘rnatish** / **Bosh ekranga qo‘shish** (yoki ilovadagi "Telefonga o‘rnatish" tugmasi).

`dist/index.html` faylini ikki marta bosib ochsangiz ishlamaydi — server kerak.

## B) Kompyuterda ishga tushirish
Node.js 22 LTS (yoki 20.19+) o‘rnating: https://nodejs.org

    npm install
    npm run dev        # http://localhost:5173
    npm test           # asosiy mantiq sinovlari
    npm run build      # dist/ papkasini yangilaydi
    npm run preview    # yig‘ilgan versiyani tekshirish

Telefonda ko‘rish (bir xil Wi-Fi): `npm run dev -- --host`, chiqqan "Network" manzilini oching.
(Bu rejimda HTTP bo‘lgani uchun o‘rnatish va oflayn ishlash yo‘q.)

## Fayllar tuzilmasi
Fayllarni bittadan yuklab olsangiz, `mib-test-pro` papkasi ichida quyidagicha joylashtiring.
Fayl nomlarini o‘zgartirmang (katta-kichik harflar muhim).

**(asosiy papka)**
- `.env.example`
- `.gitignore`
- `README.md`
- `index.html`
- `package-lock.json`
- `package.json`
- `vite.config.js`

**public/icons**
- `apple-touch-icon.png`
- `icon-192.png`
- `icon-512.png`
- `maskable-512.png`

**src**
- `App.jsx`
- `config.js`
- `main.jsx`
- `styles.css`

**src/components**
- `Icons.jsx`
- `Layout.jsx`
- `PdfViewer.jsx`
- `QuestionForm.jsx`
- `Quiz.jsx`
- `ui.jsx`

**src/data**
- `laws.js`
- `lawQuestions.js`

**src/data/laws**
- `ijro-togrisida.txt`

**android**
- `AndroidManifest.xml`
- `build-apk.sh`

**android/res/values**
- `styles.xml`

**android/res/mipmap-xxxhdpi**
- `ic_launcher.png` (`public/icons/icon-192.png` nusxasi)

**android/src/uz/mibtestpro/app**
- `MainActivity.java`


**src/pages**
- `Articles.jsx`
- `Home.jsx`
- `Laws.jsx`
- `Mistakes.jsx`
- `Results.jsx`
- `Test.jsx`
- `Upload.jsx`
- `Written.jsx`
- `useDocuments.js`

**src/services**
- `documents.js`
- `grading.js`
- `importFile.js`
- `pdf.js`
- `questions.js`
- `stats.js`
- `store.js`

**src/utils**
- `articles.js`
- `text.js`
- `validate.js`

**tests**
- `core.test.js`

`node_modules` va `dist` papkalari `npm install` va `npm run build` buyruqlarida o‘zi yaratiladi.

## Haqiqiy savollarni qo‘shish
- Ilovada: **PDF yuklash → Savollar bazasi** (JSON; shablon o‘sha yerda), yoki
- **Moddalarni o‘rganish → modda → Shu moddadan savol tuzish**.

`correct` — to‘g‘ri variant tartibi: 0=A, 1=B, 2=C, 3=D.

Ilovada qo‘shilgan savollar faqat **shu telefonda** turadi. Hammaga tarqatish uchun ularni
`src/data/` ga qo‘shib qayta yig‘ing yoki server ulang.

## Cheklovlar
- Ma’lumotlar telefon brauzerida saqlanadi: brauzer ma’lumoti tozalansa, o‘chadi.
- Skanerlangan (rasm ko‘rinishidagi) PDF’dan matn olinmaydi.
- PDF’dan ajratilgan matnda qator bo‘linishi yoki ustki raqamli moddalar (12¹) buzilishi mumkin —
  asl PDF bilan solishtiring. TXT matni o‘zgarmaydi.
- "MIBga tegishli" saralash kalit so‘zlarga asoslangan, yakuniy tekshiruv sizda.
- Yozma javob tekshiruvi kalit so‘zlarni qidiradi, ma’noni baholamaydi.

## Server va AI (keyingi bosqich)
`.env` faylida `VITE_API_URL` bering. Ilova `POST {API_URL}/grade` ga
`{answer, question, modelAnswer, source}` yuboradi va `{score, comment}` kutadi.
AI kaliti **faqat serverda** turadi. Ma’lumotlar bazasiga o‘tishda `src/services/` qatlami almashtiriladi.
