import "../styles/design-lab.css";

// TEMPORARY dev tool: replays the hello intro. Remove before launch.
export function DesignLab({ onPlayIntro }: { onPlayIntro: () => void }) {
  return (
    <button
      type="button"
      className="design-lab-play"
      onClick={onPlayIntro}
      aria-label="Play the hello intro"
    >
      <svg viewBox="0 0 10 10" aria-hidden="true">
        <path d="M2.5 1.2 8.6 5 2.5 8.8Z" />
      </svg>
      Play intro
    </button>
  );
}
