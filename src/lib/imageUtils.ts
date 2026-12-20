export interface CompressedImage {
  dataUrl: string;
  base64: string;
  mimeType: string;
  width: number;
  height: number;
  sizeBytes: number;
}

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/jpg"]);

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.has(file.type.toLowerCase())) {
    return "Vui lòng chọn tệp ảnh định dạng PNG, JPG hoặc JPEG.";
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return "Dung lượng ảnh vượt quá 10 MB. Vui lòng chọn ảnh nhẹ hơn.";
  }
  return null;
}

function loadImageFromSrc(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Không thể đọc dữ liệu ảnh."));
    img.src = src;
  });
}

export async function compressImageToCanvas(
  source: File | string,
  maxDimension = 1024,
  quality = 0.82
): Promise<CompressedImage> {
  const dataUrlInput =
    typeof source === "string"
      ? source
      : await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error("Không thể đọc tệp ảnh."));
          reader.readAsDataURL(source);
        });

  const img = await loadImageFromSrc(dataUrlInput);
  let targetW = img.naturalWidth || img.width;
  let targetH = img.naturalHeight || img.height;

  if (targetW > maxDimension || targetH > maxDimension) {
    const ratio = Math.min(maxDimension / targetW, maxDimension / targetH);
    targetW = Math.round(targetW * ratio);
    targetH = Math.round(targetH * ratio);
  }

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Trình duyệt không hỗ trợ xử lý Canvas.");
  }

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const mimeType = "image/jpeg";
  const outputUrl = canvas.toDataURL(mimeType, quality);
  const base64 = outputUrl.split(",")[1] || "";
  const approxBytes = Math.round((base64.length * 3) / 4);

  return {
    dataUrl: outputUrl,
    base64,
    mimeType,
    width: targetW,
    height: targetH,
    sizeBytes: approxBytes,
  };
}

/**
 * Generates a high-contrast grayscale preview to help users inspect ridge lines on fingerprints.
 */
export async function enhanceRidgeContrast(dataUrl: string): Promise<string> {
  const img = await loadImageFromSrc(dataUrl);
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return dataUrl;

  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  // Compute min/max luminance for adaptive linear stretch
  let minLum = 255;
  let maxLum = 0;
  for (let i = 0; i < data.length; i += 4) {
    const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    if (lum < minLum) minLum = lum;
    if (lum > maxLum) maxLum = lum;
  }

  const range = Math.max(20, maxLum - minLum);
  const contrastFactor = 1.45;

  for (let i = 0; i < data.length; i += 4) {
    const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    const normalized = ((lum - minLum) / range) * 255;
    const boosted = (normalized - 128) * contrastFactor + 128;
    const clamped = Math.max(0, Math.min(255, Math.round(boosted)));
    data[i] = clamped;
    data[i + 1] = clamped;
    data[i + 2] = clamped;
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.88);
}

export async function urlToCompressedImage(url: string): Promise<CompressedImage> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Không thể tải ảnh mẫu.");
  }
  const blob = await res.blob();
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Không thể đọc ảnh mẫu."));
    reader.readAsDataURL(blob);
  });
  return compressImageToCanvas(dataUrl, 1024, 0.82);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export interface RidgeOrientationMapResult {
  mapDataUrl: string;
  clarityScore: number;
  coherenceScore: number;
  dominantDirectionLabel: string;
  densityEstimate: string;
  activeCells: number;
  totalCells: number;
}

/**
 * Computes a real local ridge orientation & density visualization from image pixels
 * using Sobel structure tensor gradients inside a grid, painting amber density zones
 * and bright orientation segments.
 */
