/* Djur.nu – views.js: Gränssnittets vyer */
const pl = p => p.prim ? (["röd", "gul", "blå"].includes(p.prim) ? "Primärfärg" : "Sekundärfärg") : "";
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])) }
const INFO = { H: "Kroppens färg. Kattens två alleler (färger) är en från varje förälder, och färgen blir ett snitt av dem.", K: "Färgen på ränder och fläckar, och på den andra halvan hos tvåfärgade katter. Ärvs som grundfärgen. Ligger den för nära grundfärgen ändras den så att den syns.", P: "T = randig, M = fläckig, B = tvåfärgad (halva katten i en färg och andra halvan i en annan, gränsen slumpas), S = enfärgad. Den första bokstaven i ordningen T, M, B, S visar sig. De andra kan gå vidare till ungarna.", S1: "Mönstrets storlek. g = grova ränder och stora fläckar, k = smala ränder och små fläckar. Fler g ger större mönster.", T1: "Mönstrets täthet. m = många, f = få. Fler m ger tätare ränder och fler fläckar.", N1: "Små gener som ljusar (h) eller mörkar (l) färgen. Fler h ger en ljusare katt och fler l en mörkare." };
INFO.Z = "Mycket sällsynt. s = äkta svart, v = äkta vit, n = vanlig. Två s ger helsvart och två v helvit. En s och en v ger en slumpad svart, vit eller grå katt. Anlaget uppstår sällan hos avlade ungar, lättare i vissa släkter, ärvs inte alltid vidare, och äkta svarta och vita katter får mindre kullar.";
INFO.PW = "Strumpor: W ger vita tassar. Ärvs dominant, så en W räcker."; INFO.TT = "Vit svansspets: W ger en vit spets på svansen. Ärvs dominant.";
INFO.S2 = INFO.S1; INFO.T2 = INFO.T1; INFO.N2 = INFO.N1; INFO.N3 = INFO.N1;
const nm = c => esc(c.name);
const sexTxt = c => c.sex === "female" ? "Tjej" : "Kille";
const desc = c => { const p = pheno(c); return p.type + ", " + p.color };
function nav() {
  const tabs = [["list", "Mina katter"], ["mate", "Para" + (S.pend.length ? " (" + S.pend.length + " väntar)" : "")], ["find", "Avelspartner"], ["proj", "Projekt"], ["book", "Upptäckarbok"]].map(([v, x]) => `<button data-a="view" data-v="${v}" class="${S.view === v ? "on" : ""}">${x}</button>`).join("");
  document.getElementById("nav").innerHTML = `<div class="tabs">${tabs}</div><div class="acts"><button class="help${S.view === "faq" ? " on" : ""}" data-a="view" data-v="faq">? Så funkar det</button><button class="add" data-a="add">+ Ny slumpkatt</button></div>`
}
function helpBanner() { return !S.seenFaq && S.view !== "faq" ? `<div class="box" style="background:#d9ebff;border-color:#1a5fb4"><b>Ny här?</b> Börja med <span class="lnk" data-a="view" data-v="faq">Så funkar det</span>. <span class="lnk" data-a="hideHelp">Dölj</span></div>` : "" }
function banner() { if (S.note && !S.note.id) return `<div class="box" style="background:#fff3b0;border-color:#d9b400"><b>${esc(S.note.text)}</b></div>`; const c = S.note && byId(S.note.id); return c ? `<div class="box" style="background:#fff3b0;border-color:#d9b400"><div class="cat" data-a="open" data-id="${c.id}"><img src="${pic(c)}" alt=""><div><b>${esc(S.note.text)}</b><br>Tryck för att se katten.</div></div></div>` : "" }
function bookView() {
  const f = found(), types = ["Enfärgad", "Tvåfärgad", "Randig", "Fläckig"];
  const n = Object.keys(f).length, b = Object.values(f).filter(v => v === "b").length, sw = { helsvart: "#000", helvit: "#fff" };
  const book = `<div class="box" style="border:3px solid #2f6b9e"><h2 class="hd hd-book">Upptäckarbok${n >= 56 ? " <span style=\"color:#ffd95a\">★</span>" : ""}</h2><p class="small"><span style="border:2px dashed #d9a400;background:#fff8d6;padding:1px 6px">Upptäckt</span> du har haft en katt med utseendet. <span style="border:3px solid #2e8b2e;background:#dff3d8;padding:1px 6px"><b>Bekräftad</b></span> du har avlat fram en kattunge med utseendet. Grå siluett: ännu inte funnen. Hittills ${n} av 56 upptäckta och ${b} bekräftade.</p>
 <div style="overflow-x:auto"><table><tr><th>Färg</th>${types.map(x => `<th>${x}${ALLC().every(c => f[c + "|" + x]) ? " <span style=\"color:#d9a400\">★</span>" : ""}</th>`).join("")}</tr>${ALLC().map(c => `<tr><td><span style="display:inline-block;width:12px;height:12px;background:${sw[c] || PAL[c]};border:1px solid #000"></span> ${c}${types.every(x => f[c + "|" + x]) ? " <span style=\"color:#d9a400\">★</span>" : ""}</td>${types.map(x => {
    const s = f[c + "|" + x]; const st = s === "b" ? "border:3px solid #2e8b2e;background:#dff3d8" : s === "u" ? "border:2px dashed #d9a400;background:#fff8d6" : "border:2px solid #c9c9c9;background:#eee";
    return `<td style="${st};text-align:center;padding:3px"><img src="${s ? repPic(c, x) : silPic()}" style="width:80px;height:auto;display:block;margin:0 auto" alt=""><div class="small">${s === "b" ? "<b>Bekräftad</b>" : s === "u" ? "Upptäckt" : "Okänd"}</div></td>`
  }).join("")}</tr>`).join("")}</table></div></div>`;
  const B = badges(), gr = l => `<div class="badges">${l.map(x => `<div class="badge${x[1] ? " got" : ""}"><b>${x[0]}</b><br><span class="small">${x[1] ? "Uppnått!" : x[2]}</span></div>`).join("")}</div>`;
  const bad = `<div class="box" style="border:3px solid #b8860b"><h2 class="hd hd-badge">Märken</h2><h3 class="sub">Katter och genetik</h3>${gr(B.g)}<h3 class="sub">Kullar</h3>${gr(B.k)}<h3 class="sub">Överraskningar</h3>${gr(B.s)}${XM || B.j.some(x => x[1]) ? `<h3 class="sub">Jul</h3>${gr(B.j)}` : ""}</div>`;
  const artBox = S.bd.artcat ? "" : artUnlocked() ? `<div class="box art"><b>Konstnärens atelje är öppet!</b> Du har avlat fram alla utseenden. Som belöning får du designa en egen katt. <button class="btn" data-a="view" data-v="atelje">Öppna ateljén</button></div>` : "";
  return artBox + book + bad + logView()
}
function projCard(p) {
  const goal = [p.tc, p.tt && p.tt.toLowerCase()].filter(Boolean).join(", ") || "inget särskilt mål";
  const done = p.done;
  return `<div class="box"><b>${esc(p.name)}</b> <span class="small">Mål: ${goal}</span>${done ? `<div style="background:#dff3d8;border:1px solid #2e8b2e;padding:4px;margin:4px 0">Klart! ${byId(done.id) ? `<span class="lnk" data-a="open" data-id="${done.id}">${esc(done.name)}</span>` : esc(done.name)} uppfyller målet.</div>` : ""}
 ${p.cats.length ? p.cats.map(x => { const c = byId(x.id); return c ? `<div class="cat"><input type="checkbox" id="pc_${p.id}_${c.id}"${(S.ps[p.id] || {})[c.id] ? " checked" : ""}><img src="${pic(c)}" alt="" data-a="open" data-id="${c.id}"><div><b>${c.fav ? "★ " : ""}${nm(c)}</b> (${sexTxt(c)}, ${desc(c)})<br><input type="text" id="pn_${p.id}_${c.id}" value="${esc(x.note || "")}" placeholder="Anteckning" size="22"><br><span class="lnk" data-a="mateWith" data-id="${c.id}">Para</span> &middot; <span class="lnk" data-a="projRm" data-p="${p.id}" data-id="${c.id}">Ta bort</span></div></div>` : "" }).join("") : '<div class="small">Inga kandidater än.</div>'}
 ${p.cats.length > 1 ? `<p><button class="btn" data-a="projPair" data-p="${p.id}">Para markerade</button> <span class="small">Markera en tjej och en kille.</span></p>` : ""}<div class="small"><span class="lnk" data-a="projDel" data-p="${p.id}">Radera projektet</span></div></div>`
}
function projView() {
  const o = (v, x) => `<option value="${v}">${x}</option>`;
  return `<div class="box"><h2 style="margin-top:0">Avelsprojekt</h2><p class="small">Ett projekt är ett mål, till exempel en viss färg och typ. Lägg katter du vill testa som kandidater med knappen Lägg i projekt på en katts sida.</p>
 <p><input type="text" id="pnm" placeholder="Namn på projekt" size="16"> <select id="ptt">${o("", "Valfri typ")}${["Enfärgad", "Tvåfärgad", "Randig", "Fläckig"].map(x => o(x, x)).join("")}</select> <select id="ptc">${o("", "Valfri färg")}${ALLC().map(x => o(x, x)).join("")}</select> <button class="btn" data-a="newProj">Skapa</button></p></div>${S.proj.map(projCard).join("")}`
}
function logStats() {
  const kids = S.log.reduce((s, e) => s + e.kids.length, 0), leg = S.log.reduce((s, e) => s + e.kids.filter(k => ["Findus (", "Katten Jansson (", "Guldkatten (", "Månkatten (", "Santas little helper ("].some(n => k.startsWith(n))).length, 0);
  return S.log.length ? `<p class="small"><b>Statistik:</b> ${S.log.length} kullar och ${kids} födda ungar, varav ${leg} legendariska. Kullar från innan dagboken fanns räknas inte med.</p>` : ""
}
function logView() { return `<details class="box"><summary style="cursor:pointer"><b>Avelsdagbok</b> <span class="small">(${S.log.length} parningar)</span></summary>${logStats()}${S.log.length ? [...S.log].reverse().map(e => `<p><b>${e.t.slice(0, 10)}</b> ${esc(e.m)} och ${esc(e.f)} fick ${e.kids.length} ungar: ${e.kids.map(esc).join(", ")}.${e.fin.length ? `<br><b>Nytt fynd:</b> ${e.fin.join(", ")}` : ""}</p>`).join("") : "Inga parningar än."}</details>` }
function backupView() {
  return `<div class="box"><h2 style="margin-top:0">Säkerhetskopia</h2>
 <p>Spara koden nedan på ett säkert ställe, till exempel i en anteckningsapp eller i ett mejl till dig själv. Klistra in den längre ner för att få tillbaka katterna, till exempel på en annan enhet.</p>
 <p><b>Spara</b></p><textarea id="bk" readonly rows="5" style="width:100%">${exportCode()}</textarea>
 <p><button class="btn" data-a="bkCopy">Kopiera koden</button></p>
 <p><b>Återställ</b></p><textarea id="bi" rows="5" style="width:100%" placeholder="Klistra in koden här">${esc(S.bi || "")}</textarea>
 <p><button class="btn" data-a="bkImport">${S.bkc ? "Säker? Det ersätter alla dina nuvarande katter" : "Återställ från kod"}</button></p>
 <div><b>${esc(S.bkmsg || "")}</b></div></div>`
}
function ateljeView() {
  const a = S.at, o = (v, x, cur) => `<option value="${v}"${String(cur) === String(v) ? " selected" : ""}>${x}</option>`;
  const cols = Object.keys(PAL), pv = draw({ id: "artprev", g: artGenes(a, false), seed: 4242, sex: a.sex, art: true }), num = (id, cur) => `<select id="${id}">${[0, 1, 2, 3, 4].map(n => o(n, n, cur)).join("")}</select>`;
  return `<p><span class="lnk" data-a="view" data-v="book">&laquo; Tillbaka</span></p><div class="box art"><h2 style="margin-top:0">Konstnärens atelje</h2><p class="small">Designa din egen katt. Utseendet blir precis som du väljer, men de dolda anlagen slumpas. Du kan bara skapa en.</p>
 <img class="big" src="${pv}" alt="">
 <p>Namn: <input type="text" id="at_name" value="${esc(a.name)}" placeholder="Valfritt" size="12"> Kön: <select id="at_sex">${o("female", "Tjej", a.sex)}${o("male", "Kille", a.sex)}</select></p>
 <p>Grundfärg: <select id="at_col">${cols.map(c => o(c, c, a.col)).join("")}</select> Teckningsfärg: <select id="at_mark">${cols.map(c => o(c, c, a.mark)).join("")}</select></p>
 <p>Mönster: <select id="at_pat">${o("T", "Randig", a.pat)}${o("M", "Fläckig", a.pat)}${o("B", "Tvåfärgad", a.pat)}${o("S", "Enfärgad", a.pat)}</select></p>
 <p>Storlek: ${num("at_size", a.size)} Täthet: ${num("at_dens", a.dens)} <span class="small">(0 till 4)</span></p>
 <p><label><input type="checkbox" id="at_paws"${a.paws ? " checked" : ""}> Strumpor</label> <label><input type="checkbox" id="at_tip"${a.tip ? " checked" : ""}> Vit svansspets</label></p>
 <p><button class="btn" data-a="artMake">${S.artc ? "Säker? Du kan bara skapa en katt" : "Skapa katten"}</button></p></div>`
}
function faqView() {
  const q = (a, b) => `<details style="border-bottom:1px dotted var(--line);padding:6px 0"><summary style="cursor:pointer"><b>${a}</b></summary><p>${b}</p></details>`;
  return `<div class="box"><h2 style="margin-top:0">Så funkar det</h2>` + [
    q("Vad är det här?", "En liten avelssida där du parar virtuella katter och ser hur färg och mönster ärvs. Målet är att upptäcka så många utseenden som möjligt: 14 färger gånger 4 mönster är 56."),
    q("Hur funkar generna?", "Varje katt har två anlag för varje egenskap, ett från mamman och ett från pappan. Ibland syns bara det ena. Det andra kan ändå gå vidare till ungarna, så två katter kan få en unge som inte liknar någon av dem. Under “Visa gener” på en katts sida ser du anlagen."),
    q("Hur bestäms färgen?", "Grundfärgen blandas av de två färganlagen som målarfärg: gult och blått blir grönt, rött och gult blir orange och rött och blått blir lila. Färger som ligger mitt emot varandra, som rött och grönt, blir gråa eller bruna. Teckningsfärgen är en egen gen för ränder, fläckar och den andra halvan hos tvåfärgade katter. Små nyansgener gör katten lite ljusare eller mörkare, och därför kan syskon se olika ut."),
    q("Vilka mönster finns det?", "Randig, fläckig, tvåfärgad och enfärgad. Randig visar sig före fläckig, som visar sig före tvåfärgad, och enfärgad kommer sist. Därför kan två randiga katter få en fläckig unge. Två andra gener styr hur stora och täta ränderna och fläckarna blir. Tvåfärgade katter har hälften av kroppen i varje färg, och var gränsen går slumpas."),
    q("Vad är dolda anlag?", "Anlag som katten bär på men inte visar. Du kan bara ta reda på dem genom att avla: ju fler ungar en katt får, desto mer vet du."),
    q("Finns det äkta svarta och vita katter?", "Ja, men de är mycket sällsynta och du får själv lista ut hur de uppstår. De ger märken i Upptäckarboken."),
    q("Hur parar jag katter?", "Gå till Para, välj en mamma och en pappa och tryck på Para. Du kan också använda “Para den här katten” på en katts sida. Du får 2–5 ungar."),
    q("Vad händer med kullen?", "Du bockar i de ungar du vill behålla, och resten släpps. Alla utseenden räknas ändå som upptäckta. Du måste hantera kullen innan du kan para igen."),
    q("Varför max 100 katter?", "För att du ska behöva välja vilka anlag du tar med dig. Du kan släppa katter utan att förlora dina fynd, för Upptäckarboken, märkena och avklarade projekt sparas permanent. En släppt katt finns kvar i stamtavlan som “släppt”."),
    q("Vad betyder Upptäckt och Bekräftad?", "Upptäckt betyder att du har haft en katt med utseendet, till exempel en slumpkatt. Bekräftad betyder att du har avlat fram en kattunge med utseendet."),
    q("Vad betyder Ensam i sitt slag?", "Katten är den enda i din samling med sitt utseende. Tänk dig för innan du släpper den: fyndet finns kvar i boken, men du har inte längre anlagen för att få fram utseendet igen."),
    q("Vad används stjärnor och projekt till?", "Stjärnan markerar katter du vill komma ihåg. Ett avelsprojekt är ett mål, till exempel blå och randig. Du lägger kandidater i projektet, skriver anteckningar och går direkt till parning. Projektet markeras som klart när du har avlat fram målet."),
    q("Vad gör Avelspartner?", "Du väljer en katt och ett mål och får en grov fingervisning om vilka partners som är värda att testa: Osannolik, Möjlig eller Lovande. Resten får du prova dig fram till."),
    q("Hur sparas mina katter?", "I webbläsaren du använder just nu. De följer inte med till en annan telefon, dator eller webbläsare, och de försvinner om du rensar webbläsardata. Under Mina katter, längst ner, finns Säkerhetskopia där du kan spara en kod och återställa från den.")
  ].join("") + `</div>`
}
function render() {
  nav(); const m = document.getElementById("main"); let h;
  if (S.view === "list") h = listView();
  else if (S.view === "mate") h = mateView();
  else if (S.view === "find") h = findView();
  else if (S.view === "book") h = bookView();
  else if (S.view === "log") h = logView();
  else if (S.view === "proj") h = projView();
  else if (S.view === "faq") h = faqView();
  else if (S.view === "backup") h = backupView();
  else if (S.view === "atelje") h = ateljeView();
  else h = catView(byId(S.sel));
  m.innerHTML = helpBanner() + banner() + h; S.cel = false; if (S.view === "list") fill();
}
function opt(v, t, cur) { return `<option value="${v}"${cur === v ? " selected" : ""}>${t}</option>` }
function listView() {
  return `<div class="box"><div class="row">
 <label>Namn börjar på <input type="text" id="fq" size="6" value="${esc(S.q)}"></label>
 <label>Kön <select id="fs">${opt("", "Alla", S.sex)}${opt("male", "Kille", S.sex)}${opt("female", "Tjej", S.sex)}</select></label>
 <label>Typ <select id="ft">${opt("", "Alla", S.type)}${["Enfärgad", "Tvåfärgad", "Randig", "Fläckig"].map(t => opt(t, t.replace("ad", "ade"), S.type)).join("")}</select></label>
 <label>Färg <select id="fcl">${opt("", "Alla", S.col)}${[...new Set(S.cats.map(c => pheno(c).color))].sort().map(x => opt(x, x, S.col)).join("")}</select></label>
 <label>Sortering <select id="fo">${opt("age", "Ålder: äldst först", S.sort)}${opt("ageD", "Ålder: yngst först", S.sort)}${opt("name", "Namn", S.sort)}${opt("color", "Färg", S.sort)}</select></label>
 <label><input type="checkbox" id="fv"${S.favO ? " checked" : ""}> Bara favoriter</label>
 <label><input type="checkbox" id="fp"${S.pics ? " checked" : ""}> Visa bild</label></div></div><div class="box" id="grid"></div>
 <div class="small">Alla katter sparas i din webbläsare. <span class="lnk" data-a="view" data-v="backup">Säkerhetskopia</span> &middot; <span class="lnk" data-a="reset">${S.reset ? "Klicka igen för att radera alla och börja om" : "Börja om"}</span></div>`
}
function vis() {
  const l = S.cats.filter(c => (!S.q || c.name.toLowerCase().startsWith(S.q.toLowerCase())) && (!S.sex || c.sex === S.sex) && (!S.type || pheno(c).type === S.type) && (!S.col || pheno(c).color === S.col) && (!S.favO || c.fav));
  const cmp = { age: (a, b) => a.bornAt < b.bornAt ? -1 : 1, ageD: (a, b) => a.bornAt < b.bornAt ? 1 : -1, name: (a, b) => a.name.localeCompare(b.name, "sv"), color: (a, b) => pheno(a).color.localeCompare(pheno(b).color, "sv") || a.name.localeCompare(b.name, "sv") };
  return l.sort((a, b) => (b.legend ? 1 : 0) - (a.legend ? 1 : 0) || cmp[S.sort](a, b));
}
function fill() {
  const l = vis(), show = l.slice(0, S.lim), cnt = {};
  for (const c of S.cats) { const p = pheno(c), k = p.color + "|" + p.type; cnt[k] = (cnt[k] || 0) + 1 }
  const favs = S.cats.filter(c => c.fav).length, mkn = Object.values(S.mk).filter(Boolean).length;
  let h = `<div class="small">Du har ${S.cats.length} av ${MAX} katter (${favs} favoriter). Visar ${show.length} av ${l.length}.</div>
 <p><button class="btn" data-a="mkmode">${S.mkm ? "Klar med markering" : "Markera flera"}</button>${S.mkm ? ` <button class="btn" data-a="mkall">Markera alla som visas</button> <button class="btn" data-a="relMk">${S.rel === "mk" ? "Säker? Släpp " + mkn + " för alltid" : "Släpp markerade (" + mkn + ")"}</button>` : ""}</p>`;
  h += show.length ? show.map(c => {
    const p = pheno(c), tag = cnt[p.color + "|" + p.type] === 1 ? ` <span class="small">[Ensam i sitt slag]</span>` : "";
    const inner = `${S.pics ? `<img src="${pic(c)}" alt="">` : ""}<div><b>${c.fav ? "★ " : ""}${nm(c)}</b>${tag}${c.legend ? " <span class=\"small\">[Legend]</span>" : ""}${p.prim ? " <span class=\"small\"><b>[" + pl(p) + "]</b></span>" : ""}${c.surp ? " <span class=\"small\"><b>[" + SURP[c.surp] + "]</b></span>" : ""}<br>${sexTxt(c)}<br>${desc(c)}</div>`;
    return S.mkm ? `<div class="cat${c.legend ? " leg" : c.art ? " art" : ""}"><input type="checkbox" id="sl_${c.id}"${S.mk[c.id] ? " checked" : ""}>${inner}</div>` : `<div class="cat${c.legend ? " leg" : c.art ? " art" : ""}" data-a="open" data-id="${c.id}">${inner}</div>`
  }).join("") : "Inga katter matchar filtret.";
  if (l.length > show.length) h += `<p><button class="btn" data-a="more">Visa fler</button></p>`;
  document.getElementById("grid").innerHTML = h;
}
function sel(id, sex, cur) { return `<select id="${id}"><option value="">Välj...</option>${S.cats.filter(c => c.sex === sex).map(c => `<option value="${c.id}"${cur === c.id ? " selected" : ""}>${nm(c)} (${desc(c)})</option>`).join("")}</select>` }
function mateView() {
  const m = byId(S.m), f = byId(S.f);
  const pv = c => c ? `<div style="width:46%"><img class="big" src="${pic(c)}" alt="" data-a="open" data-id="${c.id}" style="cursor:pointer"><div class="small">${c.sex === "female" ? "Mamma" : "Pappa"}</div><b class="lnk" data-a="open" data-id="${c.id}">${nm(c)}</b><br>${pheno(c).color}, ${pheno(c).type.toLowerCase()}<div class="small" style="margin-top:4px"><b>Genetisk information</b><br>Mönster: ${pheno(c).type.toLowerCase()} synligt (känt utseende)<br>Dolda anlag: ${S.cats.filter(k => k.motherId === c.id || k.fatherId === c.id).length >= 3 ? "delvis undersökta" : "okänt (ej undersökt)"}</div></div>` : `<div style="width:46%" class="small">Ingen vald</div>`;
  return `<div class="box"><h2 style="margin-top:0">Para två katter</h2>
 <p>Mamma: ${sel("sm", "female", S.m)}</p><p>Pappa: ${sel("sf", "male", S.f)}</p>
 <div class="row" style="align-items:flex-start">${pv(m)}${pv(f)}</div><p><button class="btn" data-a="breed"${m && f && !S.pend.length && S.cats.length < MAX ? "" : " disabled"}>Para!</button> <span class="small">${S.pend.length ? "Hantera kullen nedan först." : S.cats.length >= MAX ? "Inga lediga platser. Släpp några katter först." : ""}</span></p></div>
 ${S.finds.length ? `<div class="box" style="background:#fff3b0;border-color:#d9b400"><b>Nytt fynd i Upptäckarboken!</b><br>${S.finds.join(" &middot; ")}</div>` : ""}${pendBox()}`
}
function confetti() {
  const cols = ["#f2b800", "#e0301e", "#2f7bff", "#2fc23a", "#a03cff", "#ff62b0"]; let h = "";
  for (let i = 0; i < 50; i++)h += `<i style="left:${Math.random() * 100}%;background:${cols[i % 6]};animation-delay:${(Math.random() * 1.2).toFixed(2)}s;animation-duration:${(2 + Math.random() * 1.5).toFixed(2)}s"></i>`; return h
}
function surpBanner() { return S.pend.filter(c => c.surp).map(c => `<div class="legbox" style="background:linear-gradient(135deg,#dff0ff,#ffe0f5);border-color:#7a6ad8"><div style="font-size:20px;font-weight:bold">Överraskning!</div>${esc(c.name)} är en ${SURP[c.surp]}.</div>`).join("") }
function legBanner() { const l = S.pend.find(c => c.legend); return l ? `<div class="legbox"><div class="conf">${S.cel ? confetti() : ""}</div><div style="font-size:22px;font-weight:bold">Legendarisk katt!</div>${esc(l.legend)} har fötts i din kull.</div>` : "" }
function pendBox() {
  if (!S.pend.length) return ""; const free = MAX - S.cats.length, n = S.pend.filter(c => S.chk[c.id]).length, cnt = {};
  for (const c of S.cats) { const p = pheno(c); cnt[p.color + "|" + p.type] = 1 }
  return `${legBanner()}${surpBanner()}<h2>Ny kull: välj vilka du vill behålla</h2><div class="box"><p class="small">Du har ${free} lediga platser. Katter du inte bockar i släpps när du bekräftar. Alla utseenden räknas ändå som upptäckta.</p><div class="litter">${S.pend.map(c => { const p = pheno(c); return `<div${c.legend ? ' class="leg"' : ""}><img src="${pic(c)}" alt=""><label><input type="checkbox" id="kp_${c.id}"${S.chk[c.id] ? " checked" : ""}> <b>${nm(c)}</b></label><br>${sexTxt(c)}, ${desc(c)}${c.legend ? "<br><b>Legendarisk katt!</b>" : ""}${pheno(c).prim ? "<br><b>" + pl(pheno(c)) + ": " + pheno(c).prim + "</b>" : ""}${c.isNew ? "<br><b>Nytt fynd</b>" : ""}${!cnt[p.color + "|" + p.type] ? '<br><span class="small">Ingen i samlingen har det här utseendet</span>' : ""}</div>` }).join("")}</div>
 <p><button class="btn" data-a="keepAll">Markera alla</button> <button class="btn" data-a="keep"${n > free ? " disabled" : ""}>Bekräfta (behåll ${n}, släpp ${S.pend.length - n})</button> ${n > free ? `<span class="small">För många markerade. Det finns ${free} lediga platser.</span>` : ""}</p></div>`
}
function findView() {
  const c = byId(S.fc), types = ["Enfärgad", "Tvåfärgad", "Randig", "Fläckig"];
  const o = (v, t, cur) => `<option value="${v}"${cur === v ? " selected" : ""}>${t}</option>`;
  let res = "";
  if (c) {
    const tg = [S.tc, S.tt && S.tt.toLowerCase()].filter(Boolean).join(", ");
    const part = S.cats.filter(k => k.sex !== c.sex).map(k => { const m = c.sex === "female" ? c : k, f = c.sex === "female" ? k : c; const so = sim(m, f, 200); return { k, so, ch: chance(so, 200, S.tt, S.tc) } }).sort((a, b) => b.ch - a.ch);
    res = part.length ? `<div class="box">${part.map(p => `<div class="cat" data-a="pair" data-id="${p.k.id}"><img src="${pic(p.k)}" alt=""><div><b>${nm(p.k)}</b> (${desc(p.k)})<br>${tg ? `Chans för ${tg}: <b>${p.ch < .03 ? "Osannolik" : p.ch < .25 ? "Möjlig" : "Lovande"}</b>` : "Välj vad du vill få för att se vilka som är värda att testa."}</div></div>`).join("")}</div><div class="small">Tryck på en katt för att para.</div>` : "Det finns inga katter av motsatt kön. Lägg till fler med knappen ovan.";
  }
  return `<div class="box"><h2 style="margin-top:0">Hitta avelspartner</h2>
 <p>Katt: <select id="fc"><option value="">Välj katt...</option>${S.cats.map(k => o(k.id, k.name + " (" + sexTxt(k) + ", " + desc(k) + ")", S.fc)).join("")}</select></p>
 <p>Jag vill få: <select id="ftt">${o("", "Valfri typ", S.tt)}${types.map(x => o(x, x, S.tt)).join("")}</select> <select id="ftc">${o("", "Valfri färg", S.tc)}${ALLC().map(x => o(x, x, S.tc)).join("")}</select></p>
 <p class="small">Du får bara en grov fingervisning. Resten får du prova dig fram till, för dolda anlag kan ge överraskningar.</p></div>${res}`
}
function ped(id, d) {
  const c = byId(id) || (S.gone[id] && { ...S.gone[id], id, gone: true }); if (!c) return `<div class="pn empty">okänd</div>`;
  const kids = d > 0 && (c.motherId || c.fatherId) ? `<div class="pk">${ped(c.motherId, d - 1)}${ped(c.fatherId, d - 1)}</div>` : "";
  return `<div class="pr"><div class="pn${c.gone ? " empty" : ""}"${c.gone ? "" : ` data-a="open" data-id="${c.id}"`}><b>${nm(c)}</b><br>${c.sex === "female" ? "Tjej" : "Kille"}, ${c.gone ? c.color + " (släppt)" : pheno(c).color}</div>${kids}</div>`
}
function catView(c) {
  if (!c) return "Katten hittades inte.";
  const kids = S.cats.filter(k => k.motherId === c.id || k.fatherId === c.id); const p = pheno(c);
  return `<p><span class="lnk" data-a="view" data-v="list">&laquo; Tillbaka</span></p><div class="box">
 <img class="big${c.legend ? " leg" : c.art ? " art" : ""}" src="${pic(c)}" alt="">
 <h2>${nm(c)}${c.legend ? " (Legend)" : c.art ? " (Konstnärens katt)" : ""}</h2><div class="row"><input type="text" id="rn" value="${esc(c.name)}"><button class="btn" data-a="rename" data-id="${c.id}">Byt namn</button></div>
 <p>${sexTxt(c)}. Född ${c.bornAt.slice(0, 10)}.<br>Färg: ${p.color}. Typ: ${p.type}.${p.prim ? `<br><b>${pl(p)}: ${p.prim}</b>` : ""}${p.paws || p.tip ? `<br>Särdrag: ${[p.paws && "strumpor", p.tip && "vit svansspets"].filter(Boolean).join(", ")}` : ""}${c.surp ? `<br><b>Överraskning: ${SURP[c.surp]}</b>` : ""}</p>
 <button class="btn" data-a="mateWith" data-id="${c.id}">Para den här katten</button> <button class="btn" data-a="findFor" data-id="${c.id}">Hitta partner</button> <button class="btn" data-a="fav" data-id="${c.id}">${c.fav ? "Ta bort stjärna" : "Markera med stjärna"}</button> <button class="btn" data-a="relOne" data-id="${c.id}">${S.rel === c.id ? "Säker? Släpp för alltid" : "Släpp katten"}</button>
 <p>Lägg i projekt: <select id="pj">${S.proj.length ? S.proj.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join("") : "<option value=\"\">Inga projekt än</option>"}</select> <button class="btn" data-a="toProj" data-id="${c.id}">Lägg till</button></p>
 <p><span class="lnk" data-a="genes">${S.genes ? "Dölj gener" : "Visa gener"}</span></p>
 ${S.genes ? `<table>${Object.keys(GENES).map(k => `<tr><td title="${INFO[k]}">${GENES[k].n} <span class="lnk" data-a="tip" data-k="${k}">(?)</span></td><td>${geno(c, k)}</td></tr>${S.tip === k ? `<tr><td colspan="2" class="small" style="max-width:300px">${INFO[k]}</td></tr>` : ""}`).join("")}</table>` : ""}</div>
 <h2>Stamtavla</h2><div class="box" style="overflow-x:auto">${ped(c.id, 2)}</div>
 <h2>Avkomma</h2><div class="box">${kids.length ? kids.map(k => `<div class="cat" data-a="open" data-id="${k.id}"><img src="${pic(k)}" alt=""><div><b>${nm(k)}</b><br>${sexTxt(k)}, ${desc(k)}</div></div>`).join("") : "Inga ungar än."}</div>`
}