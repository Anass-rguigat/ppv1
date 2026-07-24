import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Globe, Save, Trash2 } from "lucide-react";
import { useAuth } from "../../../ims/AuthContext";
import { canAccessObsDomaines } from "../../../ims/access";
import { imsError, imsSuccess } from "../../../ims/notify";
import { obsAdminFetch } from "../../../ims/obsApi";
import { IMS_CADRAGE_DETAIL_STYLES } from "../administration/_shared/imsCadrageDetailStyles";
import ObsIconPicker from "./ObsIconPicker";
import { domainUsageLabel, domainUsageTotal } from "./obsDeleteUi";
import { useObsDeleteModal } from "./useObsDeleteModal";

const PAGE_STYLES = `
  ${IMS_CADRAGE_DETAIL_STYLES}
  .ind-domain-form .ind-form-grid {
    grid-template-columns: 1fr;
  }
  .ind-domain-form .ind-header-left {
    align-items: center;
  }
  .ind-domain-form .ind-header-left .ind-title {
    margin: 0;
  }
`;

export default function ObsDomainFormPage() {
  const { domainId } = useParams();
  const isNew = !domainId || domainId === "new";
  const { user } = useAuth();
  const navigate = useNavigate();
  const [label, setLabel] = useState("");
  const [iconKey, setIconKey] = useState("forest");
  const [intro, setIntro] = useState("");
  const [usage, setUsage] = useState(null);
  const [canWrite, setCanWrite] = useState(true);
  const [saving, setSaving] = useState(false);
  const { runDelete, DeleteModal } = useObsDeleteModal();

  const load = useCallback(async () => {
    const d = await obsAdminFetch(`/domains/${domainId}`);
    setLabel(d.label);
    setIconKey(d.icon_key);
    setIntro(d.intro_short || "");
    setUsage(d.usage || null);
    setCanWrite(d.permissions?.can_write !== false);
  }, [domainId]);

  useEffect(() => {
    if (!canAccessObsDomaines(user)) return;
    if (!isNew) load().catch(imsError);
  }, [load, user, isNew]);

  if (!canAccessObsDomaines(user)) return <p>Accès réservé.</p>;

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isNew) {
        await obsAdminFetch("/domains", {
          method: "POST",
          body: JSON.stringify({
            label,
            icon_key: iconKey,
            intro_short: intro,
          }),
        });
        imsSuccess("Domaine créé.");
      } else {
        await obsAdminFetch(`/domains/${domainId}`, {
          method: "PATCH",
          body: JSON.stringify({
            label,
            icon_key: iconKey,
            intro_short: intro,
          }),
        });
        imsSuccess("Domaine enregistré.");
      }
      navigate("/ims/observatoire/domaines");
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
        usage,
        usageTotal: domainUsageTotal(usage),
        blockedMessage: domainUsageLabel,
        blockedTitle: "Impossible de supprimer ce domaine",
        confirmTitle: "Supprimer le domaine",
        confirmLabelText: `le domaine « ${label} »`,
        deleteRequest: () => obsAdminFetch(`/domains/${domainId}`, { method: "DELETE" }),
        onSuccess: () => {
          imsSuccess("Domaine supprimé.");
          navigate("/ims/observatoire/domaines");
        },
      });
    } catch (err) {
      imsError(err);
    } finally {
      setSaving(false);
    }
  };

  const usageTotal = domainUsageTotal(usage);
  const usageHelp = !isNew && usage ? domainUsageLabel(usage) : null;

  return (
    <div className="ind-detail ind-domain-form">
      <style>{PAGE_STYLES}</style>
      <Link to="/ims/observatoire/domaines" className="ind-back">
        <ArrowLeft size={14} /> Retour
      </Link>
      <div className="ind-header">
        <div className="ind-header-left">
          <div className="ind-icon-box">
            <Globe size={26} strokeWidth={2} />
          </div>
          <h1 className="ind-title">{isNew ? "Nouveau domaine" : "Modifier le domaine"}</h1>
        </div>
      </div>
      <form onSubmit={submit}>
        <section className="ind-card">
          <div className="ind-form-grid">
            <div className="ind-field ind-field-full">
              <label htmlFor="obs-domain-label">Libellé affiché *</label>
              <input
                id="obs-domain-label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                required
              />
              <p className="ind-field-help">Nom visible dans la barre latérale du portail public.</p>
            </div>
            <div className="ind-field ind-field-full">
              <ObsIconPicker
                label="Icône du domaine"
                value={iconKey}
                defaultIcon="folder"
                onChange={setIconKey}
              />
            </div>
            <div className="ind-field ind-field-full">
              <label htmlFor="obs-domain-intro">Introduction courte</label>
              <textarea
                id="obs-domain-intro"
                rows={3}
                value={intro}
                onChange={(e) => setIntro(e.target.value)}
              />
            </div>
            {usageHelp ? (
              <div className="ind-field ind-field-full">
                <p
                  className="ind-field-help"
                  style={usageTotal > 0 ? { color: "#b45309", fontWeight: 500 } : undefined}
                >
                  {usageHelp}
                </p>
              </div>
            ) : null}
          </div>
        </section>
        <div className="ind-form-actions">
          <button type="submit" className="ind-btn ind-btn-ok" disabled={saving || (!isNew && !canWrite)}>
            <Save size={16} /> {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
          {!isNew ? (
            <button
              type="button"
              className="ind-btn ind-btn-no"
              disabled={saving || !canWrite}
              onClick={remove}
              title={usageTotal > 0 ? "Supprimez d'abord les données liées à ce domaine" : undefined}
            >
              <Trash2 size={16} /> Supprimer
            </button>
          ) : null}
        </div>
      </form>
      {DeleteModal}
    </div>
  );
}
