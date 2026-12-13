/* Djur.nu – graphics.js: Bildhantering och rendering
 *
 * Den här kopian behåller bildfunktionerna, men delar upp dem i steg
 * så att det blir lättare att se hur kattbilden byggs.
 */

const SRC = "cat.png";
let IMG = {};
let MASK = null;
let OUT = null;

// Skapa en förutsägbar slumptalsgenerator från kattens frö.
function mulberry(seed) {
  return function () {
    seed |= 0;
    seed = seed + 0x6D2B79F5 | 0;

    let value = Math.imul(seed ^ seed >>> 15, 1 | seed);
    value = value + Math.imul(value ^ value >>> 7, 61 | value) ^ value;
    return ((value ^ value >>> 14) >>> 0) / 4294967296;
  };
}

// Ljusa eller mörka en färg och returnera den som CSS-färg.
function tone(rgb, amount) {
  const target = amount > 0 ? 255 : 0;
  const strength = Math.abs(amount);
  const channels = rgb.map(function (value) {
    return Math.round(value + (target - value) * strength);
  });
  return "rgb(" + channels.join(",") + ")";
}

// Skapa en mask som gör den vita bakgrunden runt katten genomskinlig.
function buildMask(image) {
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  context.drawImage(image, 0, 0);

  const imageData = context.getImageData(0, 0, width, height);
  const pixels = imageData.data;
  const exterior = new Uint8Array(width * height);
  const stack = [0];
  exterior[0] = 1;

  // Följ sammanhängande vita pixlar från bildens övre vänstra hörn.
  while (stack.length) {
    const pixelIndex = stack.pop();
    const x = pixelIndex % width;
    const y = (pixelIndex / width) | 0;
    const neighbors = [
      x > 0 ? pixelIndex - 1 : -1,
      x < width - 1 ? pixelIndex + 1 : -1,
      y > 0 ? pixelIndex - width : -1,
      y < height - 1 ? pixelIndex + width : -1
    ];

    for (const neighborIndex of neighbors) {
      const isInsideImage = neighborIndex >= 0;
      const isWhite = pixels[neighborIndex * 4] > 215;
      if (isInsideImage && !exterior[neighborIndex] && isWhite) {
        exterior[neighborIndex] = 1;
        stack.push(neighborIndex);
      }
    }
  }

  // Utanför katten blir genomskinligt. Katten själv förblir synlig.
  const maskData = context.createImageData(width, height);
  for (let i = 0; i < width * height; i++) {
    maskData.data[i * 4 + 3] = exterior[i] ? 0 : 255;
  }

  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = width;
  maskCanvas.height = height;
  maskCanvas.getContext("2d").putImageData(maskData, 0, 0);

  MASK = maskCanvas;
  OUT = image;
}

