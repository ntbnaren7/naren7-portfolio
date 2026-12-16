import { useEffect, useRef, useState } from "react";
import { Download, ScrollText } from "lucide-react";
import { resume } from "../data/resume";
import "../styles/resume-dialog.css";

export function ResumeDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const downloadLink = useRef<HTMLAnchorElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
    if (!open) dialog.current?.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      id="resume-preview"
      className="resume-dialog"
      aria-labelledby="resume-preview-title"
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <header className="resume-toolbar">
        <div className="resume-title">
          <span className="resume-tile" aria-hidden="true">
            <ScrollText size={18} strokeWidth={2} />
          </span>
          <div>
            <h2 id="resume-preview-title">Resume</h2>
            <p>Naren · PDF</p>
          </div>
        </div>
        <div className="resume-toolbar-actions">
          <a
            ref={downloadLink}
            href={resume.pdf}
            download={resume.downloadName}
            hidden
            aria-hidden="true"
          />
          <button
            type="button"
            className="resume-download"
            onClick={() => downloadLink.current?.click()}
          >
            <Download size={16} strokeWidth={2.2} aria-hidden="true" />
            Download
          </button>
          <button
            type="button"
            className="resume-close"
            onClick={onClose}
            aria-label="Close resume preview"
            autoFocus
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8.2 8.2 15.8 15.8M15.8 8.2 8.2 15.8" />
            </svg>
          </button>
        </div>
      </header>
      <div
        className="resume-image-scroll"
        tabIndex={0}
        aria-label="Resume image"
        aria-busy={!loaded}
      >
        {!loaded && (
          <p className="resume-loading" role="status">
            Loading resume…
          </p>
        )}
        <img
          src={resume.image}
          alt="Naren’s resume"
          width={1600}
          height={2262}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
        />
      </div>
    </dialog>
  );
}
