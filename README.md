# RideShare Mobile

Prototip mësimor Next.js për listën e udhëtimeve, detajet, një kërkesë të
simuluar dhe një lexues publik offline. Udhëtimet lexohen nga PostgreSQL në
Neon; lista publike ruhet në service worker kur ka lidhje. Nuk kryhen pagesa
ose rezervime reale.

## Nisja lokale

```bash
npm install
npm run dev
```

Hap adresën që shfaq terminali (zakonisht `http://localhost:3000`). Për lidhjen me Neon, ekzekuto `schema.sql` në Neon SQL Editor dhe vendos lidhjen private në `DATABASE_URL` brenda `.env.local`. Mos e ngarko `.env.local` në GitHub.

## Konfigurimi nga fillimi

1. Kopjo `.env.example` si `.env.local` në të njëjtën dosje me `package.json`.
2. Në Neon hap **Connect**, kopjo connection string-un dhe vendose te
   `DATABASE_URL`. Pastaj ekzekuto në Neon SQL Editor, me këtë rend:
   `schema.sql`, `schema-java05.sql` dhe `schema-java09.sql`.
3. Në GitHub hap **Settings → Developer settings → OAuth Apps → New OAuth
   App** dhe përdor:

   ```text
   Homepage URL: http://localhost:3000
   Authorization callback URL: http://localhost:3000/api/auth/callback/github
   ```

4. Vendos Client ID te `GITHUB_ID` dhe Client Secret te `GITHUB_SECRET`.
   Gjenero një vlerë të re të gjatë për `NEXTAUTH_SECRET`; mos përdor vlerat
   shembull të `.env.example`.
5. Ndale dhe rinise serverin pas çdo ndryshimi në `.env.local`:

   ```bash
   npm run dev
   ```

Nëse faqja kryesore shfaq “Nuk u lidhëm me databazën”, kontrollo fillimisht
`DATABASE_URL` dhe nëse të dy skriptet SQL janë ekzekutuar në të njëjtin
projekt Neon. Nëse hyrja shfaq `OAuthSignin`, kontrollo tre vlerat e
NextAuth dhe callback URL-në e GitHub-it. Këto vlera janë sekrete dhe nuk
duhet të dërgohen në chat ose të publikohen.

Për kontroll të shpejtë hap `/api/health`. Përgjigjja nuk shfaq vlera sekrete;
ajo tregon vetëm nëse konfigurimi ekziston dhe nëse tabela `udhetimet` mund
të lexohet. Java 8 mund të provohet edhe te `/java-08-test`, pa databazë ose
hyrje.

## Java 6 · PWA

Me internet, hap `/` dhe prit që service worker-i të aktivizohet. Lista
publike ruhet në cache-n e shfletuesit dhe mund të lexohet nga
`/offline.html` kur serveri nuk arrihet. Kjo pamje është vetëm për lexim:
paneli, hyrja dhe kërkesat për vende nuk ruhen offline.
Kur lista lexohet drejtpërdrejt nga serveri, udhëtimet me vende të lira kanë
lidhje te prova e kërkesës; nga kopja offline veprimi mbetet i çaktivizuar
sepse vendet mund të jenë vjetruar. Kërkesa aktuale është simulim.

## Java 8 · Sensorët dhe Device APIs

Në faqen e detajeve, përdoruesi mund të shtypë **Përdor vendndodhjen time**
për të kërkuar leje për geolocation. Leja nuk kërkohet gjatë hapjes së faqes.
Nëse refuzohet ose pajisja nuk e mbështet API-në, përdoruesi mund të shkruajë
vetë vendtakimin. Koordinatat nuk shfaqen, ruhen ose dërgohen në server.

## Java 9 · Udhëtimet e preferuara

Pas hyrjes me GitHub, përdoruesi mund të ruajë një udhëtim te të preferuarat.
Gjendja shfaqet menjëherë dhe kthehet mbrapsht nëse serveri refuzon shkrimin.
Preferimet lidhen me ID-në e përdoruesit dhe udhëtimit; çelësi primar i
`preferimet` ndalon rreshtat e përsëritur. Ekzekuto `schema-java09.sql` pas
dy skemave të mëparshme.

