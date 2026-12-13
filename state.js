/* Djur.nu – state.js: State, spara och ladda
 *
 * Här ligger spelets tillstånd (S) och allt som sparar eller läser det.
 * Övriga filer läser och ändrar S direkt.
 */

/* Nyckeln som sparningen ligger under i webbläsaren (localStorage). */
const SAVE_KEY = "djurnu-prototyp-v1";

/* ---------------------------------------------------------------
   S = hela spelets tillstånd.
   Det som sparas till webbläsaren (se save) är katterna, märken,
   upptäckter, projekt och dagboken. Resten är bara vad som visas
   just nu och nollställs när sidan laddas om.
   --------------------------------------------------------------- */
let S = {
  /* --- Samlingen (sparas) --- */
  cats: [],        // katterna du har just nu
  n: 0,            // räknare som ger varje ny katt ett eget id
  pend: [],        // ny kull som väntar på att du väljer vilka du behåller
  chk: {},         // vilka ungar i kullen som är ikryssade (kattens id -> true/false)
  gone: {},        // släppta katter, sparas för stamtavlan (id -> namn, kön, färg, föräldrar)

  /* --- Framsteg (sparas) --- */
  disc: {},        // upptäckta utseenden: "färg|typ" -> "u" (upptäckt) eller "b" (bekräftad)
  bd: {},          // märken och andra engångshändelser som är avklarade
  log: [],         // avelsdagboken
  proj: [],        // avelsprojekt
  pit: { s: 0, v: 0 },   // dold räknare som ökar chansen för helsvart (s) och helvit (v)
  seenFaq: false,  // har spelaren sett eller dolt hjälpen för nya spelare

  /* --- Vad som visas just nu --- */
  view: "list",    // vilken sida som visas
  sel: null,       // vald katt (för kattens egen sida)
  note: null,      // meddelande överst på sidan: { id, text }
  finds: [],       // fynd efter senaste parningen
  // (S.cel sätts först vid en parning: visar konfetti en gång när en legend föds)

  /* --- Mina katter: filter, sortering och markering --- */
  q: "",           // namn börjar på
  sex: "",         // filter på kön
  type: "",        // filter på typ
  col: "",         // filter på färg
  favO: false,     // bara favoriter
  sort: "ageD",     // sortering
  pics: true,      // visa bilder
  lim: 12,         // hur många katter som visas innan "Visa fler"
  mkm: false,      // läget "Markera flera" är på
  mk: {},          // markerade katter (id -> true/false)
  rel: false,      // väntar på bekräftelse innan katt(er) släpps
  reset: false,    // väntar på bekräftelse innan "Börja om"

  /* --- Para --- */
  m: "",           // vald mamma (id)
  f: "",           // vald pappa (id)
  litter: [],      // gammalt fält som inte används längre

  /* --- Avelspartner --- */
  fc: "",          // katten du söker partner till
  tt: "",          // önskad typ
  tc: "",          // önskad färg

  /* --- Projekt --- */
  ps: {},          // markerade kandidater i varje projekt (projekt-id -> { katt-id: true })

  /* --- Konstnärens atelje --- */
  at: { name: "", sex: "female", col: "röd", mark: "blå", pat: "T", size: 2, dens: 2, paws: false, tip: false },
  artc: false,     // väntar på bekräftelse innan konstnärens katt skapas

  /* --- Övrigt --- */
  genes: false,    // visa gener på kattens sida
  tip: null        // vilken genförklaring som är öppen
};

/* ---------------------------------------------------------------
   Spara och ladda
   --------------------------------------------------------------- */

/* Sparar det som ska finnas kvar nästa gång sidan öppnas. */
function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      cats: S.cats,
      n: S.n,
      log: S.log,
      proj: S.proj,
      pend: S.pend,
      gone: S.gone,
      disc: S.disc,
      bd: S.bd,
      faq: S.seenFaq,
      pit: S.pit,
      rv: 2,   // version av regeln för primärfärger
      sf: 2    // version av rensningen av strumpor och svansspetsar
    }));
  } catch (e) {}
}

/* Läser in en sparning. Returnerar true om det fanns en sparning att läsa. */
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");

    if (d && d.cats && d.cats.length) {
      // Grunddata
      S.cats = d.cats;
      S.n = d.n;
      S.log = d.log || [];
      S.proj = d.proj || [];
      S.pend = d.pend || [];
      S.gone = d.gone || {};
      S.disc = d.disc || {};
      S.bd = d.bd || {};
      S.pit = d.pit || { s: 0, v: 0 };

      // Engångsrensning: katter som fick strumpor och svansspets av misstag
      // när de generna lades till får tillbaka sina vanliga anlag.
      if (d.sf !== 2) {
        S.cats.concat(S.pend).forEach(c => {
          if (c.g) {
            c.g.PW = ["o", "o"];
            c.g.TT = ["o", "o"];
          }
        });
      }

      // Engångsrensning: primärfärgsmärkena räknas om efter att regeln ändrades.
      if (d.rv !== 2) {
        ["röd", "gul", "blå"].forEach(x => delete S.bd[x]);
      }

      // Gamla sparningar har inget värde för hjälpen. De räknas som att spelaren sett den.
      S.seenFaq = d.faq !== undefined ? d.faq : true;

      // Fyll i gener som saknas på gamla katter och räkna om upptäckter och märken.
      S.cats.forEach(fillGenes);
      S.cats.forEach(record);
      twinCheck();

      return true;
    }
  } catch (e) {}

  return false;
}

/* ---------------------------------------------------------------
   Hjälpfunktioner för katterna
   --------------------------------------------------------------- */

/* Hittar en katt i samlingen utifrån id. */
const byId = id => S.cats.find(c => c.id === id);

/* Släpper katterna med de angivna id:na. De tas bort ur samlingen men sparas
   i S.gone, så att stamtavlorna inte går sönder. */
function release(ids) {
  for (const id of ids) {
    const c = byId(id);
    if (!c) continue;
    S.gone[id] = {
      name: c.name,
      sex: c.sex,
      color: pheno(c).color,
      motherId: c.motherId,
      fatherId: c.fatherId
    };
  }

  S.cats = S.cats.filter(c => !ids.includes(c.id));
  S.proj.forEach(p => p.cats = p.cats.filter(x => !ids.includes(x.id)));

  // Rensa val som pekade på en katt som nu är borta.
  if (ids.includes(S.m)) S.m = "";
  if (ids.includes(S.f)) S.f = "";
  if (ids.includes(S.fc)) S.fc = "";

  save();
}

/* Gör en textkod av hela samlingen, för säkerhetskopian. */
function exportCode() {
  return "DJURNU1:" + btoa(unescape(encodeURIComponent(JSON.stringify({
    cats: S.cats,
    n: S.n,
    log: S.log,
    proj: S.proj,
    pend: S.pend,
    gone: S.gone,
    disc: S.disc,
    bd: S.bd,
    pit: S.pit,
    sf: 2
  }))));
}