import { useEffect, useId, useState } from "react";
import ObsCarouselShell from "./ObsCarouselShell";
import { obsPublicDocumentFileUrl } from "../../ims/obsApi";

const PAGE = 3;

function documentHref(doc) {
  if (!doc) return "";
  if (doc.sourceType === "pdf" || doc.source_type === "pdf") {
    if (doc.id) return obsPublicDocumentFileUrl(doc.id);
    if (doc.href) return doc.href;
    if (doc.url) return doc.url;
    return "";
  }
  return doc.href || doc.url || "";
}

function isValidDocument(doc) {
  if (!doc?.title) return false;
  const isPdf = doc.sourceType === "pdf" || doc.source_type === "pdf";
  if (isPdf) return Boolean(doc.id || documentHref(doc));
  return Boolean(documentHref(doc));
}

/**
 * Cartes documents politique publique avec carousel moderne.
 */
export default function PolicyDocumentsCarousel({ documents, className = "" }) {
  const titleId = useId();
  const items = Array.isArray(documents) ? documents.filter(isValidDocument) : [];
  const [page, setPage] = useState(0);

  useEffect(() => {
    setPage(0);
  }, [documents]);

  if (!items.length) return null;

  const pages = Math.max(1, Math.ceil(items.length / PAGE));
  const slice = items.slice(page * PAGE, page * PAGE + PAGE);

  return (
    <div
      className={`context-block context-block--tiered ind-documents-block ${className}`.trim()}
      role="region"
      aria-labelledby={titleId}
    >
      <div className="ctx-section-head">
        <h2 id={titleId} className="ctx-section-head-title">
          Documents politique publique
        </h2>
        <p className="ctx-section-lead">
          Textes de référence, lois, rapports et guides associés à cette fiche (liens ou PDF).
        </p>
      </div>

      <ObsCarouselShell
        className="ind-documents-inner"
        page={page}
        pages={pages}
        onPageChange={setPage}
        ariaLabel="Navigation des documents"
      >
        <div
          className="ind-documents-track"
          style={{ gridTemplateColumns: `repeat(${Math.min(slice.length, PAGE)}, 1fr)` }}
        >
          {slice.map((doc) => {
            const isPdf = doc.sourceType === "pdf" || doc.source_type === "pdf";
            const href = documentHref(doc);
            const cta = doc.openLabel || (isPdf ? "Télécharger le PDF" : "Ouvrir le lien");
            const icon = doc.icon || (isPdf ? "picture_as_pdf" : "description");
            return (
              <a
                key={doc.id ?? `${doc.title}-${href}`}
                className={`ind-doc-card${isPdf ? " ind-doc-card--pdf" : ""}`}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <div className="ind-doc-card-icon" aria-hidden>
                  <span className="mat">{icon}</span>
                </div>
                {doc.typeLabel ? <span className="ind-doc-card-type">{doc.typeLabel}</span> : null}
                <div className="ind-doc-card-title">{doc.title}</div>
                {doc.subtitle ? <div className="ind-doc-card-sub">{doc.subtitle}</div> : null}
                {isPdf && doc.fileName ? (
                  <div className="ind-doc-card-file">{doc.fileName}</div>
                ) : null}
                <span className="ind-doc-card-cta">
                  {cta}
                  <span className="mat" aria-hidden>
                    {isPdf ? "download" : "open_in_new"}
                  </span>
                </span>
              </a>
            );
          })}
        </div>
      </ObsCarouselShell>
    </div>
  );
}
