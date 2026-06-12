const CANVAS_SIZE = Object.freeze({ width: 1600, height: 900 });

export function getCanvasSize() {
  return { ...CANVAS_SIZE };
}

export function splitTextByLength(text, maxChars) {
  const chars = Array.from(String(text ?? "").trim());
  const size = Math.max(1, Number(maxChars) || 1);
  const rows = [];

  for (let index = 0; index < chars.length; index += size) {
    rows.push(chars.slice(index, index + size).join(""));
  }

  return rows;
}

export function buildDownloadName(name) {
  const safeName = String(name ?? "")
    .trim()
    .replace(/[\s/\\:*?"<>|]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || "勇敢的追梦人";

  return `${safeName}的梦想长卷.png`;
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = url;
  });
}

function drawCoverImage(ctx, image, width, height) {
  const imageRatio = image.width / image.height;
  const canvasRatio = width / height;
  let sourceWidth = image.width;
  let sourceHeight = image.height;
  let sourceX = 0;
  let sourceY = 0;

  if (imageRatio > canvasRatio) {
    sourceWidth = image.height * canvasRatio;
    sourceX = (image.width - sourceWidth) / 2;
  } else {
    sourceHeight = image.width / canvasRatio;
    sourceY = (image.height - sourceHeight) / 2;
  }

  ctx.drawImage(
    image,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    0,
    0,
    width,
    height
  );
}

function drawFallbackSky(ctx, width, height) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#2598dc");
  sky.addColorStop(0.56, "#75cdf2");
  sky.addColorStop(1, "#e5f7ff");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "rgba(255, 255, 255, 0.64)";
  for (const cloud of [
    [160, 210, 120],
    [420, 130, 80],
    [1200, 170, 145],
    [1420, 320, 95]
  ]) {
    drawCloud(ctx, ...cloud);
  }
}

