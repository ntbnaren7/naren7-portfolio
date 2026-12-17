import { hackathonHosts } from "../../data/hackathon-hosts";
import { hackathonMeta } from "../../data/hackathon-meta";
import { hackathons } from "../../data/hackathons";
import { skills } from "../../data/skills";

export type Hackathon = (typeof hackathons)[number];

/** Icon names for the stack chips in the details windows. */
export const showcaseTechIcons: Partial<Record<string, string>> = {
  ...Object.fromEntries(skills),
  "Gemini Live API": "gemini",
  Gemini: "gemini",
  SQLite: "sqlite",
  Pandas: "pandas",
  NumPy: "numpy",
  TensorFlow: "tensorflow",
  ESP32: "espressif",
  YOLOv8s: "ultralytics",
  "ONNX Runtime": "onnx",
  OpenCV: "opencv",
  Dart: "dart",
};

/** The extra facts for an event (host, city, result), if there are any. */
export const metaFor = (event: Hackathon) => hackathonMeta[event.name];

/** The host's logo entry, if the event has a host with a logo. */
export const hostFor = (event: Hackathon) =>
  hackathonHosts.find((host) => host.name === metaFor(event)?.host);

/**
 * The mark for an event: the host's own logo in one grey tone, or, where the
 * event has no logo, a monogram of its name.
 */
export function HostMark({
  event,
  height = 26,
}: {
  event: Hackathon;
  height?: number;
}) {
  const host = hostFor(event);
  if (host?.logo) {
    return (
      <img
        className="hk-mark-img"
        src={host.logo}
        alt=""
        style={{ height: Math.min(height, (host.height ?? height) * 1.05) }}
        loading="lazy"
        decoding="async"
      />
    );
  }
  const letters = event.name
    .replace(/[^A-Za-z ]/g, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("");
  return <span className="hk-mark-mono">{letters}</span>;
}

/** The short word for a result, shared by the designs. */
export const kindLabel = {
  win: "Winner",
  "runner-up": "Runner-up",
  top: "Top 1%",
  finalist: "Finalist",
  built: "Built",
} as const;

/** Where and when an event was, as one line. */
export const whereOf = (event: Hackathon) =>
  [metaFor(event)?.city || event.location, metaFor(event)?.when]
    .filter(Boolean)
    .join(" · ");

/**
 * The marks of everyone behind an event: its host's logo and, where there is
 * one, its partner's, with a small cross between them.
 */
export function HostMarks({
  event,
  height = 26,
}: {
  event: Hackathon;
  height?: number;
}) {
  const partner = hackathonHosts.find(
    (host) => host.name === metaFor(event)?.partner,
  );
  return (
    <>
      <HostMark event={event} height={height} />
      {partner?.logo && (
        <>
          <span className="hk-cross" aria-hidden="true">
            ×
          </span>
          <img
            className="hk-mark-img"
            src={partner.logo}
            alt=""
            style={{
              height: Math.min(height, (partner.height ?? height) * 1.05),
            }}
            loading="lazy"
            decoding="async"
          />
        </>
      )}
    </>
  );
}
