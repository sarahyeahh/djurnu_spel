/* Djur.nu – app.js: Start, navigation och händelser
 *
 * Den här kopian behåller app.js funktionerna och beteendet,
 * men skriver ut händelsehanteringen i tydligare steg.
 */

// Hantera klick på länkar och knappar som har ett data-a-attribut.
document.addEventListener("click", function (event) {
  var target = event.target.closest("[data-a]");
  if (!target) return;

  var action = target.dataset.a;
  var id = target.dataset.id;

  switch (action) {
    // Navigering och kattlistan
    case "view":
      if (target.dataset.v === "faq") {
        S.seenFaq = true;
        save();
      }
      S.view = target.dataset.v;
      S.reset = false;
      S.note = null;
      S.rel = false;
      S.bkmsg = "";
      S.bkc = false;
      break;

    case "open":
      S.note = null;
      S.rel = false;
      S.sel = id;
      S.view = "cat";
      window.scrollTo(0, 0);
      break;

    case "add":
      doAdd();
      break;

    case "more":
      S.lim += 12;
      break;

    // Markera eller släppa katter
    case "mkmode":
      S.mkm = !S.mkm;
      S.mk = {};
      S.rel = false;
      break;

    case "mkall":
      vis().slice(0, S.lim).forEach(function (cat) {
        S.mk[cat.id] = true;
      });
      S.rel = false;
      break;

    case "relMk": {
      var markedIds = Object.keys(S.mk).filter(function (catId) {
        return S.mk[catId];
      });
      if (!markedIds.length) return;

      if (S.rel !== "mk") {
        S.rel = "mk";
      } else {
        release(markedIds);
        S.mk = {};
        S.rel = false;
        S.note = { text: markedIds.length + " katter släpptes." };
      }
      break;
    }

    case "relOne":
      if (S.rel !== id) {
        S.rel = id;
      } else {
        release([id]);
        S.rel = false;
        S.view = "list";
        S.note = { text: "Katten släpptes." };
      }
      break;

    // Hantera den väntande kullen
    case "keepAll": {
      var allAreSelected = S.pend.every(function (cat) {
        return S.chk[cat.id];
      });
      S.pend.forEach(function (cat) {
        S.chk[cat.id] = !allAreSelected;
      });
      break;
    }

    case "keep":
      doKeep();
      break;

    // Favoriter och avelsprojekt
    case "fav": {
      var favoriteCat = byId(id);
      favoriteCat.fav = !favoriteCat.fav;
      save();
      break;
    }

    case "toProj": {
      var projectSelect = document.getElementById("pj");
      var project = S.proj.find(function (item) {
        return item.id === projectSelect.value;
      });

      if (project) {
        var alreadyAdded = project.cats.find(function (cat) {
          return cat.id === id;
        });
        if (!alreadyAdded) project.cats.push({ id: id, note: "" });

        S.note = {
          id: id,
          text: "Lades till i projektet " + project.name
        };
        save();
      }
      break;
    }

    case "newProj": {
      var projectName = document.getElementById("pnm").value.trim();
      if (!projectName) projectName = "Projekt " + (S.proj.length + 1);

      S.proj.push({
        id: "p" + Date.now(),
        name: projectName,
        tt: document.getElementById("ptt").value,
        tc: document.getElementById("ptc").value,
        cats: []
      });
      save();
      break;
    }

    case "projRm": {
      var projectToEdit = S.proj.find(function (item) {
        return item.id === target.dataset.p;
      });
      if (projectToEdit) {
        projectToEdit.cats = projectToEdit.cats.filter(function (cat) {
          return cat.id !== id;
        });
      }
      save();
      break;
    }

    case "projDel":
      S.proj = S.proj.filter(function (project) {
        return project.id !== target.dataset.p;
      });
      save();
      break;

    case "projPair": {
      var projectId = target.dataset.p;
      var selectedCats = Object.keys(S.ps[projectId] || {})
        .filter(function (catId) { return S.ps[projectId][catId]; })
        .map(byId)
        .filter(Boolean);
      var mothers = selectedCats.filter(function (cat) { return cat.sex === "female"; });
      var fathers = selectedCats.filter(function (cat) { return cat.sex === "male"; });

      if (mothers.length !== 1 || fathers.length !== 1) {
        S.note = { text: "Markera exakt en tjej och en kille i projektet." };
      } else {
        S.m = mothers[0].id;
        S.f = fathers[0].id;
        S.view = "mate";
      }
      break;
    }

    // Skapa konstnärens katt
    case "artMake":
      if (S.cats.length >= MAX) {
        S.note = { text: "Du har inga lediga platser. Släpp en katt först." };
      } else if (!S.artc) {
        S.artc = true;
      } else {
        var artistCat = mk(S.at.sex, artGenes(S.at, true), null, null);
        artistCat.art = true;
        if (S.at.name.trim()) artistCat.name = S.at.name.trim();

        S.cats.push(artistCat);
        record(artistCat);
        twinCheck();
        S.bd.artcat = true;
        S.artc = false;
        S.note = { id: artistCat.id, text: "Konstnärens katt är skapad!" };
        S.sel = artistCat.id;
        S.view = "cat";
        save();
      }
      break;

    // Kopiera eller återställ en säkerhetskopia
    case "bkCopy": {
      var backupField = document.getElementById("bk");
      backupField.select();
      var copied = false;

      try {
        copied = document.execCommand("copy");
      } catch (error) {}

      try {
        if (navigator.clipboard) {
          navigator.clipboard.writeText(backupField.value).catch(function () {});
          copied = true;
        }
      } catch (error) {}

      S.bkmsg = copied
        ? "Koden är kopierad."
        : "Markera texten och kopiera den själv.";
      break;
    }

    case "bkImport": {
      var backupCode = (S.bi || "").trim();
      if (!backupCode) return;

      if (!S.bkc) {
        S.bkc = true;
        S.bkmsg = "";
        break;
      }

      try {
        if (!backupCode.startsWith("DJURNU1:")) throw 0;
        var backupData = JSON.parse(
          decodeURIComponent(escape(atob(backupCode.slice(8))))
        );
        if (!backupData || !Array.isArray(backupData.cats)) throw 0;

        S.cats = backupData.cats;
        S.n = backupData.n || backupData.cats.length;
        S.log = backupData.log || [];
        S.proj = backupData.proj || [];
        S.pend = backupData.pend || [];
        S.gone = backupData.gone || {};
        S.disc = backupData.disc || {};
        S.bd = backupData.bd || {};

        S.cats.forEach(fillGenes);
        S.cats.forEach(record);
        IMG = {};

        if (backupData.sf !== 2) {
          S.cats.concat(S.pend).forEach(function (cat) {
            if (cat.g) {
              cat.g.PW = ["o", "o"];
              cat.g.TT = ["o", "o"];
            }
          });
        }

        S.pit = backupData.pit || { s: 0, v: 0 };
        S.chk = {};
        S.mk = {};
        S.m = "";
        S.f = "";
        S.fc = "";
        S.bi = "";
        S.bkc = false;
        S.bkmsg = "Dina katter är återställda.";
        save();
      } catch (error) {
        S.bkc = false;
        S.bkmsg = "Koden gick inte att läsa. Kontrollera att du kopierat hela koden.";
      }
      break;
    }

    // Hjälp, genvisning och kattval
    case "hideHelp":
      S.seenFaq = true;
      save();
      break;

    case "findFor":
      S.fc = id;
      S.view = "find";
      break;

    case "pair": {
      var selectedCat = byId(S.fc);
      var partnerCat = byId(id);
      if (selectedCat.sex === "female") {
        S.m = selectedCat.id;
        S.f = partnerCat.id;
      } else {
        S.f = selectedCat.id;
        S.m = partnerCat.id;
      }
      S.view = "mate";
      break;
    }

    case "tip":
      S.tip = S.tip === target.dataset.k ? null : target.dataset.k;
      break;

    case "genes":
      S.genes = !S.genes;
      break;

    case "rename": {
      var newName = document.getElementById("rn").value.trim();
      if (newName) {
        byId(id).name = newName;
        save();
      }
      break;
    }

    case "mateWith": {
      var catToMate = byId(id);
      if (catToMate.sex === "female") S.m = id;
      else S.f = id;
      S.view = "mate";
      break;
    }

    case "breed":
      doBreed();
      break;

    // Börja om spelet efter en extra bekräftelse
    case "reset":
      if (!S.reset) {
        S.reset = true;
      } else {
        S.cats = [];
        S.n = 0;
        IMG = {};
        S.litter = [];
        S.proj = [];
        S.log = [];
        S.finds = [];
        S.note = null;
        S.pend = [];
        S.chk = {};
        S.gone = {};
        S.disc = {};
        S.bd = {};
        S.pit = { s: 0, v: 0 };
        S.reset = false;
        seed();
        save();
      }
      break;
  }

  render();
});

