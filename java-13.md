# RideShare · Java 13

## Pika e nisjes

- Faqja dhe skenari fiktiv: `http://localhost:3000/`, lista publike e RideShare me udhëtimet demonstrative.
- Pajisja ose emulimi, gjerësia, shfletuesi dhe versioni: Chrome 143, emulim Mobile (Lighthouse `form-factor=mobile`); auditimet u nisën lokalisht në këtë mjedis.
- Mënyra e nisjes, profili i rrjetit dhe gjendja e cache-it: `npm run build`, pastaj `npm run start`, rrjet i paracaktuar lokal, cache i pastruar nga Lighthouse para secilit auditim.
- Problemi që pashë dhe çfarë parashikova: Përmbajtja kryesore e faqes, kryesisht titulli hero, u shfaqi si LCP. Dy orbita dekorative dhe vija e CSS-it mund të shtonin punë vizuale pa ndihmuar përmbajtjen kryesore, ndaj parashikova që heqja e tyre dhe kufizimi i hero-s do ta stabilizonte dhe ndriçonte renditjen e përmbajtjes.

## Matjet

Përdor të njëjtën metrikë me të njëjtën njësi dhe kushtet e mësipërme.

| Versioni | Commit | Metrika / njësia | Matja 1 | Matja 2 | Matja 3 | Mediana |
| --- | --- | --- | --- | --- | --- | --- |
| Para | `17f308d9004daf117ac8e91add1b5a3ff` | LCP / s | 1.627 | 1.763 | 1.685 | **1.685 s** |
| Pas | commit-i i kësaj dorëzimi | LCP / s | 1.564 | 1.610 | 1.622 | **1.610 s** |

LCP u ul rreth 0.075 s (75 ms), pra mediana u ul nga 1.685 s në 1.610 s. Cumulative Layout Shift ishte `0` në të gjitha gjashtë auditimet.

## Ndryshimi

- Çfarë ndryshova dhe në cilin skedar: Në `src/app/page.tsx` hoqa dy elemente dekorative të orbitës nga hero. Në `src/app/globals.css` hoqa rregullat e tyre dhe shtova `contain: layout paint` te `.hero`, pa ndryshuar rendin e përmbajtjes dhe pa prekur API-të.
- Çfarë tregojnë matjet dhe çfarë mund të ketë ndikuar në to: Mediana e LCP u ul. Diferenca mund të përfshijë luhatjen e mjedisit lokal, por heqja e elementeve dekorative zvogëloi punën e vizatimit dhe mbajti hero-n në hapësirën e tij.
- Lidhja e provës ose e pamjes pa të dhëna personale: Auditimet u ruajtën si `lighthouse-before-{1,2,3}.json` dhe `lighthouse-after-{1,2,3}.json` gjatë testimit; nuk përmbajnë të dhëna personale.

## Rasti 1 · Lista mbërrin më shpejt

- Filtri që provova dhe detajet që u hapën: Nuk u krye prova manuale me Neon në këtë sesion sepse nuk ishte i disponueshëm një `DATABASE_URL` dhe llogari testuese në mjedis.

## Rasti 2 · Pamja mbetet e qëndrueshme

- Pamja në telefon dhe çfarë ndodhi me butonin gjatë ngarkimit: Lighthouse mat CLS dhe dha `0` para/pas. Prova vizuale në pajisje reale nuk u krye në këtë mjedis; butoni i kërkesës nuk u ndryshua nga ndryshimi i kufizuar.

## Rasti 3 · Optimizimi ruan saktësinë

- Kërkesa fiktive dhe numri i vendeve para/pas pranimit: Nuk u ekzekutuan kërkesa reale Neon ose prova me dy llogari, sepse Java 12 u kishte mbetur si test manual me Neon/literatë testuese; kodi i pranimit nuk u ndryshua në Java 13.
- Çfarë ndodhi kur riprovova veprimin dhe kur hapa një llogari tjetër: Nuk u riprovua në këtë sesion.
- Çfarë dështoi ose mbeti pa provuar: Provat me sesion, databazë reale, dy llogaritë, përsëritjen e pranimit dhe privatësinë mbetën për verifikim manual.

## Verifikimi

`npm run build` kaloi para dhe pas ndryshimit. Lighthouse u ekzekutua me të njëjtën faqe, profil Mobile, Chrome, mënyrë nisjeje prodhimi dhe cache të pastruar.

## Dorëzimi

- Lidhja e Issue-t, pasi ta hapësh: do të vendoset pasi të krijohet Issue-ja e dorëzimit.
- Çfarë korrigjova, nëse kërkoi korrigjim kontrolli: Heqja e dekorimeve të panevojshme dhe kufizimi i hero-s; prova reale e rezervimit mbetet e hapur për verifikim manual me Neon.
