# RideShare — Java 14

## Çfarë ndërtova

Shtova prova të automatizuara për logjikën e pranimit dhe autorizimit, një skript `npm test`, GitHub Actions për `npm ci` + `npm test` + `npm run build`, dhe udhëzime Java 14 në README. Nga Java 13 u ruajt ndryshimi i kufizuar i performancës dhe u shtua një funksion i ndarë për llogaritjen e vendit dhe kontrollin e pronësisë.

## Prova 1 — Testet dhe ndërtimi

Skedari i testit është `tests/pranim.test.mjs`. Komanda është `npm test`. Node dhe npm: Node 24.15.0, npm 11.12.1.

| Rasti | Gjendja dhe veprimi | Pritshmëria | Rezultati real pas rileximit | Niveli i provës |
| --- | --- | --- | --- | --- |
| 1 · Pranimi i vlefshëm | Shofer pronar, 1 vend, K2 në pritje, veprimi `prano` | Status `e_pranuar`, vende `0` | Kaloi; 1 vend u ul në 0 | Automatik, të dhëna fiktive |
| 2 · Vendi i fundit është zënë | 0 vende, kërkesë në pritje, veprimi `prano` | Konflikt pa ndryshim vendesh | Kaloi; gabimi `pa_vende`, vende `0` | Automatik, të dhëna fiktive |
| 3 · Shoferi tjetër nuk ka leje | Shofer jo-pronar dhe roli udhëtari | Nuk autorizohet, statusi i kërkesës nuk ndryshon | Kaloi; të dyja provat e autorizimit kthejnë `false` | Automatik, të dhëna fiktive |

Testi i parë për rregullsinë fillimisht u ndal nga një gabim tipi në test (`rezultati` kundrejt `rezultat`). Pas korrigjimit, të tre testet kaluan. Më pas provoi një gabim të përkohshëm në funksion: vendi u la i pandryshuar pas pranimit. Testi 1 kapi gabimin dhe doli `1 !== 0`; ritestimi pas rikthimit të zbritjes `vende - 1` kaloi të 3/3 testet.

Kontrollova versionin para publikimit me `npm test` dhe `npm run build`; të dyja kaluan lokalisht. Ekzekutimi i parë i GitHub Actions e zbuloi një skedar që mungonte nga commit-i publik: `src/lib/lejet.ts`; pasi u rikthye projekti i plotë dhe u ekzekutuan testet/build-i, `npm test` kaloi 3/3 dhe `npm run build` kaloi në Next.js 15.5.27. GitHub Actions është shtuar te `.github/workflows/kontrolli.yml` dhe ekzekuton `npm ci`, `npm test` dhe `npm run build` në Node 24.

`npm run build` kaloi, duke përfshirë tipizimin dhe një build prodhimi Next.js. Gabimet e parë të testit nuk u dorëzuan.

## Prova 2 — Demonstrimi publik

Vercel nuk u publikua në këtë sesion, sepse nuk kishte kredenciale/autorizim Vercel të disponueshëm lokalisht. Demoja publike mbetet pa adresë të verifikuar.

Provat me dy sesione, Artën dhe Dritonin, nuk u kryen në një URL të publikuar. Kodi i serverit ruan kontrollin atomik në SQL për pronarin, rolin, vendet dhe ripërsëritjen e statusit.

## Prova 3 — Udhëzimet në README

Rruga e projektit është rrënja e repository-t. Instalimi dhe ndërtimi:

```bash
npm ci
npm test
npm run build
npm run dev
```

Versioni i paketës është në `package.json` dhe `package-lock.json`. Variablat privatë janë emërtuar pa vlera: `DATABASE_URL`, `GITHUB_ID`, `GITHUB_SECRET`, `NEXTAUTH_SECRET`. `.env.local` dhe `.env` nuk u shtuan në Git.

## Kufizimet dhe hapi i ardhshëm

Nuk u verifikua publikimi në Vercel dhe nuk u krye demonstrimi real në telefon me dy llogari. Hapi i ardhshëm është të vendosen variablat në Vercel, të lidhet repository-i, të krahasohet commit-i i deployment-it me commit-in e testuar dhe të provohet pranimi nga sesione të veçanta për Artën dhe Dritonin.

## Përdorimi i AI

Përdora AI për të shtuar funksionin e testueshëm, testet, GitHub Actions, udhëzimet dhe raportin. Kontrollova vetë testimin, build-in, ndryshimet e ndara dhe kufizimet e databazës/publikimit.
