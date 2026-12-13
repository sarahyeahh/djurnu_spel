/* Djur.nu – logic.js: Beräkningar och spelregler
 *
 * Här finns reglerna: vilka färger och gener som finns, hur en katts
 * utseende räknas ut av generna, och när märken och upptäckter uppnås.
 * Ingenting här ritar något. Bilderna görs i graphics.js.
 */

/* ---------------------------------------------------------------
   Inställningar och konstanter
   --------------------------------------------------------------- */

/* De tolv färgerna. Varje färg är ett anlag som en gen kan ha. */
const PAL = {
  "röd": "#ff1414", "orange": "#ff8a10", "gul": "#fff200", "grön": "#14ff14",
  "turkos": "#10c8c4", "blå": "#1414ff", "lila": "#8c14ff", "rosa": "#ff62b0",
  "brun": "#9a5a2c", "grå": "#a0a2a4", "svart": "#2f2b2b", "kräm": "#fbeccb"
};

/* Datum och testlägen. Med #jul, #julafton eller #konstnar sist i adressen kan man testa utanför datumen. */
const FORCE = (location.hash || "").toLowerCase();
const NOW = new Date();
const XM = NOW.getMonth() === 11 || (NOW.getMonth() === 0 && NOW.getDate() <= 6) || FORCE === "#jul" || FORCE === "#julafton";   // juletid: 1 dec till 6 jan
const EVE = (NOW.getMonth() === 11 && NOW.getDate() >= 24 && NOW.getDate() <= 26) || FORCE === "#julafton";                         // julafton till annandag jul

const RWK = .9;     // hur olika syskon blandar sina färganlag (högre = större spridning)
const MAX = 100;    // högsta antal katter i samlingen

/* Namn på överraskningskatterna. */
const SURP = { olika: "olikögd katt", pixel: "pixelkatt", regn: "regnbågskatt", kam: "kameleont", pepp: "pepparkakskatt" };

/* Alla färger som kan finnas i Upptäckarboken: de tolv plus äkta svart och vit. */
const ALLC = () => Object.keys(PAL).concat(["helsvart", "helvit"]);

/* Generna. n = namn, a = möjliga anlag. För mönster gäller att den som står först är starkast (T före M före B före S). */
const GENES = {
  H:  { n: "Grundfärg",        a: Object.keys(PAL) },
  K:  { n: "Teckningsfärg",    a: Object.keys(PAL) },
  P:  { n: "Mönster",          a: ["T", "M", "B", "S"] },     // T randig, M fläckig, B tvåfärgad, S enfärgad
  S1: { n: "Mönsterstorlek 1", a: ["g", "k"] },
  S2: { n: "Mönsterstorlek 2", a: ["g", "k"] },
  T1: { n: "Mönstertäthet 1",  a: ["m", "f"] },
  T2: { n: "Mönstertäthet 2",  a: ["m", "f"] },
  Z:  { n: "Äkta färg",        a: ["s", "v", "n"] },          // s äkta svart, v äkta vit, n vanlig
  PW: { n: "Strumpor",         a: ["W", "o"] },
  TT: { n: "Vit svansspets",   a: ["W", "o"] },
  N1: { n: "Nyans 1",          a: ["h", "l"] },               // h ljusare, l mörkare
  N2: { n: "Nyans 2",          a: ["h", "l"] },
  N3: { n: "Nyans 3",          a: ["h", "l"] }
};

/* De fem legenderna: utseende och mönstertyp. b grundfärg, m teckningsfärg, p mönster, t typ, s storlek, d täthet. */
const LEGENDS = {
  "Findus":               { b: [255, 140, 16], m: [255, 140, 16], p: "T", t: "Randig",    s: 2, d: 2 },
  "Katten Jansson":       { b: [20, 30, 90],   m: [255, 210, 40], p: "M", t: "Fläckig",   s: 3, d: 3 },
  "Guldkatten":           { b: [212, 175, 55], m: [255, 235, 130], p: "S", t: "Enfärgad", s: 2, d: 2 },
  "Månkatten":            { b: [200, 210, 235], m: [140, 150, 200], p: "M", t: "Fläckig", s: 2, d: 3 },
  "Santas little helper": { b: [214, 40, 40],  m: [46, 158, 58],  p: "B", t: "Tvåfärgad", s: 2, d: 2 }
};

