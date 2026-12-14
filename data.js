/* =====================================================================
   IKONA REAL ESTATE — TË DHËNAT E PRONAVE
   ---------------------------------------------------------------------
   Ky është i vetmi skedar që duhet të ndryshoni për të shtuar, hequr
   ose përditësuar prona. Nuk ka nevojë të prekni kodin tjetër.

   Statuset:  'available' = E lirë | 'reserved' = E rezervuar | 'sold' = E shitur
   Çmimi:     shkruani numër (p.sh. 145000) ose lëreni null = "Çmimi me kërkesë"
   ===================================================================== */
window.IKONA = window.IKONA || {};

IKONA.config = {
  brand: 'IKONA REAL ESTATE',
  phone: '+355 69 371 4475',          // numri që shfaqet dhe thirret
  whatsapp: '355693714475',            // vetëm shifra, pa + dhe pa hapësira
  instagram: 'flori_ikona_real_estate',
  email: '',                           // TODO: shtoni email-in e agjencisë (opsionale)
  city: 'Tiranë, Shqipëri',
  currency: 'EUR',
  showExamples: false,                 // true = shfaq pronat "Shembull" te Qira dhe Biznes
  /* Turi virtual:
     'panorama' = shfaqet vetëm me foto/rendera 360° reale (IKONA.tourPanoramas më poshtë)
     'model'    = shfaq apartamentin e modeluar me kod (pamje ilustruese, jo reale) */
  tourMode: 'panorama'
};

/* ---------------------------------------------------------------------
   PROJEKTET (Projekte luksoze)
   --------------------------------------------------------------------- */
IKONA.projects = [
  {
    id: 'blocks-tirana',
    name: 'Blocks Tirana Residence',
    developer: 'A&E Development sh.p.k.',
    address: 'Rruga "Sotir Caci", Tiranë',
    mapQuery: 'Rruga Sotir Caci, Tiranë, Albania',
    floors: 14,
    unitsPerFloor: 6,
    floorHeight: 3.24,       // metra (nga albumi: +5.40, +8.64 ...)
    firstFloorLevel: 5.40,   // kuota e katit të parë të banimit
    images: {
      night: 'assets/img/render-night.jpg',
      day: 'assets/img/render-day.jpg',
      siteplan: 'assets/img/siteplan.jpg'
    },
    /* Kalibrimi i 14 kateve mbi renderin e natës (në piksela të imazhit 1800 x 1800).
       Për çdo skaj vertikal të ndërtesës: x, kuota y e dyshemesë së katit 1, dhe lartësia e një kati.
       Nëse ndryshoni renderin, rregullojini këto që brezat e artë të bien mbi katet. */
    heroOverlay: {
      src: 'assets/img/render-night.jpg', w: 1800, h: 1800,
      edges: [
        { x: 552,  y1: 1300, step: 66.8 },   // skaji i majtë
        { x: 920,  y1: 1285, step: 79.6 },   // qoshja
        { x: 1340, y1: 1296, step: 80.4 }    // skaji i djathtë
      ],
      building: { cx: 946, cy: 720, h: 1240, w: 790 }
    },
    /* Pozicioni i secilës njësi në kat (sipas planit "Pozicioni i njësisë në kat").
       u = gjerësia (0 majtas → 1 djathtas), v = gjatësia (0 lart → 1 poshtë).
       Përdoret nga ndërtesa 3D për të ndriçuar apartamentin e zgjedhur. */
    unitLayout: {
      1: { u: [0.00, 0.47], v: [0.30, 0.50] },
      2: { u: [0.00, 0.47], v: [0.00, 0.30] },
      3: { u: [0.47, 1.00], v: [0.00, 0.50] },
      4: { u: [0.47, 1.00], v: [0.50, 0.80] },
      5: { u: [0.00, 1.00], v: [0.80, 1.00] },
      6: { u: [0.00, 0.47], v: [0.56, 0.80] }
    }
  }
];

