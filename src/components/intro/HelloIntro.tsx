import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { playSound } from "../../lib/sounds";
import "../../styles/hello-intro.css";

// Each greeting is set in its own script, spelled with its own marks (the
// Portuguese olá carries its acute accent) and in the face Apple ships for
// that script (see hello-intro.css). `reveal` is how long a word takes to
// write itself in from its first letter and `hold` how long it rests
// (milliseconds). hello is slow, and every word after it arrives a little
// quicker than the one before, so the whole thing accelerates. Each new word
// writes in while the last one is still dissolving, so one greeting flows
// into the next instead of blinking out first.
const greetings = [
  { text: "hello", lang: "en", reveal: 1400, hold: 520 },
  { text: "bonjour", lang: "fr", reveal: 1000, hold: 300 },
  { text: "வணக்கம்", lang: "ta", reveal: 800, hold: 220 },
  { text: "नमस्ते", lang: "hi", reveal: 660, hold: 170 },
  { text: "こんにちは", lang: "ja", reveal: 540, hold: 130 },
  { text: "안녕하세요", lang: "ko", reveal: 450, hold: 100 },
  { text: "你好", lang: "zh-Hans", reveal: 370, hold: 80 },
  { text: "مرحبا", lang: "ar", reveal: 300, hold: 60 },
  { text: "привет", lang: "ru", reveal: 250, hold: 40 },
  { text: "สวัสดี", lang: "th", reveal: 210, hold: 30 },
  { text: "olá", lang: "pt", reveal: 190, hold: 700 },
];
const leaveMs = 700;
const skipMs = 360;
const seenKey = "portfolio-intro-seen";

/** Plays once per tab session on the home page; `?intro` replays it. */
export function shouldPlayIntro() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return false;
  }
  if (new URLSearchParams(location.search).has("intro")) return true;
  try {
    return sessionStorage.getItem(seenKey) !== "1";
  } catch {
    return true;
  }
}

/**
 * How far to nudge a word so the ink itself, not its line box, sits in the
 * exact centre of the screen. Each script's font has its own ascent, descent
 * and side bearings, so centring the line box leaves some words a few pixels
 * off. The offsets are measured once from the real glyph outlines and applied
 * as the element's `translate`, leaving `transform` free for the reveal.
 */
function centreOffsets(overlay: HTMLElement) {
  const offsets: Record<string, { dx: number; dy: number }> = {};
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return offsets;
  for (const word of greetings) {
    const probe = document.createElement("p");
    probe.className = "hello-intro-word";
    probe.lang = word.lang;
    probe.textContent = word.text;
    probe.style.cssText = "position:absolute;visibility:hidden;animation:none";
    overlay.appendChild(probe);
    const style = getComputedStyle(probe);
    const size = parseFloat(style.fontSize);
    ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const spacing = parseFloat(style.letterSpacing) || 0;
    if ("letterSpacing" in ctx) {
      (
        ctx as CanvasRenderingContext2D & { letterSpacing: string }
      ).letterSpacing = `${spacing}px`;
    }
    const rtl = word.lang === "ar";
    ctx.direction = rtl ? "rtl" : "ltr";
    ctx.textAlign = rtl ? "right" : "left";
    const m = ctx.measureText(word.text);
    overlay.removeChild(probe);

    // Vertical: the box is line-height 1.25 plus 0.12em of bottom padding,
    // centred on the screen. The baseline sits where the font's own ascent
    // and descent put it within that line.
    const lineHeight = size * 1.25;
    const boxHeight = lineHeight + size * 0.12;
    const baseline =
      -boxHeight / 2 +
      (lineHeight - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 +
      m.fontBoundingBoxAscent;
    const inkCentreY =
      baseline + (m.actualBoundingBoxDescent - m.actualBoundingBoxAscent) / 2;
    // Horizontal: the advance (which carries the trailing letter-spacing) is
    // what the browser centres, so the ink's own centre is measured against
    // it. Right-to-left text starts at the right edge of its advance.
    const inkMid = (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
    const dx = rtl ? -(m.width / 2 + inkMid) : -(inkMid - m.width / 2);
    offsets[word.text] = { dx, dy: -inkCentreY };
  }
  return offsets;
}

export function HelloIntro({ onDone }: { onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState<"slow" | "fast">();
  const leftRef = useRef(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const [offsets, setOffsets] = useState<
    Record<string, { dx: number; dy: number }>
  >({});

  useLayoutEffect(() => {
    if (overlayRef.current) setOffsets(centreOffsets(overlayRef.current));
  }, []);

  const leave = useCallback(
    (speed: "slow" | "fast") => {
      if (leftRef.current) return;
      leftRef.current = true;
      if (speed === "slow") playSound("chime");
      setLeaving(speed);
      window.setTimeout(onDone, speed === "fast" ? skipMs : leaveMs);
    },
    [onDone],
  );

  useEffect(() => {
    try {
      sessionStorage.setItem(seenKey, "1");
    } catch {
      /* It just plays again next time. */
    }
    const root = document.documentElement;
    root.classList.add("intro-playing");
    return () => root.classList.remove("intro-playing");
  }, []);

  // A tick for each greeting, a little higher every time as they speed up.
  useEffect(() => {
    playSound("tick", 1 + index * 0.07);
  }, [index]);

  useEffect(() => {
    if (leaving) return;
    const word = greetings[index];
    const last = index === greetings.length - 1;
    const shown = word.reveal + word.hold;
    const timer = window.setTimeout(
      () => (last ? leave("slow") : setIndex(index + 1)),
      shown,
    );
    return () => window.clearTimeout(timer);
  }, [index, leaving, leave]);

  useEffect(() => {
    const skip = (event: Event) => {
      if (event instanceof KeyboardEvent && (event.metaKey || event.ctrlKey)) {
        return;
      }
      leave("fast");
    };
    const passive = { passive: true } as const;
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip, passive);
    window.addEventListener("wheel", skip, passive);
    window.addEventListener("touchmove", skip, passive);
    return () => {
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
    };
  }, [leave]);

  // The word on screen, and the one before it while it dissolves.
  const shown = greetings
    .map((word, at) => ({ word, at }))
    .filter(({ at }) => at === index || at === index - 1);
  return (
    <div
      ref={overlayRef}
      className="hello-intro"
      data-leaving={leaving}
      aria-hidden="true"
    >
      <div className="hello-intro-stage">
        {shown.map(({ word, at }) => (
          <p
            key={word.text}
            className="hello-intro-word"
            lang={word.lang}
            dir={word.lang === "ar" ? "rtl" : undefined}
            data-out={at < index || undefined}
            style={
              {
                "--reveal": `${word.reveal}ms`,
                translate: offsets[word.text]
                  ? `${offsets[word.text].dx}px ${offsets[word.text].dy}px`
                  : undefined,
                // Dissolve over most of the next word's writing.
                "--dissolve": `${Math.round((greetings[at + 1]?.reveal ?? 0) * 0.75)}ms`,
              } as CSSProperties
            }
          >
            {word.text}
          </p>
        ))}
      </div>
      <p className="hello-intro-hint">
        <span className="hello-intro-hint-key">Press any key to skip</span>
        <span className="hello-intro-hint-tap">Tap to skip</span>
      </p>
    </div>
  );
}
