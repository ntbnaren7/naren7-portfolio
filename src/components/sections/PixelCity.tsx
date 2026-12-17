import { useEffect, useRef } from "react";
import { useRootData } from "../../hooks/useRootData";

const COLS = 294;
const ROWS = 98;
const CELL = 3;
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
].map((row) => row.map((v) => (v + 0.5) / 16));

// Luminance stops from deep blue up to white, like a lit CRT.
const ramp: [number, number, number][] = [
  [28, 88, 190],
  [64, 150, 240],
  [150, 205, 255],
  [255, 255, 255],
];
const colour = (t: number) => {
  const p = Math.min(0.999, Math.max(0, t)) * (ramp.length - 1);
  const i = Math.floor(p);
  const f = p - i;
  const a = ramp[i];
  const b = ramp[i + 1];
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(",")})`;
};

/**
 * The chrome city drawn as dithered pixels (an ordered Bayer pattern), tinted
 * blue to white. A faint band of light drifts across so the dots shimmer.
 */
export function PixelCity({ src }: { src: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const theme = useRootData("theme");

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const light = theme === "light";
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = COLS * CELL * dpr;
    canvas.height = ROWS * CELL * dpr;
    ctx.scale(dpr, dpr);

    let lum: Float32Array | null = null;
    let raf = 0;
    let visible = true;
    let last = 0;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const draw = (time: number) => {
      if (!lum) return;
      ctx.clearRect(0, 0, COLS * CELL, ROWS * CELL);
      const band = ((time / 5200) % 1.6) - 0.3;
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          let l = lum[y * COLS + x];
          if (still) l += 0;
          else l += Math.max(0, 0.14 - Math.abs(x / COLS - band) * 0.9) * l;
          const v = light ? 1 - l : l;
          if (v <= BAYER[y % 4][x % 4]) continue;
          ctx.fillStyle = light ? colour(0.15 + l * 0.7) : colour(l);
          ctx.fillRect(x * CELL, y * CELL, CELL - 0.6, CELL - 0.6);
        }
      }
    };

    const loop = (time: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || time - last < 70) return;
      last = time;
      draw(time);
    };

    const image = new Image();
    image.onload = () => {
      const off = document.createElement("canvas");
      off.width = COLS;
      off.height = ROWS;
      const o = off.getContext("2d", { willReadFrequently: true });
      if (!o) return;
      // Cover-fit the picture into the grid.
      const scale = Math.max(COLS / image.width, ROWS / image.height);
      const w = image.width * scale;
      const h = image.height * scale;
      o.drawImage(image, (COLS - w) / 2, (ROWS - h) / 2, w, h);
      const data = o.getImageData(0, 0, COLS, ROWS).data;
      lum = new Float32Array(COLS * ROWS);
      for (let i = 0; i < lum.length; i++) {
        const l =
          (data[i * 4] * 0.3 +
            data[i * 4 + 1] * 0.59 +
            data[i * 4 + 2] * 0.11) /
          255;
        lum[i] = Math.min(1, Math.max(0, (l - 0.16) * 1.55));
      }
      draw(0);
      if (!still) raf = requestAnimationFrame(loop);
    };
    image.src = src;

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [src, theme]);

  return <canvas ref={ref} className="sf-city" aria-hidden="true" />;
}
