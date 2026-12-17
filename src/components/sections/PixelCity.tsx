import { useEffect, useRef, useState } from "react";
import { useRootData } from "../../hooks/useRootData";

const DEFAULT_CELL = 3;
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
].map((row) => row.map((v) => (v + 0.5) / 16));

// Luminance stops for brushed silver: cool grey up to bright white.
const ramp: [number, number, number][] = [
  [78, 80, 90],
  [136, 139, 150],
  [206, 209, 218],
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
export function PixelCity({
  src,
  ratio = 5.6,
  cell: CELL = DEFAULT_CELL,
}: {
  src: string;
  /** Width divided by height: higher is a thinner strip. */
  ratio?: number;
  /** Size of one dot in CSS pixels: smaller is a finer picture. */
  cell?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const theme = useRootData("theme");
  // The grid follows the width of the page, so the city can run edge to edge.
  const [grid, setGrid] = useState({ cols: 294, rows: 98 });

  useEffect(() => {
    const measure = () => {
      const width = ref.current?.clientWidth || 880;
      const cols = Math.ceil(width / CELL / 8) * 8;
      const rows = Math.round(Math.min(width / ratio, 360) / CELL);
      setGrid((g) => (g.cols === cols && g.rows === rows ? g : { cols, rows }));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [ratio, CELL]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { cols: COLS, rows: ROWS } = grid;
    const light = theme === "light";
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = COLS * CELL * dpr;
    canvas.height = ROWS * CELL * dpr;
    ctx.scale(dpr, dpr);

    let cancelled = false;
    let lum: Float32Array | null = null;
    let raf = 0;
    let visible = true;
    let last = 0;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Fine horizontal grain, like brushed metal.
    const streak = Array.from(
      { length: ROWS },
      (_, y) => 0.9 + 0.1 * Math.abs((Math.sin(y * 12.9898) * 43758.5453) % 1),
    );

    const draw = (time: number) => {
      if (!lum) return;
      ctx.clearRect(0, 0, COLS * CELL, ROWS * CELL);
      const band = ((time / 5200) % 1.6) - 0.3;
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          let l = lum[y * COLS + x] * streak[y];
          if (still) l += 0;
          else l += Math.max(0, 0.14 - Math.abs(x / COLS - band) * 0.9) * l;
          // On the light page the picture sits on a dark backing, and its foot
          // dims here (the dark page does it with a mask) so the line of text
          // over it stays readable.
          if (light && y / ROWS > 0.62) {
            l *= 1 - Math.min(1, (y / ROWS - 0.62) / 0.3) * 0.78;
          }
          const v = l;
          if (v <= BAYER[y % 4][x % 4]) continue;
          ctx.fillStyle = colour(l);
          ctx.fillRect(x * CELL, y * CELL, CELL - 0.6, CELL - 0.6);
        }
      }
    };

    const loop = (time: number) => {
      if (cancelled) return;
      raf = requestAnimationFrame(loop);
      if (!visible || time - last < 70) return;
      last = time;
      draw(time);
    };

    const image = new Image();
    image.onload = () => {
      if (cancelled) return;
      const off = document.createElement("canvas");
      off.width = COLS;
      off.height = ROWS;
      const o = off.getContext("2d", { willReadFrequently: true });
      if (!o) return;
      // Cover-fit the picture into the grid.
      const scale = Math.max(COLS / image.width, ROWS / image.height);
      const w = image.width * scale;
      const h = image.height * scale;
      // Weighted towards the ground, so a wide screen trims sky, not the city.
      o.drawImage(image, (COLS - w) / 2, (ROWS - h) * 0.3, w, h);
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
      cancelled = true;
      image.onload = null;
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [src, theme, grid, CELL]);

  return (
    <canvas
      ref={ref}
      className="sf-city"
      style={{ aspectRatio: `${grid.cols} / ${grid.rows}` }}
      aria-hidden="true"
    />
  );
}