/* Klara färger: grundfärgen måste ligga nära dessa RGB-värden för att få markeringen Primärfärg eller Sekundärfärg. */
const CLEAR_COLOURS = {
  "röd": [255, 0, 0], "gul": [255, 255, 0], "blå": [0, 0, 255],            // primärfärger
  "orange": [255, 128, 0], "grön": [0, 255, 0], "lila": [128, 0, 255]      // sekundärfärger
};
const CLEAR_TOLERANCE = 45;   // högsta färgavstånd (RGB) från den rena färgen, ungefär 10 % av största möjliga

/* ---------------------------------------------------------------
   Färgräkning
   --------------------------------------------------------------- */

/* Gör om hue (0-360), färgstyrka och ljushet (0-1) till [röd, grön, blå]. */
const hsl = (h, s, l) => {
  const a = s * Math.min(l, 1 - l);
  const f = n => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return [f(0), f(8), f(4)];
};

/* Gör om "#rrggbb" till [röd, grön, blå]. */
const hexRGB = h => {
  const n = parseInt(h.slice(1), 16);
  return [n >> 16, n >> 8 & 255, n & 255];
};

/* Gör om [röd, grön, blå] till [hue, färgstyrka, ljushet]. */
const rgb2hsl = ([r, g, b]) => {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  const l = (mx + mn) / 2, d = mx - mn;
  let h = 0, s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return [h, s, l];
};

/* Avståndet mellan två färger i RGB. */
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/* Förstärker färgen lite så att blandningar inte blir leriga. Gråa färger lämnas som de är. */
const boost = rgb => {
  const m = (rgb[0] + rgb[1] + rgb[2]) / 3;
  if (Math.max(...rgb) - Math.min(...rgb) < 25) return rgb;
  return rgb.map(v => Math.max(0, Math.min(255, Math.round(m + (v - m) * 1.45))));
};

/* Namnet på den färg i paletten som ligger närmast en given färg. */
function colName(rgb) {
  let best = "", bd = 1e9;
  for (const n in PAL) {
    const d = dist(rgb, hexRGB(PAL[n]));
    if (d < bd) { bd = d; best = n; }
  }
  return best;
}

/* Målarens färghjul. Varje par är [hue på skärmen, hue som målare ser det].
   Där blir gult och blått grönt, röd och gul orange och röd och blå lila. */
const KP = [[0, 0], [60, 120], [120, 180], [180, 210], [240, 240], [270, 300], [360, 360]];

/* Flyttar en hue mellan skärmens färghjul (f=0) och målarens (f=1). t är det andra hjulet. */
const wheel = (x, f, t) => {
  for (let i = 0; i < KP.length - 1; i++) {
    const a = KP[i][f], b = KP[i + 1][f];
    if (x >= a && x <= b) return KP[i][t] + (x - a) / (b - a) * (KP[i + 1][t] - KP[i][t]);
  }
  return x;
};

/* Blandar två färger som målarfärg. w är hur mycket av den andra färgen (0 till 1).
   Returnerar null för grå färger och för färger som ligger mitt emot varandra. */
function mixPaint(a, b, w) {
  const A = rgb2hsl(a), B = rgb2hsl(b);
  if (A[1] < .2 || B[1] < .2) return null;

  const ha = wheel(A[0], 0, 1), hb = wheel(B[0], 0, 1);
  let d = hb - ha;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  if (Math.abs(d) >= 160) return null;

  return hsl(
    wheel((ha + d * w + 360) % 360, 1, 0),
    Math.min(1, (A[1] * (1 - w) + B[1] * w) * 1.05),
    A[2] * (1 - w) + B[2] * w
  );
}

/* Slumpar hur en kattunge blandar sina färganlag (0 = helt det ena, 1 = helt det andra, 0,5 = lika). */
const rw = () => Math.min(1, Math.max(0, .5 + (Math.random() + Math.random() + Math.random() - 1.5) * RWK));