// Spara ändringar som görs i formulär.
document.addEventListener("change", function (event) {
  var id = event.target.id;

  if (id.startsWith("at_")) {
    var fieldName = id.slice(3);
    var field = event.target;
    S.at[fieldName] = field.type === "checkbox" ? field.checked : field.value;
    S.artc = false;
    render();
    return;
  }

  if (id.startsWith("pc_")) {
    var projectParts = id.split("_");
    var projectId = projectParts[1];
    var catId = projectParts[2];
    if (!S.ps[projectId]) S.ps[projectId] = {};
    S.ps[projectId][catId] = event.target.checked;
    return;
  }

  if (id.startsWith("kp_")) {
    var kittenId = id.slice(3);
    S.chk[kittenId] = event.target.checked;
    render();
    return;
  }

  if (id.startsWith("sl_")) {
    var selectedId = id.slice(3);
    S.mk[selectedId] = event.target.checked;
    S.rel = false;
    render();
    return;
  }

  if (id.startsWith("pn_")) {
    var noteParts = id.split("_");
    var noteProject = S.proj.find(function (project) {
      return project.id === noteParts[1];
    });
    var noteCat = noteProject && noteProject.cats.find(function (cat) {
      return cat.id === noteParts[2];
    });

    if (noteCat) {
      noteCat.note = event.target.value;
      save();
    }
    return;
  }

  if (id === "fc" || id === "ftt" || id === "ftc") {
    var stateField = { fc: "fc", ftt: "tt", ftc: "tc" }[id];
    S[stateField] = event.target.value;
    render();
    return;
  }

  if (id === "sm") {
    S.m = event.target.value;
    render();
    return;
  }

  if (id === "sf") {
    S.f = event.target.value;
    render();
    return;
  }

  var filterIds = ["fs", "ft", "fo", "fp", "fcl", "fv"];
  if (filterIds.includes(id)) {
    S.lim = 12;
    S.col = document.getElementById("fcl").value;
    S.favO = document.getElementById("fv").checked;
    S.sex = document.getElementById("fs").value;
    S.type = document.getElementById("ft").value;
    S.sort = document.getElementById("fo").value;
    S.pics = document.getElementById("fp").checked;
    fill();
  }
});

// Uppdatera sökfält och innehåll medan användaren skriver.
document.addEventListener("input", function (event) {
  if (event.target.id === "bi") {
    S.bi = event.target.value;
    S.bkc = false;
  }

  if (event.target.id === "fq") {
    S.lim = 12;
    S.q = event.target.value;
    fill();
  }
});

// Visa julutseendet under julperioden eller vid särskild URL.
if (EVE) {
  document.body.classList.add("eve");
  var heading = document.querySelector("h1");
  if (heading) heading.textContent = "God jul! Djur.nu – prototyp";
}

// Vänta på kattbilden innan sparningen läses och sidan visas.
var catImage = new Image();
catImage.onload = function () {
  buildMask(catImage);
  if (!load()) {
    seed();
    save();
  }
  render();
};
catImage.src = SRC;
