import { useMemo, useState } from "react";
import { FileText, Link2, Plus, Trash2, Upload } from "lucide-react";
import ObsIconPicker from "./ObsIconPicker";
import { emptyPolicyDocument } from "../../../ims/observatoire/chartCatalog";
import { obsAdminUploadDocumentPdf } from "../../../ims/obsApi";
import { imsError, imsSuccess } from "../../../ims/notify";
import "./obsPolicyDocumentsEditor.css";

function docSourceType(doc) {
  return doc?.source_type === "pdf" ? "pdf" : "link";
}

function docIsReady(doc) {
  if (!doc?.title?.trim()) return false;
  if (docSourceType(doc) === "pdf") return Boolean(doc.file_path?.trim() || doc.file_name?.trim());
  return Boolean(doc.url?.trim());
}

function docStatus(doc) {
  if (docIsReady(doc)) return { key: "ready", label: "Prêt" };
  if (doc?.title?.trim() || doc?.url?.trim() || doc?.file_name) return { key: "draft", label: "Brouillon" };
  return { key: "empty", label: "À compléter" };
}

function DocumentPreview({ doc }) {
  const isPdf = docSourceType(doc) === "pdf";
  const icon = doc.icon_key || (isPdf ? "picture_as_pdf" : "description");
  const title = doc.title?.trim() || "Titre du document";
  const sub = doc.subtitle?.trim() || "Courte description affichée sous le titre.";
  const cta = isPdf ? "Télécharger le PDF" : "Ouvrir le lien";

  return (
    <div className={`obs-doc-preview-card${isPdf ? " obs-doc-preview-card--pdf" : ""}`}>
      <div className="obs-doc-preview-card__icon" aria-hidden>
        <span className="material-symbols-outlined">{icon}</span>
      </div>
      {doc.type_label?.trim() ? (
        <span className="obs-doc-preview-card__type">{doc.type_label}</span>
      ) : null}
      <div className="obs-doc-preview-card__title">{title}</div>
      <div className="obs-doc-preview-card__sub">{sub}</div>
      {isPdf && doc.file_name ? (
        <div className="obs-doc-preview-card__sub" style={{ fontFamily: "ui-monospace, Menlo, monospace" }}>
          {doc.file_name}
        </div>
      ) : null}
      <span className="obs-doc-preview-card__cta">
        {cta}
        <span className="material-symbols-outlined" style={{ fontSize: 14 }} aria-hidden>
          {isPdf ? "download" : "open_in_new"}
        </span>
      </span>
    </div>
  );
}

function PublishChecklist({ doc }) {
  const isPdf = docSourceType(doc) === "pdf";
  const checks = [
    { ok: Boolean(doc.title?.trim()), label: "Titre renseigné" },
    isPdf
      ? { ok: Boolean(doc.file_path || doc.file_name), label: "PDF téléversé" }
      : { ok: Boolean(doc.url?.trim()), label: "URL valide" },
  ];
  return (
    <ul className="obs-docs-checklist" aria-label="Critères de publication">
      {checks.map((c) => (
        <li key={c.label} data-ok={c.ok}>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }} aria-hidden>
            {c.ok ? "check_circle" : "radio_button_unchecked"}
          </span>
          {c.label}
        </li>
      ))}
    </ul>
  );
}