export async function generateRidgeOrientationMap(
  dataUrl: string
): Promise<RidgeOrientationMapResult> {
  const img = await loadImageFromSrc(dataUrl);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;

  const maxSide = 420;
  const scale = Math.min(1, maxSide / Math.max(srcW, srcH));
  const w = Math.max(120, Math.round(srcW * scale));
  const h = Math.max(120, Math.round(srcH * scale));

  const workCanvas = document.createElement("canvas");
  workCanvas.width = w;
  workCanvas.height = h;
  const wCtx = workCanvas.getContext("2d");
  if (!wCtx) {
    return {
      mapDataUrl: dataUrl,
      clarityScore: 0,
      coherenceScore: 0,
      dominantDirectionLabel: "Chưa xác định",
      densityEstimate: "Chưa đo được",
      activeCells: 0,
      totalCells: 0,
    };
  }

  wCtx.drawImage(img, 0, 0, w, h);
  const imgData = wCtx.getImageData(0, 0, w, h);
  const pixels = imgData.data;

  // Convert to grayscale luminance array
  const gray = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    gray[i] = 0.299 * pixels[p] + 0.587 * pixels[p + 1] + 0.114 * pixels[p + 2];
  }

  // Sobel gradients
  const gxArr = new Float32Array(w * h);
  const gyArr = new Float32Array(w * h);
  let totalGradMag = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      const gx =
        -gray[idx - w - 1] + gray[idx - w + 1] +
        -2 * gray[idx - 1] + 2 * gray[idx + 1] +
        -gray[idx + w - 1] + gray[idx + w + 1];
      const gy =
        -gray[idx - w - 1] - 2 * gray[idx - w] - gray[idx - w + 1] +
        gray[idx + w - 1] + 2 * gray[idx + w] + gray[idx + w + 1];
      gxArr[idx] = gx;
      gyArr[idx] = gy;
      totalGradMag += Math.hypot(gx, gy);
    }
  }

  const avgGrad = totalGradMag / Math.max(1, (w - 2) * (h - 2));

  // Render dark desaturated base image for crisp amber/ivory overlay readability
  const outCanvas = document.createElement("canvas");
  outCanvas.width = w;
  outCanvas.height = h;
  const oCtx = outCanvas.getContext("2d");
  if (!oCtx) {
    return {
      mapDataUrl: dataUrl,
      clarityScore: 0,
      coherenceScore: 0,
      dominantDirectionLabel: "Chưa xác định",
      densityEstimate: "Chưa đo được",
      activeCells: 0,
      totalCells: 0,
    };
  }

  const baseImg = oCtx.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const v = Math.max(0, Math.min(255, Math.round(gray[i] * 0.62)));
    const p = i * 4;
    // Slight warm espresso tint
    baseImg.data[p] = Math.min(255, v + 12);
    baseImg.data[p + 1] = Math.min(255, v + 6);
    baseImg.data[p + 2] = v;
    baseImg.data[p + 3] = 255;
  }
  oCtx.putImageData(baseImg, 0, 0);

  // Structure tensor per grid cell
  const cell = Math.max(14, Math.round(Math.min(w, h) / 18));
  let totalCells = 0;
  let activeCells = 0;
  let coherenceSum = 0;
  let sin2Sum = 0;
  let cos2Sum = 0;
  let transitionCount = 0;

  // First pass: collect cell energies for adaptive threshold
  interface CellStat {
    cx: number;
    cy: number;
    startX: number;
    startY: number;
    energy: number;
    coherence: number;
    ridgeAngle: number;
  }
  const cells: CellStat[] = [];
  let maxEnergy = 1;

  for (let sy = 1; sy + cell < h - 1; sy += cell) {
    for (let sx = 1; sx + cell < w - 1; sx += cell) {
      let jxx = 0;
      let jyy = 0;
      let jxy = 0;
      let localMagSum = 0;
      let count = 0;

      for (let y = sy; y < sy + cell; y++) {
        for (let x = sx; x < sx + cell; x++) {
          const idx = y * w + x;
          const gx = gxArr[idx];
          const gy = gyArr[idx];
          jxx += gx * gx;
          jyy += gy * gy;
          jxy += gx * gy;
          localMagSum += Math.hypot(gx, gy);
          count++;
        }
      }

      const energy = localMagSum / Math.max(1, count);
      const denom = jxx + jyy + 1e-6;
      const coherence = Math.sqrt((jxx - jyy) * (jxx - jyy) + 4 * jxy * jxy) / denom;
      // Gradient angle is perpendicular to ridge tangent
      const gradAngle = 0.5 * Math.atan2(2 * jxy, jxx - jyy);
      const ridgeAngle = gradAngle + Math.PI / 2;

      if (energy > maxEnergy) maxEnergy = energy;
      cells.push({
        cx: sx + cell / 2,
        cy: sy + cell / 2,
        startX: sx,
        startY: sy,
        energy,
        coherence,
        ridgeAngle,
      });
      totalCells++;
    }
  }

  const energyThreshold = Math.max(14, Math.min(maxEnergy * 0.24, avgGrad * 0.85));

  for (const c of cells) {
    const normEnergy = Math.min(1, c.energy / Math.max(1, maxEnergy * 0.78));
    if (c.energy >= energyThreshold && c.coherence >= 0.14) {
      activeCells++;
      coherenceSum += c.coherence;
      sin2Sum += Math.sin(2 * c.ridgeAngle) * c.coherence;
      cos2Sum += Math.cos(2 * c.ridgeAngle) * c.coherence;

      // Amber density fill for clear ridge region
      const alpha = 0.12 + normEnergy * 0.28;
      oCtx.fillStyle = `rgba(181, 138, 75, ${alpha.toFixed(3)})`;
      oCtx.fillRect(c.startX + 1, c.startY + 1, cell - 2, cell - 2);

      // Subtle border glow for high-clarity zones
      if (c.coherence > 0.45 && normEnergy > 0.45) {
        oCtx.strokeStyle = "rgba(233, 201, 138, 0.25)";
        oCtx.lineWidth = 0.75;
        oCtx.strokeRect(c.startX + 1, c.startY + 1, cell - 2, cell - 2);
      }

      // Bright ridge direction tick line
      const len = cell * (0.32 + 0.1 * c.coherence);
      const dx = Math.cos(c.ridgeAngle) * len;
      const dy = Math.sin(c.ridgeAngle) * len;
      oCtx.strokeStyle = c.coherence > 0.42 ? "#FAF7F2" : "rgba(243, 238, 229, 0.78)";
      oCtx.lineWidth = c.coherence > 0.55 ? 1.7 : 1.2;
      oCtx.lineCap = "round";
      oCtx.beginPath();
      oCtx.moveTo(c.cx - dx, c.cy - dy);
      oCtx.lineTo(c.cx + dx, c.cy + dy);
      oCtx.stroke();
    }
  }

  // Estimate ridge density via luminance zero-crossings along center horizontal & vertical scans
  const scanRow = Math.floor(h / 2);
  let rowSum = 0;
  for (let x = Math.floor(w * 0.2); x < Math.floor(w * 0.8); x++) {
    rowSum += gray[scanRow * w + x];
  }
  const rowMean = rowSum / Math.max(1, Math.floor(w * 0.6));
  let prevAbove = gray[scanRow * w + Math.floor(w * 0.2)] > rowMean;
  for (let x = Math.floor(w * 0.2) + 1; x < Math.floor(w * 0.8); x++) {
    const curAbove = gray[scanRow * w + x] > rowMean;
    if (curAbove !== prevAbove) {
      transitionCount++;
      prevAbove = curAbove;
    }
  }
  const peaksPer100px = (transitionCount / 2 / Math.max(1, w * 0.6)) * 100;
  let densityEstimate = "Trung bình (ước lượng từ lát cắt ngang)";
  if (peaksPer100px >= 10) densityEstimate = "Khá dày (~mật độ cao trên khung ảnh)";
  else if (peaksPer100px <= 4.5) densityEstimate = "Khá thưa hoặc đường vân rộng";

  // Measured clarity score (0-100) from avg gradient strength & coverage
  const coverageRatio = activeCells / Math.max(1, totalCells);
  const gradScore = Math.min(1, avgGrad / 48);
  const clarityScore = Math.round(Math.max(18, Math.min(97, (gradScore * 0.65 + coverageRatio * 0.35) * 100)));

  // Measured coherence score (0-100)
  const rawCoh = activeCells > 0 ? coherenceSum / activeCells : 0;
  const coherenceScore = Math.round(Math.max(15, Math.min(96, rawCoh * 100)));

  // Dominant direction label
  let dominantDirectionLabel = "Ngang vòm / hỗn hợp";
  if (activeCells > 0) {
    const avgAngleDeg = (((0.5 * Math.atan2(sin2Sum, cos2Sum)) * 180) / Math.PI + 180) % 180;
    const vectorMagnitude = Math.hypot(sin2Sum, cos2Sum) / activeCells;
    if (vectorMagnitude < 0.14) {
      dominantDirectionLabel = "Đa hướng / xoắn cong";
    } else if (avgAngleDeg < 25 || avgAngleDeg > 155) {
      dominantDirectionLabel = "Ngang chủ đạo";
    } else if (avgAngleDeg >= 25 && avgAngleDeg < 70) {
      dominantDirectionLabel = "Chếch xuống phải";
    } else if (avgAngleDeg >= 70 && avgAngleDeg <= 110) {
      dominantDirectionLabel = "Dọc đứng chủ đạo";
    } else {
      dominantDirectionLabel = "Chếch xuống trái";
    }
  }

  return {
    mapDataUrl: outCanvas.toDataURL("image/jpeg", 0.88),
    clarityScore,
    coherenceScore,
    dominantDirectionLabel,
    densityEstimate,
    activeCells,
    totalCells,
  };
}