/* Blandar de två anlagen i en färggen (H eller K) till en färg.
   mx = använd målarblandning, w = blandningsvikt. */
const avg = (g, k, mx, w) => {
  if (w == null) w = .5;
  const a = hexRGB(PAL[g[k][0]]), b = hexRGB(PAL[g[k][1]]);

  if (g[k][0] === g[k][1]) return a;                          // två likadana anlag: ren färg
  if (mx) {
    const m = mixPaint(a, b, w);
    if (m) return m;
  }
  return boost(a.map((v, i) => Math.round(v + (b[i] - v) * w)));   // gamla blandningen, och grå eller motsatta färger
};

/* ---------------------------------------------------------------
   Gener och utseende
   --------------------------------------------------------------- */

/* Vilket anlag som syns för en gen: det som står först i genens lista. */
function expr(c, g) {
  return [...c.g[g]].sort((x, y) => GENES[g].a.indexOf(x) - GENES[g].a.indexOf(y))[0];
}

/* Kattens anlag för en gen som text, starkast först. Färger skrivs med " + " emellan. */
function geno(c, k) {
  return [...c.g[k]]
    .sort((x, y) => GENES[k].a.indexOf(x) - GENES[k].a.indexOf(y))
    .join(GENES[k].a.length > 3 ? " + " : "");
}

/* Räknar ut hur en katt ser ut av generna. Används överallt där utseendet behövs. */
function pheno(c) {
  const pat = expr(c, "P");

  // Nyans: hur många av de sex nyansanlagen som är ljusa (h). 0 är mörkast, 6 ljusast.
  let shade = 0;
  for (const k of ["N1", "N2", "N3"]) shade += c.g[k].filter(a => a === "h").length;

  // Mönstrets storlek och täthet: antal anlag av en viss sort (0 till 4).
  const cnt = (keys, allele) => keys.reduce((s, k) => s + c.g[k].filter(x => x === allele).length, 0);
  const size = cnt(["S1", "S2"], "g");
  const dens = cnt(["T1", "T2"], "m");

  let base = avg(c.g, "H", c.mx, c.bw && c.bw[0]);     // grundfärg
  let mark = avg(c.g, "K", c.mx, c.bw && c.bw[1]);     // teckningsfärg
  let special = false;    // true för färger som inte följer vanliga regler
  let tb = null;          // "svart" eller "vit" om katten är äkta
  let look = null;

  // Äkta färg: ss ger helsvart, vv helvit, och sv blir slumpmässigt svart, vit eller grå.
  const z = (c.g.Z || ["n", "n"]).slice().sort().join("");
  if (z === "ss") tb = look = "svart";
  else if (z === "vv") tb = look = "vit";
  else if (z === "sv") {
    const q = (c.seed || Math.floor(Math.random() * 1e6)) % 10;
    look = q < 4 ? "svart" : q < 8 ? "vit" : "grå";
  }

  let color;   // färgens namn
  if (look === "svart") { base = mark = [0, 0, 0]; color = "helsvart"; special = true; }
  else if (look === "vit") { base = mark = [255, 255, 255]; color = "helvit"; special = true; }
  else if (look === "grå") { base = mark = [128, 128, 128]; color = "grå"; special = true; }
  else color = colName(base);

  // Grå katter får mindre färg så att de inte ser gröna eller turkosa ut.
  if (color === "grå" && !special) {
    const l = (base[0] + base[1] + base[2]) / 3;
    base = base.map(v => Math.round(l + (v - l) * .35));
  }

  // Överraskningskatter med egen päls.
  if (c.surp === "regn") { color = "regnbåge"; special = true; }
  else if (c.surp === "kam") {
    const h = (Date.now() / 12) % 360;                  // byter färg hela tiden
    base = hsl(h, .9, .5);
    mark = hsl((h + 180) % 360, .9, .4);
    color = "kameleont";
    special = true;
  }
  else if (c.surp === "pepp") { base = [150, 96, 48]; mark = [255, 255, 255]; color = "pepparkaka"; special = true; }

  const type = { T: "Randig", M: "Fläckig", B: "Tvåfärgad", S: "Enfärgad" }[pat];

  // Legenderna har ett eget utseende som inte kommer från generna.
  if (c.legend) {
    const L = LEGENDS[c.legend];
    return { base: L.b, mark: L.m, pat: L.p, shade: 3, size: L.s, dens: L.d, type: L.t, color: "legend", special: true, tb: null };
  }

  // Primärfärg eller sekundärfärg: grundfärgen nära en ren färg och lagom nyans.
  let prim = null;
  if (!special) {
    for (const n in CLEAR_COLOURS) {
      if (dist(base, CLEAR_COLOURS[n]) <= CLEAR_TOLERANCE && shade >= 2 && shade <= 4) prim = n;
    }
  }

  return {
    base, mark, pat, shade, size, dens, type, color, special, tb, prim,
    paws: (c.g.PW || []).includes("W"),   // strumpor
    tip: (c.g.TT || []).includes("W")     // vit svansspets
  };
}

