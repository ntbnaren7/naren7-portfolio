import { useEffect, useRef } from "react";

// 4×4 Bayer matrix: the ordered dither of early Mac and PC paint programs.
const bayer = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

// Colour stops from the top of the sky to the horizon.
const skies = {
  day: [
    [22, 92, 196],
    [96, 170, 242],
  ],
  dusk: [
    [34, 28, 92],
    [128, 52, 140],
    [236, 104, 58],
    [250, 170, 70],
  ],
  night: [
    [6, 10, 32],
    [36, 54, 104],
  ],
} satisfies Record<string, number[][]>;

export type Sky = keyof typeof skies;

/** What the sky looks like at an hour of the day (0–23). */
export function skyAt(hour: number): Sky {
  if (hour >= 7 && hour < 17) return "day";
  if ((hour >= 17 && hour < 19) || (hour >= 5 && hour < 7)) return "dusk";
  return "night";
}

// The fade is cut into flat bands, and only neighbouring bands are dithered
// together, so the pattern stays fine instead of noisy.
function palette(stops: number[][], bands: number) {
  return Array.from({ length: bands }, (_, band) => {
    const at = (band / (bands - 1)) * (stops.length - 1);
    const from = Math.min(stops.length - 2, Math.floor(at));
    const mix = at - from;
    return stops[from].map((channel, c) =>
      Math.round(channel + (stops[from + 1][c] - channel) * mix),
    );
  });
}

/**
 * A sky that fades from top to bottom in hard, ordered-dither steps, with a
 * few pixel stars at night. Fills its parent; each dot is `dot` CSS pixels.
 */
export function DitherSky({ time, dot = 3 }: { time: Sky; dot?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;

    const paint = () => {
      const width = Math.ceil(parent.clientWidth / dot);
      const height = Math.ceil(parent.clientHeight / dot);
      if (!width || !height) return;
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) return;

      const stops = skies[time];
      const bands = stops.length * 3;
      const colours = palette(stops, bands);
      const image = context.createImageData(width, height);
      for (let y = 0; y < height; y++) {
        const level = (y / Math.max(1, height - 1)) * (bands - 1);
        const band = Math.min(bands - 2, Math.floor(level));
        for (let x = 0; x < width; x++) {
          const threshold = (bayer[y % 4][x % 4] + 0.5) / 16;
          const [r, g, b] = colours[level - band > threshold ? band + 1 : band];
          const i = (y * width + x) * 4;
          image.data[i] = r;
          image.data[i + 1] = g;
          image.data[i + 2] = b;
          image.data[i + 3] = 255;
        }
      }
      context.putImageData(image, 0, 0);

      if (time === "night") {
        context.fillStyle = "#fff";
        // Fixed positions in the open sky under the words, so the stars
        // never sit on the text or jump around on a resize.
        const stars = [
          [0.08, 0.72],
          [0.24, 0.86],
          [0.4, 0.68],
          [0.55, 0.93],
          [0.68, 0.76],
          [0.84, 0.88],
          [0.93, 0.66],
          [0.15, 0.95],
        ];
        stars.forEach(([sx, sy], index) => {
          const x = Math.round(sx * (width - 1));
          const y = Math.round(sy * (height - 1));
          context.fillRect(x, y, 1, 1);
          // Every third star twinkles as a little plus.
          if (index % 3 === 0) {
            context.fillRect(x - 1, y, 3, 1);
            context.fillRect(x, y - 1, 1, 3);
          }
        });
      }
    };

    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(parent);
    return () => observer.disconnect();
  }, [time, dot]);

  return <canvas ref={canvasRef} className="dither-sky" aria-hidden="true" />;
}