function drawCloud(ctx, x, y, size) {
  ctx.beginPath();
  ctx.arc(x, y, size * 0.34, 0, Math.PI * 2);
  ctx.arc(x + size * 0.36, y - size * 0.15, size * 0.44, 0, Math.PI * 2);
  ctx.arc(x + size * 0.76, y, size * 0.32, 0, Math.PI * 2);
  ctx.ellipse(x + size * 0.38, y + size * 0.18, size * 0.62, size * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawSpark(ctx, x, y, size, color, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(size * 0.15, -size * 0.15, size, 0);
  ctx.quadraticCurveTo(size * 0.15, size * 0.15, 0, size);
  ctx.quadraticCurveTo(-size * 0.15, size * 0.15, -size, 0);
  ctx.quadraticCurveTo(-size * 0.15, -size * 0.15, 0, -size);
  ctx.fill();
  ctx.restore();
}

function drawThemeHalo(ctx, palette) {
  const gradient = ctx.createRadialGradient(1220, 430, 30, 1220, 430, 340);
  gradient.addColorStop(0, `${palette[1]}d9`);
  gradient.addColorStop(0.55, `${palette[0]}75`);
  gradient.addColorStop(1, `${palette[0]}00`);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(1220, 430, 340, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.58)";
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 14]);
  ctx.beginPath();
  ctx.arc(1220, 430, 235, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawRocket(ctx, palette) {
  ctx.save();
  ctx.translate(1215, 425);
  ctx.rotate(Math.PI / 7);
  ctx.fillStyle = "#f8fbff";
  ctx.strokeStyle = palette[0];
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, -160);
  ctx.quadraticCurveTo(90, -70, 62, 92);
  ctx.quadraticCurveTo(0, 128, -62, 92);
  ctx.quadraticCurveTo(-90, -70, 0, -160);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = palette[1];
  ctx.beginPath();
  ctx.arc(0, -42, 31, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = palette[0];
  ctx.beginPath();
  ctx.moveTo(-58, 52);
  ctx.lineTo(-112, 118);
  ctx.lineTo(-49, 96);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(58, 52);
  ctx.lineTo(112, 118);
  ctx.lineTo(49, 96);
  ctx.closePath();
  ctx.fill();
  const flame = ctx.createLinearGradient(0, 95, 0, 210);
  flame.addColorStop(0, "#fff3a4");
  flame.addColorStop(0.45, "#ffb43d");
  flame.addColorStop(1, "#ff6947");
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.moveTo(-28, 104);
  ctx.quadraticCurveTo(0, 210, 28, 104);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMedical(ctx, palette) {
  ctx.save();
  ctx.translate(1215, 425);
  ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
  roundRect(ctx, -155, -125, 310, 250, 62);
  ctx.fill();
  ctx.fillStyle = palette[0];
  roundRect(ctx, -38, -88, 76, 176, 18);
  ctx.fill();
  roundRect(ctx, -88, -38, 176, 76, 18);
  ctx.fill();
  ctx.strokeStyle = palette[1];
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(-190, 138);
  ctx.bezierCurveTo(-100, 42, -25, 230, 56, 132);
  ctx.bezierCurveTo(114, 62, 164, 108, 206, 68);
  ctx.stroke();
  ctx.restore();
}

function drawBook(ctx, palette) {
  ctx.save();
  ctx.translate(1215, 430);
  ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
  ctx.strokeStyle = palette[0];
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, -105);
  ctx.quadraticCurveTo(-105, -155, -205, -95);
  ctx.lineTo(-190, 130);
  ctx.quadraticCurveTo(-80, 75, 0, 135);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -105);
  ctx.quadraticCurveTo(105, -155, 205, -95);
  ctx.lineTo(190, 130);
  ctx.quadraticCurveTo(80, 75, 0, 135);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -102);
  ctx.lineTo(0, 130);
  ctx.stroke();
  ctx.strokeStyle = palette[1];
  ctx.lineWidth = 6;
  for (const side of [-1, 1]) {
    for (let row = 0; row < 4; row += 1) {
      ctx.beginPath();
      ctx.moveTo(side * 28, -58 + row * 40);
      ctx.lineTo(side * 145, -45 + row * 36);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPalette(ctx, palette) {
  ctx.save();
  ctx.translate(1215, 430);
  ctx.rotate(-0.15);
  ctx.fillStyle = "#fff5dc";
  ctx.strokeStyle = palette[0];
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.ellipse(0, 0, 215, 155, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(92, 55, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
  const dots = [
    [-112, -54, "#ff6f7d"],
    [-25, -94, "#ffbe3d"],
    [70, -80, "#57c9af"],
    [-118, 32, "#5da9ec"],
    [-43, 72, "#8b68d4"]
  ];
  for (const [x, y, color] of dots) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 25, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#6b4c38";
  ctx.lineWidth = 15;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(130, -140);
  ctx.lineTo(230, 120);
  ctx.stroke();
  ctx.restore();
}

function drawAtom(ctx, palette) {
  ctx.save();
  ctx.translate(1215, 425);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
  ctx.lineWidth = 10;
  for (const rotation of [0, Math.PI / 3, -Math.PI / 3]) {
    ctx.save();
    ctx.rotate(rotation);
    ctx.beginPath();
    ctx.ellipse(0, 0, 220, 82, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = palette[2];
  ctx.beginPath();
  ctx.arc(0, 0, 48, 0, Math.PI * 2);
  ctx.fill();
  for (const [x, y] of [[205, 0], [-103, -70], [-105, 70]]) {
    ctx.fillStyle = palette[1];
    ctx.beginPath();
    ctx.arc(x, y, 23, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawGear(ctx, palette) {
  ctx.save();
  ctx.translate(1215, 425);
  ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
  ctx.strokeStyle = palette[0];
  ctx.lineWidth = 10;
  ctx.beginPath();
  for (let index = 0; index < 24; index += 1) {
    const angle = (index / 24) * Math.PI * 2;
    const radius = index % 2 === 0 ? 205 : 166;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = palette[1];
  ctx.beginPath();
  ctx.arc(0, 0, 78, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = palette[0];
  ctx.beginPath();
  ctx.arc(0, 0, 31, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMedal(ctx, palette) {
  ctx.save();
  ctx.translate(1215, 425);
  ctx.fillStyle = palette[0];
  ctx.beginPath();
  ctx.moveTo(-118, -190);
  ctx.lineTo(-20, -55);
  ctx.lineTo(-86, 6);
  ctx.lineTo(-178, -135);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(118, -190);
  ctx.lineTo(20, -55);
  ctx.lineTo(86, 6);
  ctx.lineTo(178, -135);
  ctx.closePath();
  ctx.fill();
  const medal = ctx.createRadialGradient(-40, -40, 10, 0, 55, 160);
  medal.addColorStop(0, "#fff6b2");
  medal.addColorStop(0.55, palette[1]);
  medal.addColorStop(1, "#f28d2f");
  ctx.fillStyle = medal;
  ctx.beginPath();
  ctx.arc(0, 55, 145, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
  ctx.lineWidth = 10;
  ctx.stroke();
  drawSpark(ctx, 0, 55, 66, "#fff5bf");
  ctx.restore();
}

function drawMusic(ctx, palette) {
  ctx.save();
  ctx.translate(1215, 425);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.94)";
  ctx.fillStyle = palette[2];
  ctx.lineWidth = 18;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-28, -160);
  ctx.lineTo(-28, 90);
  ctx.moveTo(-28, -160);
  ctx.lineTo(150, -205);
  ctx.lineTo(150, 42);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-88, 110, 70, 48, -0.25, 0, Math.PI * 2);
  ctx.ellipse(90, 62, 70, 48, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGeneral(ctx, palette) {
  ctx.save();
  ctx.translate(1215, 425);
  for (let ring = 4; ring >= 1; ring -= 1) {
    ctx.globalAlpha = 0.15 + ring * 0.1;
    ctx.fillStyle = palette[ring % palette.length];
    ctx.beginPath();
    ctx.arc(0, 0, ring * 48, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawSpark(ctx, 0, 0, 108, "#fff8c7");
  drawSpark(ctx, -150, -110, 28, "#fff");
  drawSpark(ctx, 145, 90, 23, "#fff");
  ctx.restore();
}

const THEME_DRAWERS = {
  space: drawRocket,
  medical: drawMedical,
  education: drawBook,
  art: drawPalette,
  science: drawAtom,
  engineering: drawGear,
  sports: drawMedal,
  music: drawMusic,
  general: drawGeneral
};

function wrapCanvasText(ctx, text, maxWidth, maxRows = 4) {
  const chars = Array.from(String(text ?? ""));
  const rows = [];
  let current = "";

  for (const char of chars) {
    const candidate = current + char;
    if (current && ctx.measureText(candidate).width > maxWidth) {
      rows.push(current);
      current = char;
      if (rows.length === maxRows - 1) break;
    } else {
      current = candidate;
    }
  }

  const consumed = rows.join("").length;
  const remaining = chars.slice(consumed).join("");
  if (remaining) {
    let last = remaining;
    while (ctx.measureText(last).width > maxWidth && last.length > 1) {
      last = `${last.slice(0, -2)}…`;
    }
    rows.push(last);
  } else if (current) {
    rows.push(current);
  }

  return rows.slice(0, maxRows);
}

function drawTextPanel(ctx, model) {
  ctx.fillStyle = "rgba(5, 43, 78, 0.58)";
  roundRect(ctx, 82, 90, 790, 720, 42);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
  ctx.lineWidth = 2;
  roundRect(ctx, 100, 108, 754, 684, 34);
  ctx.stroke();

  ctx.fillStyle = "#ffe391";
  ctx.font = '800 24px "Microsoft YaHei", sans-serif';
  ctx.fillText("MY DREAM · 我的梦想长卷", 150, 172);

  ctx.fillStyle = "#fff";
  ctx.font = '900 62px "Microsoft YaHei", sans-serif';
  ctx.fillText(model.theme.title, 150, 260);

  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  ctx.font = '500 27px "Microsoft YaHei", sans-serif';
  ctx.fillText(model.theme.subtitle, 150, 310);

  ctx.fillStyle = "#fff9df";
  ctx.font = '700 42px "STKaiti", "KaiTi", serif';
  const dreamRows = wrapCanvasText(ctx, `“${model.dream}”`, 620, 4);
  dreamRows.forEach((row, index) => {
    ctx.fillText(row, 150, 410 + index * 66);
  });

  ctx.strokeStyle = "rgba(255, 227, 145, 0.7)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(150, 690);
  ctx.lineTo(750, 690);
  ctx.stroke();

  ctx.fillStyle = "#fff";
  ctx.font = '800 27px "Microsoft YaHei", sans-serif';
  ctx.fillText(model.displayName, 150, 746);

  ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
  ctx.font = '500 20px "Microsoft YaHei", sans-serif';
  ctx.fillText(model.dateLabel, 150, 780);
}

export async function renderDreamCanvas(canvas, model, imageUrl = "./assets/dream-sky.png") {
  if (!canvas?.getContext) {
    throw new TypeError("需要一个可用的 Canvas 元素。");
  }

  const { width, height } = CANVAS_SIZE;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  try {
    const image = await loadImage(imageUrl);
    drawCoverImage(ctx, image, width, height);
  } catch {
    drawFallbackSky(ctx, width, height);
  }

  const shade = ctx.createLinearGradient(0, 0, width, 0);
  shade.addColorStop(0, "rgba(3, 34, 67, 0.66)");
  shade.addColorStop(0.55, "rgba(9, 65, 108, 0.25)");
  shade.addColorStop(1, "rgba(10, 71, 113, 0.08)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);

  const palette = model?.theme?.palette ?? ["#286da8", "#6fd2ef", "#ffe282"];
  drawThemeHalo(ctx, palette);
  const drawTheme = THEME_DRAWERS[model?.theme?.id] ?? drawGeneral;
  drawTheme(ctx, palette);

  for (const [x, y, size, alpha] of [
    [965, 145, 14, 0.86],
    [1090, 235, 9, 0.68],
    [1450, 180, 18, 0.78],
    [1390, 660, 11, 0.72],
    [1010, 700, 8, 0.58],
    [1510, 480, 7, 0.55]
  ]) {
    drawSpark(ctx, x, y, size, "#fff8c7", alpha);
  }

  drawTextPanel(ctx, model);

  ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
  ctx.font = '600 18px "Microsoft YaHei", sans-serif';
  ctx.textAlign = "right";
  ctx.fillText("认真说出的梦想，都值得被温柔回应", 1510, 850);
  ctx.textAlign = "left";

  return canvas;
}

export function downloadDreamCanvas(canvas, name) {
  return new Promise((resolve, reject) => {
    const filename = buildDownloadName(name);

    const saveBlob = (blob) => {
      if (!blob) {
        reject(new Error("图片生成失败"));
        return;
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      resolve(filename);
    };

    if (typeof canvas.toBlob === "function") {
      canvas.toBlob(saveBlob, "image/png");
      return;
    }

    try {
      const dataUrl = canvas.toDataURL("image/png");
      const popup = window.open(dataUrl, "_blank", "noopener,noreferrer");
      if (!popup) throw new Error("浏览器阻止了图片窗口");
      resolve(filename);
    } catch (error) {
      reject(error);
    }
  });
}