/* ---------------------------------------------------------------
   Upptäckter och märken
   --------------------------------------------------------------- */

/* Upptäckta utseenden: "färg|typ" -> "u" (upptäckt) eller "b" (bekräftad). */
function found() { return S.disc; }

/* Passar katten målet i ett projekt (typ och färg, tomt betyder valfritt)? */
const pmatch = (p, c) => (!p.tt || pheno(c).type === p.tt) && (!p.tc || pheno(c).color === p.tc);

/* Skriver in en ny katt i upptäckterna, märkena och projekten. Anropas för varje ny katt. */
function record(c) {
  const p = pheno(c);
  const k = p.color + "|" + p.type;

  // Utseendet i Upptäckarboken. Legender och särskilda pälsar räknas inte dit.
  if (p.color !== "legend" && !["regnbåge", "kameleont", "pepparkaka"].includes(p.color)) {
    if (c.motherId) S.disc[k] = "b";                 // född i spelet: bekräftad
    else if (!S.disc[k]) S.disc[k] = "u";            // slumpkatt eller första katter: upptäckt
  }

  // Märken och projekt kräver att katten är avlad (har en mamma).
  if (c.motherId) {
    if (c.legend) S.bd[c.legend] = true;
    if (c.surp) S.bd["s_" + c.surp] = true;
    if (p.tb) S.bd[p.tb] = true;
    if (p.prim) S.bd[p.prim] = true;

    for (const q of S.proj) {
      if (!q.done && pmatch(q, c)) q.done = { id: c.id, name: c.name };
    }
  }
}

/* Kollar kullmärkena för en ny kull (en lista med kattungar) och returnerar namnen på de nya. */
function litterBadges(ks) {
  const ph = ks.map(pheno);
  const n = ks.length;
  const out = [];
  const unique = a => new Set(a).size;
  const colours = ph.map(p => p.color);
  const types = ph.map(p => p.type);

  // Regnbågsfamiljen: minst 4 olika färger
  if (unique(colours) >= 4) out.push(["kRegn", "Regnbågsfamiljen"]);

  // Mönsterlotteriet: alla fyra mönster
  if (unique(types) === 4) out.push(["kLott", "Mönsterlotteriet"]);

  // Fyrtal: fyra ungar med exakt samma färg, typ och nyans
  const same = {};
  ph.forEach(p => {
    const k = [p.color, p.type, p.shade].join("|");
    same[k] = (same[k] || 0) + 1;
  });
  if (Object.values(same).some(v => v >= 4)) out.push(["kFyr", "Fyrtal"]);

  // En av varje: fyra ungar i samma färg med fyra olika mönster
  const typesByColour = {};
  ph.forEach(p => { (typesByColour[p.color] = typesByColour[p.color] || []).push(p.type); });
  if (Object.values(typesByColour).some(a => a.length >= 4 && unique(a) === 4)) out.push(["kEn", "En av varje"]);

  // Den perfekta blandningen: minst 4 ungar, alla med olika färg och olika mönster
  if (n >= 4 && unique(colours) === n && unique(types) === n) out.push(["kPerf", "Den perfekta blandningen"]);

  // Spara bara märken som är nya.
  return out.filter(o => !S.bd[o[0]]).map(o => { S.bd[o[0]] = true; return o[1]; });
}