// Rita kattens färger, mönster och detaljer på en canvas.
function draw(cat) {
  const appearance = pheno(cat);
  const random = mulberry(cat.seed);
  const width = OUT.naturalWidth;
  const height = OUT.naturalHeight;
  const scale = width / 640;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");

  // Först ritas färg och mönster på en separat yta.
  const layer = document.createElement("canvas");
  layer.width = width;
  layer.height = height;
  const paint = layer.getContext("2d");

  let shade = appearance.special ? 0 : (appearance.shade - 3) / 3 * 0.18;
  const baseBrightness = appearance.base[0] * 0.3 +
    appearance.base[1] * 0.59 + appearance.base[2] * 0.11;
  if (shade < 0 && baseBrightness > 190) shade *= 0.25;

  let markingColor = appearance.mark;
  if (dist(appearance.base, markingColor) < 90) {
    markingColor = appearance.pat === "B"
      ? [markingColor[2], markingColor[0], markingColor[1]]
      : markingColor.map(function (value) { return value * 0.6; });
  }
  if (dist(appearance.base, markingColor) < 90) {
    markingColor = markingColor.map(function (value) { return value * 0.6; });
  }

  const patternColor = tone(markingColor, shade);
  const baseColor = tone(appearance.base, shade);
  paint.scale(scale, scale);
  paint.fillStyle = baseColor;
  paint.fillRect(0, 0, width / scale, height / scale);
  paint.strokeStyle = patternColor;
  paint.fillStyle = patternColor;
  paint.lineCap = "round";

  // Rita kattens valda mönster.
  if (appearance.pat === "T") {
    const stripeWidth = 3.5 + appearance.size * 2.6;
    const gap = stripeWidth * (2.6 - appearance.dens * 0.38);
    const tilt = (random() - 0.5) * 0.9;
    const wiggle = 10 + random() * 50;
    const curve = random() * 60;

    for (let x = -120; x < 700; x += gap * (0.7 + random() * 0.6)) {
      paint.lineWidth = stripeWidth * (0.6 + random() * 0.8);
      paint.beginPath();
      paint.moveTo(x, 0);
      paint.quadraticCurveTo(
        x + tilt * 215 + (random() - 0.5) * wiggle + curve,
        215,
        x + tilt * 430 + (random() - 0.5) * wiggle,
        430
      );
      paint.stroke();
    }

    for (let y = 5; y < 175; y += gap * (0.7 + random() * 0.6)) {
      paint.lineWidth = stripeWidth * (0.6 + random() * 0.8);
      paint.beginPath();
      paint.moveTo(55 + random() * 15, y);
      paint.lineTo(145, y + random() * 14 - 7);
      paint.stroke();
    }
  }

  if (appearance.pat === "M") {
    const spotCount = Math.round((8 + appearance.dens * 14) * (1 + random() * 0.3));
    const spotRadius = 3.5 + appearance.size * 3.6;

    for (let i = 0; i < spotCount; i++) {
      paint.beginPath();
      const radius = spotRadius * (0.55 + random() * 0.9);
      paint.ellipse(
        70 + random() * 500,
        10 + random() * 400,
        radius,
        radius * (0.7 + random() * 0.5),
        random() * 3,
        0,
        7
      );
      paint.fill();
    }
  }

  if (appearance.pat === "B") {
    const centerX = 310 + (random() - 0.5) * 170;
    const centerY = 215 + (random() - 0.5) * 90;
    const phaseOne = random() * 6;
    const phaseTwo = random() * 6;

    paint.save();
    paint.translate(centerX, centerY);
    paint.rotate(random() * Math.PI);
    paint.beginPath();
    paint.moveTo(-800, 0);

    for (let x = -800; x <= 800; x += 16) {
      const wave = 9 * Math.sin(x / 37 + phaseOne) +
        5 * Math.sin(x / 13 + phaseTwo);
      paint.lineTo(x, wave);
    }

    paint.lineTo(800, 900);
    paint.lineTo(-800, 900);
    paint.closePath();
    paint.fill();
    paint.restore();
  }

  // Legendariska katter får egna färgövergångar och dekorationer.
  if (cat.legend) {
    const legend = cat.legend;
    let gradient;

    function drawStar(x, y, size, color) {
      paint.fillStyle = color;
      paint.beginPath();
      paint.moveTo(x, y - size);
      paint.lineTo(x + size * 0.25, y - size * 0.25);
      paint.lineTo(x + size, y);
      paint.lineTo(x + size * 0.25, y + size * 0.25);
      paint.lineTo(x, y + size);
      paint.lineTo(x - size * 0.25, y + size * 0.25);
      paint.lineTo(x - size, y);
      paint.lineTo(x - size * 0.25, y - size * 0.25);
      paint.closePath();
      paint.fill();
    }

    if (legend === "Findus") {
      gradient = paint.createLinearGradient(0, 0, 0, 430);
      gradient.addColorStop(0, "#ffe34a");
      gradient.addColorStop(0.5, "#ff9a1a");
      gradient.addColorStop(1, "#e0301e");
    } else if (legend === "Katten Jansson") {
      gradient = paint.createLinearGradient(0, 0, 640, 430);
      gradient.addColorStop(0, "#8a45f0");
      gradient.addColorStop(0.5, "#3b2fa8");
      gradient.addColorStop(1, "#0e1a5c");
    } else if (legend === "Santas little helper") {
      gradient = paint.createLinearGradient(0, 0, 640, 0);
      gradient.addColorStop(0, "#d62828");
      gradient.addColorStop(0.42, "#d62828");
      gradient.addColorStop(0.58, "#2e9e3a");
      gradient.addColorStop(1, "#2e9e3a");
    } else if (legend === "Guldkatten") {
      gradient = paint.createLinearGradient(0, 0, 640, 430);
      gradient.addColorStop(0, "#fff1a8");
      gradient.addColorStop(0.3, "#d4a017");
      gradient.addColorStop(0.55, "#fff1a8");
      gradient.addColorStop(0.8, "#b8860b");
      gradient.addColorStop(1, "#ffe680");
    } else {
      gradient = paint.createRadialGradient(320, 215, 20, 320, 215, 340);
      gradient.addColorStop(0, "#ffffff");
      gradient.addColorStop(0.55, "#c9d6f5");
      gradient.addColorStop(1, "#6f7fc4");
    }

    paint.fillStyle = gradient;
    paint.fillRect(0, 0, 640, 430);

    if (legend === "Findus") {
      paint.fillStyle = "rgba(255,244,140,.6)";
      for (let i = 0; i < 22; i++) {
        const x = 60 + random() * 500;
        const y = 120 + random() * 310;
        const height = 40 + random() * 50;
        paint.beginPath();
        paint.moveTo(x, y);
        paint.quadraticCurveTo(x - 14, y - height * 0.5, x + (random() - 0.5) * 12, y - height);
        paint.quadraticCurveTo(x + 14, y - height * 0.5, x, y);
        paint.fill();
      }
    } else if (legend === "Katten Jansson") {
      for (let i = 0; i < 70; i++) {
        drawStar(60 + random() * 500, 10 + random() * 410, 1.5 + random() * 5, "#fff");
      }
    } else if (legend === "Santas little helper") {
      paint.fillStyle = "#fff";
      for (let i = 0; i < 40; i++) {
        paint.beginPath();
        paint.arc(60 + random() * 500, 10 + random() * 410, 1.5 + random() * 3, 0, 7);
        paint.fill();
      }
    } else if (legend === "Guldkatten") {
      for (let i = 0; i < 45; i++) {
        drawStar(60 + random() * 500, 10 + random() * 410, 2 + random() * 7, "#fffbe0");
      }
    } else {
      paint.fillStyle = "rgba(111,127,196,.35)";
      for (let i = 0; i < 28; i++) {
        paint.beginPath();
        paint.arc(60 + random() * 500, 10 + random() * 410, 3 + random() * 11, 0, 7);
        paint.fill();
      }
    }
  }

  // Specialmönster och små detaljer.
  if (cat.surp === "regn") {
    const rainbow = ["#ff2020", "#ff8a10", "#ffe600", "#20d030", "#10c8d0", "#2050ff", "#a030ff"];
    rainbow.forEach(function (color, index) {
      paint.fillStyle = color;
      paint.fillRect(0, index * 62, 640, 63);
    });
  }

  if (cat.surp === "pepp") {
    paint.strokeStyle = "#fff";
    paint.fillStyle = "#fff";
    paint.lineWidth = 4;
    paint.lineCap = "round";

    for (const x of [183, 267, 437, 460]) {
      paint.beginPath();
      for (let i = 0; i < 5; i++) {
        paint.lineTo(x + (i % 2 ? 9 : -9), 325 + i * 14);
      }
      paint.stroke();
    }

    for (let i = 0; i < 9; i++) {
      paint.beginPath();
      paint.arc(160 + random() * 300, 190 + random() * 100, 4, 0, 7);
      paint.fill();
    }
  }

  if (appearance.paws) {
    paint.fillStyle = "#fff";
    for (const [x, y] of [[183, 388], [267, 384], [437, 386], [460, 384]]) {
      paint.beginPath();
      paint.ellipse(x, y - 4, 29, 26, 0, 0, 7);
      paint.fill();
    }
  }

  if (appearance.tip) {
    paint.fillStyle = "#fff";
    paint.beginPath();
    paint.ellipse(96, 26, 24, 28, 0, 0, 7);
    paint.fill();
  }

  // Klipp bort allt som ligger utanför kattens mask.
  paint.setTransform(1, 0, 0, 1, 0, 0);
  paint.globalCompositeOperation = "destination-in";
  paint.drawImage(MASK, 0, 0);

  // Lägg färglagret över originalbilden.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, width, height);
  context.drawImage(layer, 0, 0);

  // Rita ögon och nos ovanpå färglagret.
  const isDark = appearance.base[0] * 0.3 +
    appearance.base[1] * 0.59 + appearance.base[2] * 0.11 < 70;
  if (isDark) {
    context.fillStyle = "#bdbdbd";
    context.beginPath();
    context.ellipse(473 * scale, 152 * scale, 27 * scale, 19 * scale, 0, 0, 7);
    context.fill();
    context.fillStyle = "#f0d34a";
  } else {
    context.fillStyle = "#fff";
  }

  const eyes = [[450, 119], [497, 119]];
  eyes.forEach(function (eye, eyeIndex) {
    if (cat.surp === "olika") {
      context.fillStyle = eyeIndex ? "#f0c030" : "#3aa0ff";
    }
    context.beginPath();
    context.arc(eye[0] * scale, eye[1] * scale, 13 * scale, 0, 7);
    context.fill();
  });

  context.fillStyle = "#f2b8c0";
  context.beginPath();
  context.arc(474 * scale, 140 * scale, 6 * scale, 0, 7);
  context.fill();

  // Blanda tillbaka originalbilden för att behålla kattens linjer.
  context.globalCompositeOperation = "multiply";
  context.drawImage(OUT, 0, 0);

  // Extra stjärnor på legendariska katter.
  if (cat.legend) {
    context.globalCompositeOperation = "source-over";
    context.fillStyle = "#f2b800";
    for (let i = 0; i < 18; i++) {
      const x = random() * width;
      const y = random() * height;
      const size = (5 + random() * 9) * scale;
      context.beginPath();
      context.moveTo(x, y - size);
      context.lineTo(x + size * 0.3, y - size * 0.3);
      context.lineTo(x + size, y);
      context.lineTo(x + size * 0.3, y + size * 0.3);
      context.lineTo(x, y + size);
      context.lineTo(x - size * 0.3, y + size * 0.3);
      context.lineTo(x - size, y);
      context.lineTo(x - size * 0.3, y - size * 0.3);
      context.closePath();
      context.fill();
    }
  }

  // Tomteluva på Santas little helper.
  if (cat.legend === "Santas little helper") {
    context.globalCompositeOperation = "source-over";
    context.save();
    context.scale(scale, scale);

    context.fillStyle = "#d42a2a";
    context.strokeStyle = "#222";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(430, 72);
    context.quadraticCurveTo(470, 20, 540, 32);
    context.quadraticCurveTo(515, 50, 512, 72);
    context.closePath();
    context.fill();
    context.stroke();

    context.fillStyle = "#fff";
    context.beginPath();
    context.ellipse(471, 74, 43, 9, -0.05, 0, 7);
    context.fill();
    context.stroke();
    context.beginPath();
    context.arc(543, 31, 9, 0, 7);
    context.fill();
    context.stroke();
    context.restore();
  }

  // Gör pixelkatten kantig genom att skala en liten version av bilden.
  if (cat.surp === "pixel") {
    const pixelWidth = 64;
    const pixelHeight = Math.round(64 * height / width);
    const smallCanvas = document.createElement("canvas");
    smallCanvas.width = pixelWidth;
    smallCanvas.height = pixelHeight;
    smallCanvas.getContext("2d").drawImage(canvas, 0, 0, pixelWidth, pixelHeight);

    context.globalCompositeOperation = "source-over";
    context.imageSmoothingEnabled = false;
    context.drawImage(smallCanvas, 0, 0, pixelWidth, pixelHeight, 0, 0, width, height);
  }

  return canvas.toDataURL("image/jpeg", 0.88);
}

