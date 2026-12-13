/* Djur.nu – pairing.js: Ihopparning och generering
 *
 * Här skapas nya katter: slumpkatter, kattungar vid parning och
 * kullarna som väntar på att du väljer vilka du behåller.
 */

/* ---------------------------------------------------------------
   Chanser och gränser som går att justera
   --------------------------------------------------------------- */
const ODDS = {
  /* Äkta svart och äkta vit */
  trueColorBase: .0003,      // grundchans att en unge direkt blir helsvart eller helvit
  trueColorPerShare: .025,   // extra chans när föräldrarna har mycket svart (eller kräm) i färganlagen
  carrierBase: .0005,        // grundchans att ett anlag blir "bärare" av äkta färg
  carrierPerShare: .03,      // extra chans för bärare, på samma sätt
  passOn: .9,                // chans att ett äkta anlag förs vidare till ungen
  pityStep: .003,            // otursskydd: så mycket ökar chansen per kull utan träff
  pityMax: .15,              // otursskyddets tak

  /* Legender och julkatter */
  santa: .03,                // två röda föräldrar i juletid: Santas little helper
  pepparkaka: .05,           // två bruna föräldrar i juletid: pepparkakskatten
  legendUltra: .0001,        // Guldkatten och Månkatten (delar på chansen)
  legendAny: .001,           // Findus och Katten Jansson (delar på resten upp till denna gräns)

  /* Överraskningskatter. Gränserna läggs ihop: olika 0,8 %, pixel 0,5 %, regn 0,4 %, kam 0,3 % */
  surprise: { olika: .008, pixel: .013, regn: .017, kam: .020 }
};

/* Namn som slumpas till nya katter. */
const FN = ["Saga", "Molly", "Nala", "Tindra", "Luna", "Stina", "Fia", "Bella", "Ruda", "Pippi", "Kajsa", "Maja", "Vilda", "Tussan", "Smulan", "Ella"];
const MN = ["Murre", "Måns", "Pelle", "Tiger", "Simba", "Nisse", "Gosse", "Charlie", "Sixten", "Totte", "Zorro", "Edvard", "Albin", "Sotis", "Max"];

/* ---------------------------------------------------------------
   Skapa katter
   --------------------------------------------------------------- */

/* Slumpar ett anlag för en gen. */
function randAllele(g) {
  const a = GENES[g].a;
  if (g === "Z") return "n";                                   // äkta färg finns aldrig från början
  if (g === "PW" || g === "TT") return Math.random() < .2 ? "W" : "o";   // strumpor och svansspets: var femte
  return a[Math.floor(Math.random() * a.length)];
}

/* Skapar en helt ny katt med slumpade gener (slumpkatt eller första katterna). */
function founder(sex) {
  const g = {};
  for (const k in GENES) g[k] = [randAllele(k), randAllele(k)];
  return mk(sex, g, null, null);
}

/* Väljer ett namn som ingen katt i samlingen eller kullen redan har.
   Är alla upptagna läggs ett nummer efter ett slumpat namn. */
function pickName(sex) {
  const list = sex === "female" ? FN : MN;
  const used = S.cats.map(c => c.name).concat(S.pend.map(c => c.name));
  const free = list.filter(n => !used.includes(n));

  return free.length
    ? free[Math.floor(Math.random() * free.length)]
    : list[Math.floor(Math.random() * list.length)] + " " + (S.n + 1);
}

/* Bygger en katt av givna gener. m och f är mammans och pappans id (eller null). */
function mk(sex, g, m, f) {
  S.n++;
  return {
    id: "c" + S.n,
    name: pickName(sex),
    sex,
    g,                                               // generna
    seed: Math.floor(Math.random() * 2147483647),   // styr var ränder och fläckar hamnar
    motherId: m,
    fatherId: f,
    mx: 2,                                           // använder den nya färgblandningen (målarfärg)
    bw: [rw(), rw()],                                // hur färganlagen blandas: grundfärg och teckningsfärg
    bornAt: new Date(Date.now() + S.n).toISOString()
  };
}

/* Fyller i gener som saknas på en gammal katt (så att den inte ändrar utseende). */
function fillGenes(c) {
  for (const k in GENES) {
    if (!c.g[k]) {
      c.g[k] = (k === "PW" || k === "TT") ? ["o", "o"] : [randAllele(k), randAllele(k)];
    }
  }
}

