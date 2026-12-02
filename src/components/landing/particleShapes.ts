/**
 * Trasforma icone SVG e testo in nuvole di punti 3D (coordinate normalizzate).
 * Icone: dentro [-1, 1]. Testo: larghezza da -1 a 1.
 */

const ALPHA_THRESHOLD = 128;

function samplePixels(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  count: number,
  toUnit: (x: number, y: number) => [number, number],
  depth: number,
): Float32Array {
  const data = ctx.getImageData(0, 0, width, height).data;
  const filled: number[] = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] > ALPHA_THRESHOLD) filled.push(x, y);
    }
  }
  const out = new Float32Array(count * 3);
  const pixels = filled.length / 2;
  if (pixels === 0) return out;
  for (let i = 0; i < count; i += 1) {
    const p = Math.floor(Math.random() * pixels) * 2;
    const [ux, uy] = toUnit(filled[p] + Math.random(), filled[p + 1] + Math.random());
    out[i * 3] = ux;
    out[i * 3 + 1] = uy;
    out[i * 3 + 2] = (Math.random() - 0.5) * depth;
  }
  return out;
}

function loadSvg(svgMarkup: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svgMarkup], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Impossibile leggere l'icona SVG"));
    };
    img.src = url;
  });
}

/** svgElement: un'icona lucide già renderizzata (stroke). */
export async function pointsFromSvg(svgElement: SVGSVGElement, count: number): Promise<Float32Array> {
  const size = 400;
  const clone = svgElement.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(size));
  clone.setAttribute("height", String(size));
  clone.setAttribute("stroke", "#ffffff");
  clone.setAttribute("stroke-width", "1.5");
  const img = await loadSvg(clone.outerHTML);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas 2D non disponibile");
  ctx.drawImage(img, 0, 0, size, size);
  return samplePixels(ctx, size, size, count, (x, y) => [(x / size) * 2 - 1, -((y / size) * 2 - 1)], 0.25);
}

export async function pointsFromText(text: string, count: number): Promise<Float32Array> {
  const fontSize = 220;
  const font = `600 ${fontSize}px "Cormorant Garamond"`;
  try {
    await document.fonts.load(font, text);
  } catch {
    /* se il font non arriva, si usa il serif di sistema */
  }
  const width = 1400;
  const height = 360;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas 2D non disponibile");
  ctx.font = `${font}, Georgia, serif`;
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, width / 2, height / 2 + fontSize * 0.06);
  const half = ctx.measureText(text).width / 2;
  return samplePixels(
    ctx,
    width,
    height,
    count,
    (x, y) => [(x - width / 2) / half, -(y - height / 2) / half],
    0.18,
  );
}

export function cloudPoints(count: number): Float32Array {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const u = Math.random() * Math.PI * 2;
    const v = Math.acos(2 * Math.random() - 1);
    const r = Math.cbrt(Math.random()) * 1.35;
    out[i * 3] = r * Math.sin(v) * Math.cos(u) * 1.25;
    out[i * 3 + 1] = r * Math.sin(v) * Math.sin(u) * 0.95;
    out[i * 3 + 2] = r * Math.cos(v) * 0.6;
  }
  return out;
}