/* Märket Tre gubbar (i juletid): tre bruna katter samtidigt. Returnerar en notis första gången. */
function xmasCheck() {
  if (XM && !S.bd.tre && S.cats.filter(c => pheno(c).color === "brun").length >= 3) {
    S.bd.tre = true;
    return "Tre gubbar! Nu har du tre bruna katter i huset, som i pepparkakssången. Ett julmärke är ditt.";
  }
  return "";
}

/* Märket Dolda skillnader: två katter som ser exakt likadana ut men har olika gener. */
function twinCheck() {
  const groups = {};
  for (const c of S.cats) {
    const p = pheno(c);
    const looks = [p.color, p.type, p.shade, p.size, p.dens].join("|");
    const genes = Object.keys(GENES).map(x => geno(c, x)).join(",");

    (groups[looks] = groups[looks] || new Set()).add(genes);
    if (groups[looks].size > 1) {
      S.bd.twins = true;
      return;
    }
  }
}

/* Är konstnärens atelje öppnad? Kräver alla 56 utseenden bekräftade (eller testläget #konstnar). */
const artUnlocked = () => FORCE === "#konstnar" || Object.values(S.disc).filter(v => v === "b").length >= 56;

/* Alla märken, i fyra grupper: g = katter och genetik, k = kullar, s = överraskningar, j = jul.
   Varje märke är [namn, uppnått, beskrivning]. */
function badges() {
  const D = S.disc;
  const C = Object.keys(PAL);
  const TY = ["Enfärgad", "Randig", "Fläckig", "Tvåfärgad"];
  const has = (c, x) => !!D[c + "|" + x];
  const g = [], k = [], j = [];

  // Hjälp för att visa vilka färger som är klara i Primärfärger och Sekundärfärger.
  const grp = a => a.map(x => [x, !!S.bd[x]]);
  const lst = a => a.map(p => p[0] + (p[1] ? " (klar)" : "")).join(", ");
  const pr = grp(["röd", "gul", "blå"]);
  const se = grp(["orange", "grön", "lila"]);

  /* --- Katter och genetik --- */
  g.push(
    ["Helsvart", !!S.bd.svart, "Avla fram en äkta svart katt."],
    ["Helvit", !!S.bd.vit, "Avla fram en äkta vit katt."],
    ["Primärfärger", pr.every(p => p[1]), "Avla fram en renodlad röd, gul och blå katt: " + lst(pr) + "."],
    ["Sekundärfärger", se.every(p => p[1]), "Avla fram en renodlad orange, grön och lila katt: " + lst(se) + "."]
  );

  // Garderob: en katt av ett visst mönster i alla 12 vanliga färger.
  for (const x of TY) {
    const n = C.filter(c => has(c, x)).length;
    g.push([x + " garderob", n === C.length, "Ha en " + x.toLowerCase() + " katt i alla 12 vanliga färger (" + n + " av 12)."]);
  }

  const rb = ["röd", "orange", "gul", "grön", "blå", "lila"].filter(c => TY.some(x => has(c, x))).length;
  g.push(["Regnbågen", rb === 6, "Ha katter i röd, orange, gul, grön, blå och lila (" + rb + " av 6)."]);

  const best = Math.max(...C.concat(["helsvart", "helvit"]).map(c => TY.filter(x => has(c, x)).length));
  g.push(["Alla fyra mönster", best === 4, "Ha alla fyra mönster i samma färg (" + best + " av 4)."]);

  const nb = Object.values(D).filter(v => v === "b").length;   // bekräftade utseenden
  const nd = Object.keys(D).length;                            // upptäckta utseenden
  [[10, "I"], [25, "II"], [50, "III"]].forEach(a => {
    g.push(["Genetikern " + a[1], nb >= a[0], "Avla fram " + a[0] + " olika kombinationer av färg och mönster (" + Math.min(nb, a[0]) + " av " + a[0] + ")."]);
  });

  g.push(
    ["Konstnären", artUnlocked() || !!S.bd.artcat, "Avla fram alla 56 utseenden (" + nb + " av 56)."],
    ["Hela boken", nd >= 56, "Upptäck alla 56 utseenden (" + nd + " av 56)."],
    ["Dolda skillnader", !!S.bd.twins, "Ha två katter som ser exakt likadana ut men har olika gener."]
  );

  // Legender: hemliga tills de är hittade. De två ovanligaste syns först när de hittats.
  for (const n of ["Findus", "Katten Jansson"]) {
    g.push([S.bd[n] ? "Legend: " + n : "Hemligt märke", !!S.bd[n], "Något mycket, mycket sällsynt."]);
  }
  for (const n of ["Guldkatten", "Månkatten"]) {
    if (S.bd[n]) g.push(["Legend: " + n, true, ""]);
  }

  /* --- Kullar --- */
  k.push(
    ["Regnbågsfamiljen", !!S.bd.kRegn, "En kull med minst 4 olika färger."],
    ["Mönsterlotteriet", !!S.bd.kLott, "En kull där alla fyra mönster finns."],
    ["Fyrtal", !!S.bd.kFyr, "En kull med fyra ungar med exakt samma utseende."],
    ["En av varje", !!S.bd.kEn, "En kull med fyra ungar i samma färg men olika mönster."],
    ["Den perfekta blandningen", !!S.bd.kPerf, "En kull där alla ungar har olika färg och mönster."]
  );

  /* --- Överraskningar (hemliga tills de är hittade) --- */
  const s = [];
  for (const a of [["olika", "Olikögd"], ["pixel", "Pixelkatt"], ["regn", "Regnbågskatt"], ["kam", "Kameleont"]]) {
    s.push([S.bd["s_" + a[0]] ? "Överraskning: " + a[1] : "Hemligt märke", !!S.bd["s_" + a[0]], "Något oväntat i en kull."]);
  }

  /* --- Jul --- */
  j.push(
    [S.bd.s_pepp ? "Julöverraskning: Pepparkakskatten" : "Hemligt julmärke", !!S.bd.s_pepp, "Något som bara dyker upp i juletid."],
    [S.bd.tre ? "Tre gubbar" : "Hemligt julmärke", !!S.bd.tre, "Något som hör julen till."]
  );
  const sa = !!S.bd["Santas little helper"];
  j.push([sa ? "Legend: Santas little helper" : "Hemligt julmärke", sa, "Något som bara dyker upp i juletid."]);

  return { g, k, s, j };
}