/* ---------------------------------------------------------------
   Ärvning
   --------------------------------------------------------------- */

/* Hur stor andel av föräldrarnas grundfärgsanlag som har en viss färg (0 till 1). */
function hShare(m, f, colour) {
  return [...m.g.H, ...f.g.H].filter(a => a === colour).length / 4;
}

/* Ger en kattunge gener: ett slumpat anlag från mamman och ett från pappan för varje gen.
   bs och bv är otursskyddets extra chans för helsvart respektive helvit. */
function inherit(m, f, bs = 0, bv = 0) {
  const g = {};
  for (const k in GENES) {
    g[k] = [m.g[k][Math.random() < .5 ? 0 : 1], f.g[k][Math.random() < .5 ? 0 : 1]];
  }

  // Äkta färg (gen Z): svarta föräldrar ger oftare svart-anlag, kräm-föräldrar vit-anlag.
  const carrierS = ODDS.carrierBase + ODDS.carrierPerShare * hShare(m, f, "svart");
  const carrierV = ODDS.carrierBase + ODDS.carrierPerShare * hShare(m, f, "kräm");
  g.Z = g.Z.map(a => {
    if (a === "n") {                                  // vanligt anlag kan ändras till äkta svart eller vit
      const q = Math.random();
      return q < carrierS ? "s" : q < carrierS + carrierV ? "v" : "n";
    }
    return Math.random() < ODDS.passOn ? a : "n";     // äkta anlag förs inte alltid vidare
  });

  // Direkt helsvart eller helvit (två äkta anlag på en gång).
  if (Math.random() < ODDS.trueColorBase + ODDS.trueColorPerShare * hShare(m, f, "svart") + bs) {
    g.Z = ["s", "s"];
  } else if (Math.random() < ODDS.trueColorBase + ODDS.trueColorPerShare * hShare(m, f, "kräm") + bv) {
    g.Z = ["v", "v"];
  }

  return g;
}

/* Skapar en kattunge av mamma m och pappa f. */
function kitten(m, f, bs, bv) {
  return mk(Math.random() < .5 ? "female" : "male", inherit(m, f, bs, bv), m.id, f.id);
}

/* ---------------------------------------------------------------
   Uppskattning för Avelspartner
   --------------------------------------------------------------- */

/* Simulerar n kullar-ungar mellan m och f. Returnerar hur många som blev varje "typ|färg". */
function sim(m, f, n) {
  const o = {};
  for (let i = 0; i < n; i++) {
    const p = pheno({ g: inherit(m, f), mx: 2, bw: [rw(), rw()] });
    const k = p.type + "|" + p.color;
    o[k] = (o[k] || 0) + 1;
  }
  return o;
}

/* Andelen av utfallen som matchar önskad typ (tt) och färg (tc). Tomt värde betyder "valfri". */
function chance(o, n, tt, tc) {
  let s = 0;
  for (const k in o) {
    const q = k.split("|");
    if ((!tt || q[0] === tt) && (!tc || q[1] === tc)) s += o[k];
  }
  return s / n;
}

/* Gör en kort text av de vanligaste utfallen, till exempel "40% blå, randig". */
function outTxt(o, n, max) {
  return Object.entries(o)
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(e => {
      const q = e[0].split("|");
      return Math.round(e[1] / n * 100) + "% " + q[1] + ", " + q[0].toLowerCase();
    })
    .join(" &middot; ");
}

/* Lägger de fyra första katterna (två tjejer och två killar) i en ny samling. */
function seed() {
  for (const s of ["female", "female", "male", "male"]) {
    const c = founder(s);
    S.cats.push(c);
    record(c);
  }
}

/* ---------------------------------------------------------------
   Parning
   --------------------------------------------------------------- */

/* Slumpar om en nyfödd kattunge blir en legend eller en överraskning.
   Sätter k.legend eller k.surp, och byter namn när det blir något särskilt. */