export default function ObsPolicyDocumentsEditor({
  items,
  onChange,
  policyId,
  title = "Documents politique publique",
  embedded = false,
}) {
  const list = Array.isArray(items) ? items : [];
  const [uploadingIdx, setUploadingIdx] = useState(null);
  const [dragIdx, setDragIdx] = useState(null);

  const readyCount = useMemo(() => list.filter(docIsReady).length, [list]);

  const update = (index, patch) => {
    const next = [...list];
    const row = { ...next[index], ...patch };
    if (patch.source_type === "link") {
      row.file_path = "";
      row.file_name = "";
      if (row.icon_key === "picture_as_pdf") row.icon_key = "description";
    }
    if (patch.source_type === "pdf") {
      row.url = "";
      if (!row.icon_key || row.icon_key === "description") row.icon_key = "picture_as_pdf";
    }
    next[index] = row;
    onChange(next);
  };

  const remove = (index) => {
    onChange(list.filter((_, i) => i !== index));
  };

  const onPdfSelected = async (index, file) => {
    if (!file || !policyId) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      imsError(new Error("Seuls les fichiers PDF sont acceptés."));
      return;
    }
    setUploadingIdx(index);
    try {
      const meta = await obsAdminUploadDocumentPdf(policyId, file);
      update(index, {
        source_type: "pdf",
        file_path: meta.file_path,
        file_name: meta.file_name,
        url: "",
        icon_key: list[index]?.icon_key || "picture_as_pdf",
      });
      imsSuccess(`PDF « ${meta.file_name} » prêt à enregistrer.`);
    } catch (e) {
      imsError(e);
    } finally {
      setUploadingIdx(null);
    }
  };

  const addDocument = () => {
    onChange([...list, emptyPolicyDocument()]);
  };

  return (
    <section className={`ind-card obs-docs-editor${embedded ? " obs-docs-editor--embedded" : ""}`}>
      {!embedded ? (
        <div className="obs-docs-editor__header">
          <div className="obs-docs-editor__intro">
            <div className="obs-docs-editor__title-row">
              <div className="obs-docs-editor__title-icon" aria-hidden>
                <FileText size={20} strokeWidth={2} />
              </div>
              <h2 className="ind-section-title" style={{ margin: 0 }}>
                {title}
              </h2>
            </div>
            <p className="ind-field-help" style={{ margin: 0, maxWidth: 560, lineHeight: 1.55 }}>
              Référenciez les textes officiels affichés en carousel sur le portail public : lien externe ou
              fichier PDF. Chaque carte nécessite un titre et une source (URL ou PDF).
            </p>
          </div>
          <div className="obs-docs-editor__stats">
          <span className="obs-docs-stat">
            {list.length} document{list.length !== 1 ? "s" : ""}
          </span>
          <span className={`obs-docs-stat${readyCount ? " obs-docs-stat--ok" : ""}`}>
            {readyCount} prêt{readyCount !== 1 ? "s" : ""} à publier
          </span>
        </div>
        </div>
      ) : (
        <div className="obs-docs-editor__stats obs-docs-editor__stats--inline">
          <span className="obs-docs-stat">
            {list.length} document{list.length !== 1 ? "s" : ""}
          </span>
          <span className={`obs-docs-stat${readyCount ? " obs-docs-stat--ok" : ""}`}>
            {readyCount} prêt{readyCount !== 1 ? "s" : ""}
          </span>
        </div>
      )}

      {!list.length ? (
        <div className="obs-docs-empty">
          <div className="obs-docs-empty__icon" aria-hidden>
            <FileText size={28} strokeWidth={1.5} />
          </div>
          <h3>Aucun document pour cette fiche</h3>
          <p>
            Ajoutez lois, plans, rapports ou guides. Ils apparaîtront sous la section « Documents politique
            publique » sur la page publique.
          </p>
          <button type="button" className="ind-btn ind-btn-ok" onClick={addDocument}>
            <Plus size={16} /> Ajouter un premier document
          </button>
        </div>
      ) : null}

      {list.map((doc, i) => {
        const sourceType = docSourceType(doc);
        const status = docStatus(doc);
        const headTitle = doc.title?.trim() || `Document ${i + 1}`;

        return (
          <article key={doc.id ?? `doc-${i}`} className="obs-doc-card">
            <header className="obs-doc-card__head">
              <span className="obs-doc-card__index" aria-hidden>
                {i + 1}
              </span>
              <div className="obs-doc-card__head-meta">
                <div className="obs-doc-card__head-title">{headTitle}</div>
                <div className="obs-doc-card__head-sub">
                  {sourceType === "pdf" ? "Fichier PDF" : "Lien externe"}
                  {doc.type_label ? ` · ${doc.type_label}` : ""}
                </div>
              </div>
              <span className={`obs-doc-status obs-doc-status--${status.key}`}>{status.label}</span>
              <div className="obs-doc-card__actions">
                <button
                  type="button"
                  className="obs-doc-icon-btn obs-doc-icon-btn--danger"
                  title="Supprimer"
                  onClick={() => remove(i)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </header>

            <div className="obs-doc-card__body">
              <div className="obs-doc-card__form">
                <div className="obs-doc-section">
                  <h3 className="obs-doc-section__label">Source du document</h3>
                  <div className="obs-doc-segment" role="group" aria-label="Type de source">
                    <button
                      type="button"
                      className={`obs-doc-segment__btn${sourceType === "link" ? " obs-doc-segment__btn--active" : ""}`}
                      onClick={() => update(i, { source_type: "link" })}
                    >
                      <Link2 size={15} /> Lien web
                    </button>
                    <button
                      type="button"
                      className={`obs-doc-segment__btn${sourceType === "pdf" ? " obs-doc-segment__btn--active" : ""}`}
                      onClick={() => update(i, { source_type: "pdf" })}
                    >
                      <Upload size={15} /> Fichier PDF
                    </button>
                  </div>

                  {sourceType === "link" ? (
                    <div className="ind-field ind-field-full obs-doc-field-full">
                      <label htmlFor={`doc-url-${i}`}>Adresse web (URL) *</label>
                      <div className="obs-doc-url-wrap">
                        <Link2 size={16} className="obs-doc-url-icon" aria-hidden />
                        <input
                          id={`doc-url-${i}`}
                          type="url"
                          value={doc.url || ""}
                          onChange={(e) => update(i, { url: e.target.value })}
                          placeholder="https://www.exemple.gov.ma/document"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="ind-field ind-field-full obs-doc-field-full">
                      <label>Fichier PDF *</label>
                      <div
                        className={`obs-doc-upload${dragIdx === i ? " obs-doc-upload--drag" : ""}`}
                        onDragEnter={(e) => {
                          e.preventDefault();
                          setDragIdx(i);
                        }}
                        onDragLeave={() => setDragIdx(null)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          setDragIdx(null);
                          const f = e.dataTransfer.files?.[0];
                          if (f) onPdfSelected(i, f);
                        }}
                      >
                        <input
                          type="file"
                          accept="application/pdf,.pdf"
                          disabled={uploadingIdx === i}
                          aria-label="Choisir un fichier PDF"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) onPdfSelected(i, f);
                            e.target.value = "";
                          }}
                        />
                        <div className="obs-doc-upload__icon" aria-hidden>
                          <Upload size={28} strokeWidth={1.5} />
                        </div>
                        <div className="obs-doc-upload__title">
                          {uploadingIdx === i ? "Téléversement en cours…" : "Glissez un PDF ou cliquez pour parcourir"}
                        </div>
                        <div className="obs-doc-upload__hint">PDF uniquement · 15 Mo maximum</div>
                        {doc.file_name ? (
                          <div className="obs-doc-upload__file">
                            <FileText size={16} />
                            {doc.file_name}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  )}
                </div>

                <div className="obs-doc-section">
                  <h3 className="obs-doc-section__label">Contenu de la carte</h3>
                  <div className="obs-doc-fields">
                    <div className="ind-field obs-doc-field-full">
                      <label htmlFor={`doc-title-${i}`}>Titre du document *</label>
                      <input
                        id={`doc-title-${i}`}
                        value={doc.title || ""}
                        onChange={(e) => update(i, { title: e.target.value })}
                        placeholder="ex. Plan National de l'Eau 2020-2050"
                      />
                    </div>
                    <div className="ind-field obs-doc-field-full">
                      <label htmlFor={`doc-sub-${i}`}>Sous-titre / description</label>
                      <input
                        id={`doc-sub-${i}`}
                        value={doc.subtitle || ""}
                        onChange={(e) => update(i, { subtitle: e.target.value })}
                        placeholder="Courte phrase d'accroche pour le portail"
                      />
                    </div>
                    <div className="ind-field obs-doc-field-full">
                      <label htmlFor={`doc-type-${i}`}>Type (badge)</label>
                      <input
                        id={`doc-type-${i}`}
                        value={doc.type_label || ""}
                        onChange={(e) => update(i, { type_label: e.target.value })}
                        placeholder="Plan, Loi, Rapport…"
                      />
                    </div>
                    <div className="ind-field obs-doc-field-full">
                      <ObsIconPicker
                        label="Icône de la carte"
                        value={doc.icon_key || (sourceType === "pdf" ? "picture_as_pdf" : "description")}
                        defaultIcon={sourceType === "pdf" ? "picture_as_pdf" : "description"}
                        onChange={(icon_key) => update(i, { icon_key })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <aside className="obs-doc-card__preview">
                <p className="obs-doc-preview-label">Aperçu portail public</p>
                <DocumentPreview doc={doc} />
                <PublishChecklist doc={doc} />
              </aside>
            </div>
          </article>
        );
      })}

      {list.length > 0 ? (
        <button type="button" className="obs-docs-add" onClick={addDocument}>
          <Plus size={18} /> Ajouter un document
        </button>
      ) : null}
    </section>
  );
}
