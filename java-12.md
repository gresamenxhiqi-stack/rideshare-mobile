# RideShare - Java 12

## Çfarë u forcua

Përforcova veprimin ekzistues `PATCH /api/udhetimet/[id]/kerkesa`; nuk shtova një rrugë tjetër shkrimi.

- Sesioni përcakton përdoruesin. Vetëm profili me rolin `shofer` mund të provojë veprimin, dhe databaza verifikon që ai zotëron udhëtimin.
- ID-ja e kërkesës validohet si UUID dhe veprimi pranohet vetëm për `prano` ose `refuzo`. Roli, pronari dhe numri i vendeve nga klienti nuk përdoren.
- Pranimi ul vendet vetëm kur kërkesa është ende në pritje dhe ka vend. Përditësimi i udhëtimit dhe statusit kryhet në një deklaratë SQL; kushtet dhe bllokimi i rreshtit të kërkesës lejojnë vetëm një fitues për vendin e fundit. Gabimi ose mungesa e rreshtit të ndryshuar nuk raportohet si sukses.
- Përsëritja e ID-së së trajtuar nuk ul vende të tjera. Refuzimi nuk konsumon vend.
- UI-ja shfaq përgjigjen e serverit për gabimet e validimit/autorizimit, në vend që t’i paraqesë si problem rrjeti.
- `schema-java12.sql` siguron kufizimin `vende >= 0`; ai e shmang dublimin nëse skema bazë e ka tashmë.

Ekzekuto `schema-java12.sql` në Neon pas `schema-java11.sql`.

## Provat

Provat me sesione reale dhe Neon nuk u ekzekutuan në këtë mjedis; plotëso vëzhgimet pas provës në projekt. Mos i shëno parashikimet si rezultate reale.

### 1. Pranim i vlefshëm dhe përsëritje

- **Pritet:** Me 2 vende dhe një kërkesë në pritje, shoferi pronar pranon një herë; statusi bëhet `e_pranuar` dhe vendet bëhen 1.
- **Pritet në përsëritje:** Kërkesa refuzohet si e trajtuar dhe vendet mbeten 1.
- **Vëzhgimi real:** Nuk u ekzekutua në këtë sesion.

### 2. Refuzim nga serveri

- **Provo:** ID me format të pavlefshëm si shofer pronar; pastaj veprim me sesion udhëtari dhe si shofer jo-pronar.
- **Pritet:** ID-ja e pavlefshme kthen 400; udhëtari dhe shoferi jo-pronar marrin 403. Asnjë status apo vend nuk ndryshon.
- **Vëzhgimi real:** Nuk u ekzekutua në këtë sesion.

### 3. Gara për vendin e fundit

- **Provo:** Vendos 1 vend dhe dy kërkesa të ndryshme në pritje. Nisi dy kërkesa `PATCH` njëkohësisht si shoferi pronar, p.sh. me `Promise.all`, dhe kontrollo Network për mbivendosje.
- **Pritet:** Një përgjigje pranohet; tjetra merr 409. Gjendja përfundimtare ka 0 vende dhe vetëm një kërkesë të pranuar. Provo edhe rendin e kundërt.
- **Vëzhgimi real:** Nuk u ekzekutua në këtë sesion.

## Verifikimi

`npm run build` kaloi në këtë sesion; përfshiu kompilimin e Next.js dhe kontrollin e tipeve.
Nuk u paraqitën prova të databazës, të sesioneve ose të garës si të kryera pa qasje te Neon dhe llogaritë testuese.

## Ndihma nga AI

Përdora AI për të përforcuar API-në ekzistuese, kufizimin e vendeve dhe këtë raport. Provat manuale mbeten për t'u kryer me të dhëna fiktive në projekt.
