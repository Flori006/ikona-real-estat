# IKONA REAL ESTATE — Faqja e internetit 3D

Faqe luksoze me prezantim kinematografik mbi vizualizimet reale të ndërtesës, zgjedhje katesh
drejt mbi foto, tur virtual me foto 360°, listime me filtra, detaje prone me galeri dhe hartë,
rezervim takimi në WhatsApp.

Projekti i parë i ngarkuar: **Blocks Tirana Residence** (Rruga "Sotir Caci", Tiranë):
84 apartamente nga albumi i shitjeve. Të gjitha 2+1 janë **të lira** (63), 1+1 dhe 3+1 janë **të shitura**.

---

## Si ta hapni në Windows 11

### Mënyra 1: me START-IKONA.bat (rekomandohet)
1. Klikoni me të djathtën mbi `ikona-real-estate.zip` dhe zgjidhni **Extract All… / Nxirr të gjitha**.
2. Hapni dosjen `ikona-real-estate` që u krijua.
3. Klikoni dy herë **`START-IKONA.bat`**.
   - Nëse del dritarja blu "Windows protected your PC", klikoni **More info → Run anyway**.
4. Hapet një dritare e zezë (serveri) dhe shfletuesi te `http://localhost:8080`.
   **Mos e mbyllni dritaren e zezë** sa kohë që e përdorni faqen. Për ta ndaluar: mbylleni ose shtypni `Ctrl + C`.

Kjo mënyrë nuk kërkon asnjë instalim (përdor PowerShell-in që vjen me Windows).

### Mënyra 2: klikim i dyfishtë mbi `index.html`
Punon për gjithçka, përveç fotove 360° të turit (shfletuesi i bllokon nga disku).

