import React from "react";
import { Download } from "lucide-react";

/**
 * Panneau centré pour proposer un téléchargement PDF.
 * Le mot « télécharger » dans le texte et la zone dédiée déclenchent tous deux le téléchargement.
 */
export default function GuidePdfDownloadPanel({
  icon: Icon = Download,
  loading = false,
  downloading = false,
  canDownload = true,
  onDownload,
  messageBefore = "Souhaitez-vous",
  downloadWord = "télécharger",
  messageAfter = "le document PDF ?",
  zoneTitle = "Télécharger le document",
  zoneHint = "Cliquez sur cette zone ou sur le lien ci-dessus",
  loadingText = "Chargement…",
  warningMessage = null,
}) {
  const disabled = loading || downloading || !canDownload;

  const triggerDownload = () => {
    if (disabled || !onDownload) return;
    onDownload();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerDownload();
    }
  };

  return (
    <div className="cg-download-panel">
      <div
        className={`cg-download-icon${disabled && !loading ? " cg-download-icon--muted" : ""}`}
        aria-hidden
      >
        <Icon size={32} color={disabled && !loading ? "#94a3b8" : "#16a34a"} strokeWidth={2} />
      </div>

      {loading ? (
        <p className="cg-download-status">{loadingText}</p>
      ) : warningMessage ? (
        <p className="cg-download-warning">{warningMessage}</p>
      ) : (
        <>
          <p className="cg-download-message">
            {messageBefore}{" "}
            <button
              type="button"
              className="cg-download-inline"
              disabled={disabled}
              onClick={triggerDownload}
            >
              {downloading ? "téléchargement en cours…" : downloadWord}
            </button>{" "}
            {messageAfter}
          </p>

          <button
            type="button"
            className="cg-download-zone"
            disabled={disabled}
            onClick={triggerDownload}
            onKeyDown={handleKeyDown}
            aria-label={zoneTitle}
          >
            <span className="cg-download-zone-icon" aria-hidden>
              <Download size={22} strokeWidth={2.2} />
            </span>
            <span className="cg-download-zone-title">
              {downloading ? "Téléchargement en cours…" : zoneTitle}
            </span>
            <span className="cg-download-zone-hint">{zoneHint}</span>
          </button>
        </>
      )}
    </div>
  );
}