/* ---------------------------------------------------------------------
   APARTAMENTET E BLOCKS TIRANA (84 njësi, nga ALBUMI I SHITJEVE)
   Rregulli: të gjitha 2+1 janë të lira, 1+1 dhe 3+1 janë të shitura.
   Për të ndryshuar një njësi të vetme, përdorni STATUS_OVERRIDES / PRICES.
   --------------------------------------------------------------------- */
var STATUS_OVERRIDES = {
  // 'A-102': 'reserved',
  // 'A-1406': 'sold',
};
var PRICES = {
  // 'A-102': 145000,
};

function statusByType(type) { return type === '2+1' ? 'available' : 'sold'; }

function u(r) {
  var code = r[0], type = r[1], floor = r[2], unit = r[3];
  var beds = parseInt(type.split('+')[0], 10);
  return {
    id: 'BT-' + code,
    code: code,
    title: 'Apartament ' + type,
    category: 'sale',
    project: 'blocks-tirana',
    building: 'Blocks Tirana Residence',
    address: 'Rruga "Sotir Caci", Tiranë',
    city: 'Tiranë',
    mapQuery: 'Rruga Sotir Caci, Tiranë, Albania',
    type: type,
    bedrooms: beds,
    bathrooms: type === '1+1' ? 1 : 2,
    net: r[4], common: r[5], gross: r[6],
    floor: floor,
    unit: unit,
    price: PRICES[code] != null ? PRICES[code] : null,
    status: STATUS_OVERRIDES[code] || statusByType(type),
    tour: true,
    plan: 'assets/plans/' + code + '.png',
    images: [
      'assets/plans/' + code + '.png',
      'assets/img/render-night.jpg',
      'assets/img/render-day.jpg',
      'assets/img/siteplan.jpg'
    ],
    features: ['Ballkon', 'Ashensor', 'Kati ' + floor + ' nga 14'],
    description: 'Apartament ' + type + ' në katin e ' + floor + '-të të Blocks Tirana Residence. ' +
      r[4] + ' m² sipërfaqe neto, ' + r[6] + ' m² sipërfaqe ndërtimi (përfshirë ' + r[5] + ' m² ambiente të përbashkëta).'
  };
}