/* ---------------------------------------------------------------
   Konstnärens atelje
   --------------------------------------------------------------- */

/* Bygger generna till en designad katt av valen i ateljén (a).
   Utseendet blir precis som valt. De dolda anlagen slumpas när real är true. */
function artGenes(a, real) {
  const order = GENES.P.a;
  const i = order.indexOf(a.pat);
  const rnd = x => x[real ? Math.floor(Math.random() * x.length) : 0];
  const p2 = rnd(order.slice(i));     // det dolda mönsteranlaget är samma eller svagare än det valda, så det valda syns

  // pair: ett par anlag med n stycken "hi" av två (n=2 båda, n=1 ett, annars inga)
  const pair = (n, hi, lo) => n >= 2 ? [hi, hi] : n === 1 ? [hi, lo] : [lo, lo];
  const sz = +a.size, de = +a.dens;

  // Strumpor och svansspets: ett W om det är valt, det andra anlaget slumpas.
  const dom = on => on ? ["W", real && Math.random() < .5 ? "W" : "o"] : ["o", "o"];

  return {
    H: [a.col, a.col],               // ren grundfärg
    K: [a.mark, a.mark],             // ren teckningsfärg
    P: [a.pat, p2],
    S1: pair(Math.min(2, sz), "g", "k"), S2: pair(Math.max(0, sz - 2), "g", "k"),    // storlek 0-4
    T1: pair(Math.min(2, de), "m", "f"), T2: pair(Math.max(0, de - 2), "m", "f"),    // täthet 0-4
    N1: ["h", "l"], N2: ["h", "l"], N3: ["h", "l"],                                   // medelnyans
    Z: ["n", "n"],
    PW: dom(a.paws),
    TT: dom(a.tip)
  };
}