### Mënyra 3: Visual Studio Code
1. Instaloni [VS Code](https://code.visualstudio.com/) dhe shtesën **Live Server**.
2. File → Open Folder → zgjidhni `ikona-real-estate`.
3. Klikoni me të djathtën `index.html` → **Open with Live Server**.

> Turi virtual ngarkon bibliotekën Three.js nga interneti kur hapet.
> Për përdorim pa internet, shihni `assets/vendor/LEXOMË.txt`.
> Përdorni Chrome, Edge, Firefox ose Safari të përditësuar.

---

## Ku ndryshohen të dhënat (pa programim)

Gjithçka ndodhet te **`js/data.js`** (hapeni me Notepad ose VS Code):

| Çfarë | Ku te `js/data.js` |
|---|---|
| Telefoni, WhatsApp, Instagram | `IKONA.config` në krye |
| Çmimi i një apartamenti | `PRICES`, p.sh. `'A-102': 145000,` |
| Rezervim/shitje e një njësie | `STATUS_OVERRIDES`, p.sh. `'A-102': 'reserved',` |
| Prona të reja (shitje, qira, biznes) | kopjoni një bllok `{ ... }` te `IKONA.properties` |
| Foto 360° për turin | `IKONA.tourPanoramas` në fund |
| Turi me modelin ilustrues (jo real) | `tourMode: 'model'` te `IKONA.config` |

Statuset: `'available'` = E lirë, `'reserved'` = E rezervuar, `'sold'` = E shitur.
Pas çdo ndryshimi ruani skedarin dhe rifreskoni faqen (F5).

Pronat **Shembull** (qira dhe biznes) janë të fshehura (`showExamples: false`). Deri sa të shtoni
prona reale, ato seksione tregojnë një ftesë për t'ju shkruar në WhatsApp.

---

## Çfarë është real dhe çfarë duhet zëvendësuar

| Element | Gjendja | Ku të vendosni materialin real |
|---|---|---|
| 84 apartamentet, sipërfaqet, katet, planimetritë | **Real** (nga albumi PDF) | `assets/plans/` |
| Vizualizimet e ndërtesës (natë, ditë, planvendosja) | **Real** (nga albumi PDF) | `assets/img/` |
| Kreu i faqes (ndërtesa, katet) | **Real**: renderi i zhvilluesit, me 14 katet e kalibruara | `heroOverlay` te `js/data.js` |
| Turi virtual | Fshehur derisa të shtohen foto/rendera 360° | `assets/panoramas/` + `IKONA.tourPanoramas` |
| Çmimet e Blocks Tirana | "Çmimi me kërkesë" | `PRICES` te `js/data.js` |
| Fotot e pronave në Durrës dhe Shkëmbi i Kavajës | Mungojnë | `assets/img/` + `images: [...]` te `js/data.js` |

Banjot: 1+1 = 1 banjo, 2+1 dhe 3+1 = 2 banjo (sipas planimetrive). Verifikojini me zhvilluesin.

---

## Si bëhet turi real (foto 360°)

Pamja reale e brendësisë vjen nga foto ose rendera 360°, jo nga kodi. Dy rrugë:
1. **Apartament i ndërtuar ose model shfaqjeje:** fotografoni çdo dhomë me kamerë 360°
   (Insta360, Ricoh Theta) ose me fotograf profesionist.
2. **Projekt në ndërtim (si Blocks Tirana):** kërkojini zhvilluesit/arkitektit **rendera 360°
   të brendshme** të një apartamenti 2+1 (ndenja, kuzhina, dhomat, banjo, ballkoni). Programet e
   arkitektëve (Lumion, Enscape, D5, Twinmotion, V-Ray, Corona) i nxjerrin direkt.
   Formati: JPG equirectangular 2:1, p.sh. 8192 x 4096.

Vendosini te `assets/panoramas/`, plotësoni `IKONA.tourPanoramas` te `js/data.js`, dhe butonat
"Tur virtual" dalin vetë në faqe.

## Lidhje direkte
- Detajet e një apartamenti: `index.html#prona/A-702`
- Turi virtual: `index.html#tur/A-702`

Këto lidhje mund t'i dërgoni klientëve në WhatsApp sapo faqja të jetë online.

## Publikimi online dhe në Google

1. **Hostimi falas (Netlify):** krijoni llogari falas te netlify.com, hapni app.netlify.com/drop
   dhe tërhiqni aty dosjen `ikona-real-estate` (të nxjerrë nga ZIP-i). Merrni një adresë si
   `emri.netlify.app`. Hyni në llogari para se ta tërhiqni: faqet pa llogari fshihen pas një ore.
   Për ndryshime më vonë, tërhiqni sërish dosjen te faqja "Deploys" e projektit.
2. **Domeni juaj (rekomandohet):** blini p.sh. një domen .al ose .com dhe shtojeni te
   Netlify → Domain management. Certifikata HTTPS jepet falas.
3. **Google Search Console:** search.google.com/search-console → shtoni adresën e faqes →
   verifikojeni → "URL Inspection" → "Request indexing". Google e shfaq zakonisht pas disa ditësh.
4. **Google Business Profile:** business.google.com → krijoni profilin e IKONA REAL ESTATE me
   telefonin, adresën dhe orarin, dhe vendosni adresën e faqes. Kështu dilni te Google Maps dhe
   kur klientët kërkojnë emrin tuaj.
5. Pas publikimit, plotësoni `og:image` te `index.html` me adresën e plotë, që foto të dalë
   kur e ndani lidhjen në WhatsApp/Facebook.

Plani falas i WordPress.com nuk e ekzekuton këtë kod (3D, turi, filtrat).

---

## Struktura e skedarëve

```
ikona-real-estate/
├─ index.html            Struktura e faqes (të gjitha seksionet)
├─ START-IKONA.bat       Nis serverin lokal në Windows
├─ server.ps1            Serveri lokal (PowerShell)
├─ robots.txt            Lejon Google-in ta lexojë faqen
├─ css/style.css         Dizajni: e zezë mat, ar shampanjë, e bardhë
├─ js/data.js            TË DHËNAT: pronat, çmimet, statuset, kontaktet
├─ js/utils.js           Funksione ndihmëse
├─ js/hero.js            Kreu: renderi real, kamera kinematografike, katet e zgjedhshme mbi foto
├─ js/tour3d.js          Turi virtual: foto 360° (ose modeli ilustrues), pikat e arta, planimetria
├─ js/listings.js        Listimet, filtrat, detajet, galeria, tabela e disponueshmërisë
├─ js/app.js             Ngarkimi, navigimi, prezantimi me scroll, rezervimi, WhatsApp
└─ assets/
   ├─ img/               Vizualizimet dhe favicon
   ├─ plans/             84 planimetri (A-101.png … A-1406.png)
   ├─ models/            Shënime për materialet 3D nga arkitekti
   ├─ panoramas/         Këtu fotot 360° (opsionale)
   └─ vendor/            Këtu three.min.js për përdorim pa internet (opsional)
```
