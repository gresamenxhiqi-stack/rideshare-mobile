# RideShare — Java 15

## Çfarë ndërtova

Përgatita një faqe të shkurtër demonstrimi te `/java-15-demo`, e lidhur me
udhëtimin real, kërkesën dhe panelin e shoferit. Demoja përmbledh problemin,
rrjedhën dhe rezultatin pa krijuar një rrugë të re rezervimi. Java 15 ruan
projektin, raportin dhe provat e javëve të mëparshme si një version të gatshëm
demoje.

## Provat që bëra

### Prova 1: Demoja ka një fillim, veprim dhe rezultat të qartë.

Hapat: `/java-15-demo` → “Hap udhëtimin e demonstrimit” → `/udhetimi/1` →
“Kërko vend” → ekrani i kërkesës. Pritja është një hap i dukshëm, një veprim
vetëm dhe një ndryshim në status pas pranimit. Rezultati real lokal do të
verifikohet me Neon dhe OAuth; pa konfigurim real, faqja dhe komponentët
ndërtohen por procesi me dy llogari nuk pretendohen si i kryer.

### Prova 2: Mund të shpjegoj kontributin tim pa lexuar kodin e AI-së.

Hapat: shpjegova listën, sesionin, autorizimin dhe pamjen e dy sesioneve.
Pritja është që të dalloj ndryshimin midis identitetit, rolit dhe pronësisë,
dhe të tregoj se prania e serverit mbron pranimin. Rezultati është që unë
provoj e shpjegoj rrjedhën nga
`src/app/page.tsx`, `src/app/udhetimi/[id]/kerkesa/page.tsx`,
`src/app/api/udhetimet/[id]/kerkesa/route.ts` dhe
`src/lib/pranimi.ts`.

### Prova 3: Raporti përmban linkun e demos dhe kufizimet e njohura.

Hapat: shtova këtë raport, `README` dhe `/java-15-demo`. Pritja është të ketë
një lidhje të riproduktueshme dhe një listë të kufizimeve pa pretendime të
rreme. Rezultati real: demoja lokale është e disponueshme pas nisjes me
`npm run dev` ose `npm run start`; një URL publike Vercel kërkon kredenciale
dhe një deployment real.

## Ku gjendet puna

Skedarët kryesorë:

- `src/app/java-15-demo/page.tsx`
- `src/app/page.tsx`
- `src/app/udhetimi/[id]/kerkesa/page.tsx`
- `src/app/api/udhetimet/[id]/kerkesa/route.ts`
- `src/lib/pranimi.ts`
- `tests/pranim.test.mjs`
- `java-15.md`

Repository: https://github.com/gresamenxhiqi-stack/rideshare-mobile

Demo lokale: `http://localhost:3000/java-15-demo`

## Çfarë mbetet për përmirësim

Demoja me dy llogari reale dhe URL-ja publike Vercel nuk u verifikuan pa
OAuth, Neon dhe kredenciale Vercel. Hapi i ardhshëm është të vendosen
variablat privatë, të publikohet deployment-i dhe të provohet prania e një
udhëtari dhe një shoferi në sesione të veçanta, pastaj të bëhet një
screenshot i statusit dhe i vendeve.

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)

Përdora AI për të organizuar strukturën e demonstrimit, raportin dhe lidhjet.
Kontrollova vetë se demoja lidhet me rrugët ekzistuese, build-i kalon dhe
kufizimet nuk paraqiten si prova të kryera.