// Återanvänd färdiga bilder, utom för kameleonter som ändrar färg.
const pic = function (cat) {
  if (cat.surp === "kam") return draw(cat);
  if (!IMG[cat.id]) IMG[cat.id] = draw(cat);
  return IMG[cat.id];
};

// Skapa en tillfällig katt för en ruta i Upptäckarboken.
function repCat(color, type) {
  const patternByType = {
    Randig: "T",
    Fläckig: "M",
    Tvåfärgad: "B",
    Enfärgad: "S"
  };
  const pattern = patternByType[type];
  const trueColorGenes = color === "helsvart"
    ? ["s", "s"]
    : color === "helvit"
      ? ["v", "v"]
      : ["n", "n"];
  const geneColor = color === "helsvart" || color === "helvit" ? "svart" : color;
  const seed = (color + type).split("").reduce(function (total, character) {
    return total * 31 + character.charCodeAt(0) | 0;
  }, 7);

  return {
    id: "rep",
    g: {
      H: [geneColor, geneColor],
      K: [geneColor, geneColor],
      P: [pattern, pattern],
      S1: ["g", "k"],
      S2: ["g", "k"],
      T1: ["m", "f"],
      T2: ["m", "f"],
      N1: ["h", "l"],
      N2: ["h", "l"],
      N3: ["h", "l"],
      Z: trueColorGenes,
      PW: ["o", "o"],
      TT: ["o", "o"]
    },
    seed: seed
  };
}

// Hämta eller skapa bilden för en ruta i Upptäckarboken.
function repPic(color, type) {
  const cacheKey = "rep|" + color + "|" + type;
  if (!IMG[cacheKey]) IMG[cacheKey] = draw(repCat(color, type));
  return IMG[cacheKey];
}

// Rita en enkel kattsiluett för utseenden som inte har upptäckts än.
function silPic() {
  if (IMG.sil) return IMG.sil;

  const width = OUT.naturalWidth;
  const height = OUT.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, width, height);

  const silhouette = document.createElement("canvas");
  silhouette.width = width;
  silhouette.height = height;
  const silhouetteContext = silhouette.getContext("2d");
  silhouetteContext.fillStyle = "#b7bfae";
  silhouetteContext.fillRect(0, 0, width, height);
  silhouetteContext.globalCompositeOperation = "destination-in";
  silhouetteContext.drawImage(MASK, 0, 0);

  context.drawImage(silhouette, 0, 0);
  context.globalCompositeOperation = "multiply";
  context.drawImage(OUT, 0, 0);
  IMG.sil = canvas.toDataURL("image/jpeg", 0.8);
  return IMG.sil;
}