IKONA.properties = [
  u(["A-101", "1+1", 1, 1, 61.5, 9.2, 70.7]),
  u(["A-102", "2+1", 1, 2, 97.1, 14.6, 111.7]),
  u(["A-103", "2+1", 1, 3, 104.1, 15.6, 119.7]),
  u(["A-104", "2+1", 1, 4, 98.5, 14.8, 113.3]),
  u(["A-105", "2+1", 1, 5, 105.0, 15.8, 120.8]),
  u(["A-106", "2+1", 1, 6, 91.3, 13.7, 105.0]),
  u(["A-201", "1+1", 2, 1, 57.0, 8.6, 65.6]),
  u(["A-202", "2+1", 2, 2, 98.0, 14.7, 112.7]),
  u(["A-203", "2+1", 2, 3, 103.3, 15.5, 118.8]),
  u(["A-204", "2+1", 2, 4, 99.7, 15.0, 114.7]),
  u(["A-205", "3+1", 2, 5, 110.2, 16.5, 126.7]),
  u(["A-206", "2+1", 2, 6, 91.6, 13.7, 105.3]),
  u(["A-301", "1+1", 3, 1, 57.0, 8.6, 65.6]),
  u(["A-302", "2+1", 3, 2, 97.0, 14.6, 111.6]),
  u(["A-303", "2+1", 3, 3, 105.5, 15.8, 121.3]),
  u(["A-304", "2+1", 3, 4, 98.5, 14.8, 113.3]),
  u(["A-305", "2+1", 3, 5, 105.0, 15.8, 120.8]),
  u(["A-306", "2+1", 3, 6, 91.3, 13.7, 105.0]),
  u(["A-401", "1+1", 4, 1, 61.5, 9.2, 70.7]),
  u(["A-402", "2+1", 4, 2, 98.0, 14.7, 112.7]),
  u(["A-403", "2+1", 4, 3, 101.2, 15.2, 116.4]),
  u(["A-404", "2+1", 4, 4, 99.7, 15.0, 114.7]),
  u(["A-405", "3+1", 4, 5, 110.2, 16.5, 126.7]),
  u(["A-406", "2+1", 4, 6, 86.1, 12.9, 99.0]),
  u(["A-501", "1+1", 5, 1, 61.5, 9.2, 70.7]),
  u(["A-502", "2+1", 5, 2, 97.1, 14.6, 111.7]),
  u(["A-503", "2+1", 5, 3, 103.4, 15.5, 118.9]),
  u(["A-504", "2+1", 5, 4, 98.5, 14.8, 113.3]),
  u(["A-505", "2+1", 5, 5, 105.0, 15.8, 120.8]),
  u(["A-506", "2+1", 5, 6, 91.3, 13.7, 105.0]),
  u(["A-601", "1+1", 6, 1, 57.0, 8.6, 65.6]),
  u(["A-602", "2+1", 6, 2, 98.0, 14.7, 112.7]),
  u(["A-603", "2+1", 6, 3, 103.3, 15.5, 118.8]),
  u(["A-604", "2+1", 6, 4, 99.7, 15.0, 114.7]),
  u(["A-605", "3+1", 6, 5, 110.2, 16.5, 126.7]),
  u(["A-606", "2+1", 6, 6, 86.1, 12.9, 99.0]),
  u(["A-701", "1+1", 7, 1, 57.0, 8.6, 65.6]),
  u(["A-702", "2+1", 7, 2, 97.0, 14.6, 111.6]),
  u(["A-703", "2+1", 7, 3, 105.5, 15.8, 121.3]),
  u(["A-704", "2+1", 7, 4, 98.5, 14.8, 113.3]),
  u(["A-705", "2+1", 7, 5, 105.0, 15.8, 120.8]),
  u(["A-706", "2+1", 7, 6, 91.3, 13.7, 105.0]),
  u(["A-801", "1+1", 8, 1, 61.5, 9.2, 70.7]),
  u(["A-802", "2+1", 8, 2, 98.0, 14.7, 112.7]),
  u(["A-803", "2+1", 8, 3, 101.2, 15.2, 116.4]),
  u(["A-804", "2+1", 8, 4, 99.7, 15.0, 114.7]),
  u(["A-805", "3+1", 8, 5, 110.2, 16.5, 126.7]),
  u(["A-806", "2+1", 8, 6, 86.1, 12.9, 99.0]),
  u(["A-901", "1+1", 9, 1, 61.5, 9.2, 70.7]),
  u(["A-902", "2+1", 9, 2, 97.1, 14.6, 111.7]),
  u(["A-903", "2+1", 9, 3, 103.4, 15.5, 118.9]),
  u(["A-904", "2+1", 9, 4, 98.5, 14.8, 113.3]),
  u(["A-905", "2+1", 9, 5, 105.0, 15.8, 120.8]),
  u(["A-906", "2+1", 9, 6, 91.3, 13.7, 105.0]),
  u(["A-1001", "1+1", 10, 1, 57.0, 8.6, 65.6]),
  u(["A-1002", "2+1", 10, 2, 98.0, 14.7, 112.7]),
  u(["A-1003", "2+1", 10, 3, 103.3, 15.5, 118.8]),
  u(["A-1004", "2+1", 10, 4, 99.7, 15.0, 114.7]),
  u(["A-1005", "3+1", 10, 5, 110.2, 16.5, 126.7]),
  u(["A-1006", "2+1", 10, 6, 86.1, 12.9, 99.0]),
  u(["A-1101", "1+1", 11, 1, 57.0, 8.6, 65.6]),
  u(["A-1102", "2+1", 11, 2, 97.0, 14.6, 111.6]),
  u(["A-1103", "2+1", 11, 3, 105.5, 15.8, 121.3]),
  u(["A-1104", "2+1", 11, 4, 98.5, 14.8, 113.3]),
  u(["A-1105", "2+1", 11, 5, 105.0, 15.8, 120.8]),
  u(["A-1106", "2+1", 11, 6, 91.3, 13.7, 105.0]),
  u(["A-1201", "1+1", 12, 1, 61.5, 9.2, 70.7]),
  u(["A-1202", "2+1", 12, 2, 98.0, 14.7, 112.7]),
  u(["A-1203", "2+1", 12, 3, 101.2, 15.2, 116.4]),
  u(["A-1204", "2+1", 12, 4, 99.7, 15.0, 114.7]),
  u(["A-1205", "3+1", 12, 5, 110.2, 16.5, 126.7]),
  u(["A-1206", "2+1", 12, 6, 86.1, 12.9, 99.0]),
  u(["A-1301", "1+1", 13, 1, 61.5, 9.2, 70.7]),
  u(["A-1302", "2+1", 13, 2, 97.1, 14.6, 111.7]),
  u(["A-1303", "2+1", 13, 3, 103.4, 15.5, 118.9]),
  u(["A-1304", "2+1", 13, 4, 98.5, 14.8, 113.3]),
  u(["A-1305", "2+1", 13, 5, 105.0, 15.8, 120.8]),
  u(["A-1306", "2+1", 13, 6, 91.3, 13.7, 105.0]),
  u(["A-1401", "1+1", 14, 1, 57.0, 8.6, 65.6]),
  u(["A-1402", "2+1", 14, 2, 98.0, 14.7, 112.7]),
  u(["A-1403", "2+1", 14, 3, 103.3, 15.5, 118.8]),
  u(["A-1404", "2+1", 14, 4, 99.7, 15.0, 114.7]),
  u(["A-1405", "3+1", 14, 5, 110.2, 16.5, 126.7]),
  u(["A-1406", "2+1", 14, 6, 86.1, 12.9, 99.0]),

  /* -------------------------------------------------------------------
     PRONA TË TJERA NË SHITJE (nga agjencia)
     TODO: vendosni fotot reale në assets/img/ dhe shkruani emrat më poshtë.
     ------------------------------------------------------------------- */
  {
    id: 'DR-001', code: 'DR-001', title: 'Apartament 2+1 në Durrës', category: 'sale',
    building: 'Rruga e Portit', address: 'Rruga e Portit, prapa Blue Star, Durrës', city: 'Durrës',
    mapQuery: 'Rruga e Portit, Durrës, Albania',
    type: '2+1', bedrooms: 2, bathrooms: null, net: 72, common: null, gross: null, floor: null,
    price: 220000, priceNote: 'I negociueshëm', status: 'available', tour: false,
    images: [], // p.sh. ['assets/img/durres-1.jpg', 'assets/img/durres-2.jpg']
    features: ['Pranë portit', 'Prapa Blue Star'],
    description: 'Apartament 2+1 në Rrugën e Portit, prapa Blue Star, Durrës. 72 m² neto.'
  },
  {
    id: 'SK-001', code: 'SK-001', title: 'Apartament me pamje nga deti', category: 'sale',
    building: 'Shkëmbi i Kavajës', address: 'Shkëmbi i Kavajës, Durrës', city: 'Durrës',
    mapQuery: 'Shkëmbi i Kavajës, Durrës, Albania',
    type: null, bedrooms: null, bathrooms: null, net: 104, common: 9, gross: 113, floor: 1,
    price: 136000, priceNote: 'I negociueshëm', status: 'available', tour: false,
    images: [],
    features: ['Pamje nga deti', 'Parkim', 'Depo', 'Plotësisht i mobiluar'],
    description: 'Apartament në katin e parë me pamje nga deti, parkim dhe depo. 104 m² (113 m² me ambientet e përbashkëta). Do të jepet plotësisht i mobiluar.'
  },

  /* -------------------------------------------------------------------
     QIRA — SHEMBUJ (demo: true shfaq etiketën "Shembull").
     Zëvendësojini me pronat tuaja reale dhe hiqni demo: true.
     ------------------------------------------------------------------- */
  {
    id: 'RQ-001', code: 'RQ-001', demo: true, title: 'Apartament 1+1 me qira', category: 'rent',
    building: 'Shembull', address: 'Tiranë', city: 'Tiranë', mapQuery: 'Tiranë, Albania',
    type: '1+1', bedrooms: 1, bathrooms: 1, net: 60, gross: 68, floor: 4,
    price: 650, pricePeriod: 'muaj', status: 'available', tour: true, images: [],
    features: ['I mobiluar', 'Ballkon'],
    description: 'Shembull listimi me qira. Zëvendësojeni me të dhënat reale në js/data.js.'
  },
  {
    id: 'RQ-002', code: 'RQ-002', demo: true, title: 'Apartament 2+1 me qira', category: 'rent',
    building: 'Shembull', address: 'Durrës', city: 'Durrës', mapQuery: 'Durrës, Albania',
    type: '2+1', bedrooms: 2, bathrooms: 2, net: 90, gross: 102, floor: 6,
    price: 900, pricePeriod: 'muaj', status: 'available', tour: true, images: [],
    features: ['Pamje nga deti', 'Parkim'],
    description: 'Shembull listimi me qira. Zëvendësojeni me të dhënat reale në js/data.js.'
  },

  /* -------------------------------------------------------------------
     BIZNES — SHEMBUJ
     ------------------------------------------------------------------- */
  {
    id: 'BZ-001', code: 'BZ-001', demo: true, title: 'Ambient tregtar në katin përdhe', category: 'business',
    building: 'Shembull', address: 'Tiranë', city: 'Tiranë', mapQuery: 'Tiranë, Albania',
    type: 'Dyqan', bedrooms: null, bathrooms: 1, net: 140, gross: 155, floor: 0,
    price: null, status: 'available', tour: false, images: [],
    features: ['Vitrinë në rrugë', 'Lartësi e dyfishtë'],
    description: 'Shembull prone biznesi. Zëvendësojeni me të dhënat reale në js/data.js.'
  },
  {
    id: 'BZ-002', code: 'BZ-002', demo: true, title: 'Zyrë me qira', category: 'business',
    building: 'Shembull', address: 'Tiranë', city: 'Tiranë', mapQuery: 'Tiranë, Albania',
    type: 'Zyrë', bedrooms: null, bathrooms: 2, net: 210, gross: 230, floor: 3,
    price: 2400, pricePeriod: 'muaj', status: 'available', tour: false, images: [],
    features: ['Open space', 'Sallë mbledhjesh'],
    description: 'Shembull prone biznesi. Zëvendësojeni me të dhënat reale në js/data.js.'
  }
];