Për provën e gabimit para shkrimit, vendos përkohësisht
`JAVA09_FORCE_FAVORITE_FAILURE=true` në `.env.local` dhe rinise serverin.
Provo ruajtjen, verifiko rikthimin e yllit dhe numrit, pastaj hiqe vlerën ose
vendose `false` dhe provo përsëri. Mos e lër aktiv gjatë përdorimit normal.

Raporti dhe lista e provave janë te [java-09.md](./java-09.md).

## Java 10 · Dy ekrane, një gjendje

Pas hyrjes me GitHub, udhëtari mund të dërgojë kërkesën te `/udhetimi/[id]/kerkesa`. Gjendja rilexohet nga serveri çdo 5 sekonda. Shoferi pronar mund ta pranojë kërkesën vetëm për udhëtimin e vet. Pranimi e ndryshon statusin dhe vendet brenda kontrollit të serverit; rikthimi i të njëjtës veprim nuk ul vendet dy herë. Ndërprerja e rrjetit ruan vlerat e fundit dhe shfaq `Po rilidhemi` deri te përgjigjja e suksesshme.

Ekzekuto [schema-java10.sql](./schema-java10.sql) në Neon pas dy skemave të mëparshme. Provat e tri rasteve dhe limitimet reale janë te [java-10.md](./java-10.md).

## Java 11 · Njoftimet brenda aplikacionit

Pas migrimeve të Java 10, ekzekuto [schema-java11.sql](./schema-java11.sql) në Neon. Kur shoferi pronar pranon ose refuzon një kërkesë, serveri ruan statusin dhe krijon një njoftim unik të lidhur me ID-në e asaj kërkese. Udhëtari i sheh përgjigjet te Paneli im; lista rifreskohet çdo 5 sekonda. Hapja e lidhjes lexon kërkesën konkrete dhe e shënon njoftimin përkatës si të lexuar. Njoftimet punojnë pa Web Push dhe pa kërkuar leje të shfletuesit.

Raporti dhe rezultatet e provave janë te [java-11.md](./java-11.md).

## Java 12 · Pranim i vlefshëm dhe vende të sakta

Ekzekuto [schema-java12.sql](./schema-java12.sql) në Neon pas migrimit të Java 11. Veprimi ekzistues i pranimit validohet në server, kontrollon rolin dhe pronësinë, dhe ndryshon statusin e kërkesës bashkë me vendet në një deklaratë atomike. Një kërkesë e përsëritur nuk konsumon vend tjetër dhe dy pranime konkurruese nuk mund të shesin vendin e fundit dy herë.

Raporti dhe rezultatet e provave janë te [java-12.md](./java-12.md).

## Java 2 · Planifikimi dhe skica

Problemi, përdoruesit, tri ekrani, MVP-ja dhe prova e kolegut janë të
dokumentuara te [java-02.md](./java-02.md). Skica është te
[skica.png](./skica.png).

## Java 5 · Hyrja dhe lejet

Migrimi SQL dhe udhëzimet për OAuth/Neon janë te
[schema-java05.sql](./schema-java05.sql). Rezultatet e lejeve dhe kufizimet
duke u testuar manualisht janë te [java-05.md](./java-05.md).

## Java 14 · Testimi dhe publikimi përfundimtar

Java 14 përmban tri teste të thjeshta të llogaritjes dhe autorizimit të
pranimit te `tests/pranim.test.mjs`. Testet përmbajnë rastin e vlefshëm, rastin
kur vendi i fundit është zënë dhe rastin kur shoferi nuk është pronar.

```bash
npm ci
npm test
npm run build
npm run dev
```

Serveri lokal zakonisht hapet te `http://localhost:3000`. GitHub Actions
ekzekuton `npm ci`, `npm test` dhe `npm run build` te
`.github/workflows/kontrolli.yml`. CI dhe Next.js nuk publikojnë automatikisht
në Vercel. Variablat privatë që mund të nevojiten janë `DATABASE_URL`,
`GITHUB_ID`, `GITHUB_SECRET` dhe `NEXTAUTH_SECRET`; nuk duhet të ruhen në
skedarë, kode, test ose raport.

## Java 15 · Demo Day

Faqja e demonstrimit është te `/java-15-demo`. Ajo lidh fillimin e rrjedhës
me listën, kërkesën dhe panelin e shoferit. Raporti final është te
[java-15.md](./java-15.md).