function rollSpecial(k, m, f) {
  const x = Math.random();
  const bothColour = c => pheno(m).color === c && pheno(f).color === c;

  if (XM && bothColour("röd") && Math.random() < ODDS.santa) {
    k.legend = "Santas little helper";
  } else if (x < ODDS.legendUltra) {
    k.legend = x < ODDS.legendUltra / 2 ? "Guldkatten" : "Månkatten";
  } else if (x < ODDS.legendAny) {
    k.legend = x < (ODDS.legendUltra + ODDS.legendAny) / 2 ? "Findus" : "Katten Jansson";
  }

  if (k.legend) {
    k.name = k.legend;
    return;
  }

  const y = Math.random();
  const s = ODDS.surprise;
  if (XM && bothColour("brun") && Math.random() < ODDS.pepparkaka) {
    k.surp = "pepp";
    k.name = "Pepparkaka";
  } else if (y < s.olika) k.surp = "olika";
  else if (y < s.pixel) k.surp = "pixel";
  else if (y < s.regn) k.surp = "regn";
  else if (y < s.kam) k.surp = "kam";
}

/* Parar mamman (S.m) och pappan (S.f). Kullen hamnar i S.pend och väntar på att du väljer. */
function doBreed() {
  const m = byId(S.m), f = byId(S.f);
  if (!m || !f || S.pend.length || S.cats.length >= MAX) return;

  // Kullstorlek: mindre kullar om en förälder är äkta svart eller vit.
  const rare = pheno(m).tb || pheno(f).tb;
  const n = rare ? 1 + Math.floor(Math.random() * 3) : 2 + Math.floor(Math.random() * 4);

  const before = { ...S.disc };   // för att kunna se vad som blev nytt
  S.pend = [];
  S.chk = {};

  // Otursskydd för helsvart och helvit: gäller när föräldrarna har minst hälften svart (eller kräm).
  const qs = hShare(m, f, "svart") >= .5;
  const qv = hShare(m, f, "kräm") >= .5;
  const bs = qs ? Math.min(ODDS.pityMax, ODDS.pityStep * S.pit.s) : 0;
  const bv = qv ? Math.min(ODDS.pityMax, ODDS.pityStep * S.pit.v) : 0;

  // Skapa ungarna
  for (let i = 0; i < n; i++) {
    const k = kitten(m, f, bs, bv);
    rollSpecial(k, m, f);

    const p = pheno(k);
    k.isNew = !k.legend && !S.disc[p.color + "|" + p.type];   // helt nytt utseende?
    S.pend.push(k);
    record(k);
  }

  // Uppdatera otursskyddet: nollställs vid träff, annars ökar det.
  if (S.pend.some(k => pheno(k).tb === "svart")) S.pit.s = 0; else if (qs) S.pit.s++;
  if (S.pend.some(k => pheno(k).tb === "vit")) S.pit.v = 0; else if (qv) S.pit.v++;

  S.cel = S.pend.some(c => c.legend);   // konfetti om en legend föddes

  // Samla fynd och notiser efter kullen
  const after = S.disc;
  S.finds = Object.keys(after)
    .filter(k => after[k] !== before[k])
    .map(k => k.replace("|", ", ").toLowerCase());
  litterBadges(S.pend).forEach(x => S.finds.push("Kullmärke: " + x));
  S.pend.filter(c => c.surp).forEach(c => S.finds.push("Överraskning: " + SURP[c.surp]));

  // Skriv i dagboken
  S.log.push({
    t: new Date().toISOString(),
    m: m.name,
    f: f.name,
    kids: S.pend.map(c => c.name + " (" + desc(c) + ")"),
    fin: S.finds
  });
  save();
}

/* Behåller de ungar du kryssat i. Resten släpps. */
function doKeep() {
  const kp = S.pend.filter(c => S.chk[c.id]);
  if (kp.length > MAX - S.cats.length) return;   // inte plats för så många

  kp.forEach(c => S.cats.push(c));
  S.note = { text: "Du behöll " + kp.length + " av " + S.pend.length + " katter." };
  S.pend = [];
  S.chk = {};

  twinCheck();
  const xm = xmasCheck();
  if (xm) S.note.text += " " + xm;
  save();
}

/* Lägger till en slumpkatt i samlingen. */
function doAdd() {
  if (S.cats.length >= MAX) {
    S.note = { text: "Du har inga lediga platser. Släpp några katter först." };
  } else {
    const c = founder(Math.random() < .5 ? "female" : "male");
    S.cats.push(c);
    record(c);
    twinCheck();

    S.note = { id: c.id, text: "En ny katt dök upp: " + c.name + " (" + desc(c) + ")" };
    const xm = xmasCheck();
    if (xm) S.note.text += " " + xm;
    save();
  }
  window.scrollTo(0, 0);
}