/* ---------------------------------------------------------------------
   TURI VIRTUAL — FOTO OSE RENDERA 360°
   Kjo e bën turin real. Kërkojini zhvilluesit (A&E Development) ose
   arkitektit rendera 360° të brendshme (JPG equirectangular 2:1,
   p.sh. 8192 x 4096), ose bëni foto 360° me Insta360 / Ricoh Theta.
   Vendosini te assets/panoramas/ dhe plotësoni më poshtë.

   Për çdo dhomë:
     src   : skedari 360°
     start : drejtimi fillestar në gradë (0 = mesi i fotos, + djathtas)
     links : pikat e arta për të kaluar në dhomë tjetër:
             { to: 'kitchen', yaw: 35, pitch: -12 }
             yaw = gradë majtas(-)/djathtas(+) nga mesi i fotos,
             pitch = gradë lart(+)/poshtë(-) (dera zakonisht -5 deri -15)
   Dhomat: living, kitchen, master, bedroom, bathroom, balcony
   Turi shfaqet në faqe sapo të keni të paktën një dhomë këtu.
   Shënim: fotot 360° kërkojnë që faqja të jetë online ose e hapur me
   START-IKONA.bat (jo me klikim të dyfishtë mbi index.html).
   --------------------------------------------------------------------- */
IKONA.tourPanoramas = {
  // living:  { src: 'assets/panoramas/ndenja.jpg', start: 0,
  //            links: [ { to: 'kitchen', yaw: 60, pitch: -10 }, { to: 'balcony', yaw: -20, pitch: -8 } ] },
  // kitchen: { src: 'assets/panoramas/kuzhina.jpg', start: 0,
  //            links: [ { to: 'living', yaw: 180, pitch: -10 } ] },
};
