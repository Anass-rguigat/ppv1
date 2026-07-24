import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Newspaper, Save, Trash2 } from "lucide-react";
import { useAuth } from "../../../ims/AuthContext";
import { can } from "../../../ims/access";
import { imsError, imsSuccess } from "../../../ims/notify";
import {
  obsAdminFetch,
  obsAdminFetchMultipart,
  obsPublicNewsDocumentUrl,
  obsPublicNewsImageUrl,
} from "../../../ims/obsApi";
import { IMS_CADRAGE_DETAIL_STYLES } from "../administration/_shared/imsCadrageDetailStyles";
import { useObsDeleteModal } from "./useObsDeleteModal";

const PAGE_STYLES = `
  ${IMS_CADRAGE_DETAIL_STYLES}
  .ind-news-form .ind-form-grid {
    grid-template-columns: 1fr;
  }
  .ind-news-form .ind-header-left {
    align-items: center;
  }
  .ind-news-form .ind-header-left .ind-title {
    margin: 0;
  }
  .ind-news-form .ind-preview-image {
    margin-top: 12px;
    max-width: 280px;
    border-radius: 12px;
    display: block;
  }
`;

export default function ObsPortalNewsFormPage() {
  const { itemId } = useParams();
  const isNew = !itemId || itemId === "new";
  const { user } = useAuth();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [publishedOn, setPublishedOn] = useState(new Date().toISOString().slice(0, 10));
  const [resourceType, setResourceType] = useState("link");
  const [externalUrl, setExternalUrl] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [documentFile, setDocumentFile] = useState(null);
  const [previewImageUrl, setPreviewImageUrl] = useState("");
  const [hasExistingImage, setHasExistingImage] = useState(false);
  const [existingDocumentName, setExistingDocumentName] = useState("");
  const [saving, setSaving] = useState(false);
  const { runDelete, DeleteModal } = useObsDeleteModal();

  const load = useCallback(async () => {
    const row = await obsAdminFetch(`/portal-news/${itemId}`);
    setTitle(row.title || "");
    setPublishedOn(row.published_on || "");
    setResourceType(row.resource_type || "link");
    setExternalUrl(row.external_url || "");
    setHasExistingImage(Boolean(row.image_path));
    setPreviewImageUrl(obsPublicNewsImageUrl(row.id));
    setExistingDocumentName(row.document_file_name || "");
  }, [itemId]);

  useEffect(() => {
    if (!can(user, "obs:manage")) return;
    if (!isNew) load().catch(imsError);
  }, [load, user, isNew]);

  useEffect(() => {
    if (!imageFile) return undefined;
    const url = URL.createObjectURL(imageFile);
    setPreviewImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  if (!can(user, "obs:manage")) return <p>Accès réservé.</p>;

  const buildFormData = () => {
    const form = new FormData();
    form.append("title", title.trim());
    form.append("published_on", publishedOn);
    form.append("resource_type", resourceType);
    if (resourceType === "link") {
      form.append("external_url", externalUrl.trim());
    }
    if (imageFile) form.append("image", imageFile);
    if (resourceType === "document" && documentFile) form.append("document", documentFile);
    return form;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (isNew && !imageFile) {
      imsError(new Error("Image de couverture requise."));
      return;
    }
    if (isNew && resourceType === "document" && !documentFile) {
      imsError(new Error("Document PDF requis."));
      return;
    }
    setSaving(true);
    try {
      const form = buildFormData();
      if (isNew) {
        await obsAdminFetchMultipart("/portal-news", form, { method: "POST" });
        imsSuccess("Actualité créée.");
      } else {
        await obsAdminFetchMultipart(`/portal-news/${itemId}`, form, { method: "PATCH" });
        imsSuccess("Actualité enregistrée.");
      }
      navigate("/ims/observatoire/actualites");
    } catch (err) {
      imsError(err);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setSaving(true);
    try {
      await runDelete({
        confirmTitle: "Supprimer l'actualité",
        confirmLabelText: `l'actualité « ${title} »`,
        deleteRequest: () => obsAdminFetch(`/portal-news/${itemId}`, { method: "DELETE" }),
        onSuccess: () => {
          imsSuccess("Actualité supprimée.");
          navigate("/ims/observatoire/actualites");
        },
      });
    } catch (err) {
      imsError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="ind-detail ind-news-form">
      <style>{PAGE_STYLES}</style>
      <Link to="/ims/observatoire/actualites" className="ind-back">
        <ArrowLeft size={14} /> Retour
      </Link>
      <div className="ind-header">
        <div className="ind-header-left">
          <div className="ind-icon-box">
            <Newspaper size={26} strokeWidth={2} />
          </div>
          <h1 className="ind-title">{isNew ? "Nouvelle actualité" : "Modifier l'actualité"}</h1>
        </div>
      </div>

      <form onSubmit={submit}>
        <section className="ind-card">
          <div className="ind-form-grid">
            <div className="ind-field ind-field-full">
              <label htmlFor="obs-news-title">Titre *</label>
              <input
                id="obs-news-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="ind-field ind-field-full">
              <label htmlFor="obs-news-date">Date de publication *</label>
              <input
                id="obs-news-date"
                type="date"
                value={publishedOn}
                onChange={(e) => setPublishedOn(e.target.value)}
                required
              />
            </div>
            <div className="ind-field ind-field-full">
              <label htmlFor="obs-news-image">
                {isNew ? "Image de couverture *" : "Image de couverture"}
              </label>
              <input
                id="obs-news-image"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
              {!isNew && hasExistingImage && !imageFile ? (
                <p className="ind-field-help">Laissez vide pour conserver l&apos;image actuelle.</p>
              ) : (
                <p className="ind-field-help">JPG, PNG, WEBP ou GIF — max 8 Mo.</p>
              )}
              {previewImageUrl ? (
                <img src={previewImageUrl} alt="" className="ind-preview-image" />
              ) : null}
            </div>
            <div className="ind-field ind-field-full">
              <label htmlFor="obs-news-resource-type">Type de ressource *</label>
              <select
                id="obs-news-resource-type"
                value={resourceType}
                onChange={(e) => setResourceType(e.target.value)}
              >
                <option value="link">Lien externe</option>
                <option value="document">Document PDF</option>
              </select>
            </div>
            {resourceType === "link" ? (
              <div className="ind-field ind-field-full">
                <label htmlFor="obs-news-url">URL du lien *</label>
                <input
                  id="obs-news-url"
                  type="url"
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  placeholder="https://..."
                  required
                />
              </div>
            ) : (
              <div className="ind-field ind-field-full">
                <label htmlFor="obs-news-document">Document PDF {isNew ? "*" : ""}</label>
                <input
                  id="obs-news-document"
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setDocumentFile(e.target.files?.[0] || null)}
                />
                {!isNew && existingDocumentName && !documentFile ? (
                  <p className="ind-field-help">
                    Laissez vide pour conserver le document actuel — {existingDocumentName}{" "}
                    <a href={obsPublicNewsDocumentUrl(Number(itemId))} target="_blank" rel="noreferrer">
                      (aperçu)
                    </a>
                  </p>
                ) : (
                  <p className="ind-field-help">PDF uniquement — max 15 Mo.</p>
                )}
              </div>
            )}
          </div>
        </section>

        <div className="ind-form-actions">
          <button type="submit" className="ind-btn ind-btn-ok" disabled={saving}>
            <Save size={16} /> {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
          {!isNew ? (
            <button type="button" className="ind-btn ind-btn-no" disabled={saving} onClick={remove}>
              <Trash2 size={16} /> Supprimer
            </button>
          ) : null}
        </div>
      </form>
      {DeleteModal}
    </div>
  );
}
