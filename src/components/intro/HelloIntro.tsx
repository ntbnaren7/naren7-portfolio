import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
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

export function HelloIntro({ onDone }: { onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState<"slow" | "fast">();
  const leftRef = useRef(false);

  const leave = useCallback(
    (speed: "slow" | "fast") => {
      if (leftRef.current) return;
      leftRef.current = true;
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
    <div className="hello-intro" data-leaving={leaving} aria-hidden="true">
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
