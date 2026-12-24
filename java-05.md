# Java 5 · Hyrja dhe lejet

## Përmbledhje

RideShare përfshin hyrjen me GitHub, një panel për shoferin dhe kontroll të
serverit për rolin dhe pronarin. Në këtë version identiteti vjen nga sesioni,
roli dhe pronarësia lexohen nga databaza, ndërsa formulari nuk është burimi i
besimit për lejen e ndryshimit.

## Skedarët kryesorë

- `schema-java05.sql` krijon `profilet` dhe lidh pronarët me udhëtimet.
- `src/lib/auth.ts` dhe `src/app/api/auth/[...nextauth]/route.ts` trajtojnë sesionin GitHub.
- `src/lib/lejet.ts` kontrollon rolin dhe pronarin para `UPDATE`.
- `src/app/panel/` përmban panelin dhe veprimin server-side.

## Rezultatet e provave

Këto prova janë të dokumentuara si kritere lokalisht; konfigurimi real me
OAuth, Neon dhe llogari testuese duhet të ekzekutohet në mjedisin e
përdoruesit.

### Prova 1 · sesioni

Pritet që te `/panel`, pa sesion, përdoruesi shohë opsionin `Hyr me GitHub`.
Pas OAuth dhe rifreskimi, paneli duhet të shfaqë emrin, ID-në GitHub dhe rolin
e lexuar nga tabela `profilet`. Dalja duhet të kthejë pamjen në gjendjen pa
hyrje. Rezultati real manual nuk u regjistrua në këtë mjedis.

### Prova 2 · ruajtja e lejuar

Kriteri i suksesit: profili me rolin `shofer` dhe `udhetim.shofer_id` i barabartë
me `github_id` mund të ndryshojë orën e ID 2 në 08:25; paneli, lista dhe
detajet duhet ta shfaqin 08:25; pas testit ora rikthehet në 08:15.

### Prova 3 · refuzimi

Kriteri i suksesit: ndryshimi i ID-së nga `2` në `1` duhet të refuzohet nga
serveri, sepse `shofer_id` i ID 1 nuk përputhet me sesionin. Ora e ID 1 duhet
të mbetet 08:00 dhe përgjigja duhet të shfaqë një gabim pa leje.

## Konfigurimi lokal

Sekretet duhet të vendosen vetëm në `.env.local`:

```text
GITHUB_ID="..."
GITHUB_SECRET="..."
NEXTAUTH_SECRET="..."
NEXTAUTH_URL="http://localhost:3000"
DATABASE_URL="..."
```

`.env.local` nuk duhet të publikohet në GitHub.

## Çfarë verifikohet vetë

- Serveri dhe UI-ja përdorin sesionin si burim identiteti.
- `schema-java05.sql` krijon `profilet` dhe lidh ID 2 me një shofer demo.
- Skedari i lejeve kontrollon rolin dhe pronarin para veprimit.
- Kodi dhe build-i verifikohen lokalisht; hyrja OAuth dhe Neon kërkojnë
  konfigurim real dhe nuk pretendohen si të kryera pa të dhëna testuese.
