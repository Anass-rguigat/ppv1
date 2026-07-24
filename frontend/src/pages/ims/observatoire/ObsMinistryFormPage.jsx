import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Building2, Save, Trash2 } from "lucide-react";
import { useAuth } from "../../../ims/AuthContext";
import { can } from "../../../ims/access";
import { imsError, imsSuccess } from "../../../ims/notify";
import { obsAdminFetch } from "../../../ims/obsApi";
import { IMS_CADRAGE_DETAIL_STYLES } from "../administration/_shared/imsCadrageDetailStyles";
import ObsIconPicker from "./ObsIconPicker";
import { ministryUsageLabel, ministryUsageTotal } from "./obsDeleteUi";
import { useObsDeleteModal } from "./useObsDeleteModal";

const PAGE_STYLES = `
  ${IMS_CADRAGE_DETAIL_STYLES}
  .ind-ministry-form .ind-form-grid {
    grid-template-columns: 1fr;
  }
  .ind-ministry-form .ind-header-left {
    align-items: center;
  }
  .ind-ministry-form .ind-header-left .ind-title {
    margin: 0;
  }
`;

export default function ObsMinistryFormPage() {
  const { ministryId } = useParams();
  const isNew = !ministryId || ministryId === "new";
  const { user } = useAuth();
  const navigate = useNavigate();
  const [abbr, setAbbr] = useState("");
  const [label, setLabel] = useState("");
  const [iconKey, setIconKey] = useState("account_balance");
  const [usage, setUsage] = useState(null);
  const [saving, setSaving] = useState(false);
  const { runDelete, DeleteModal } = useObsDeleteModal();

  const load = useCallback(async () => {
    const m = await obsAdminFetch(`/ministries/${ministryId}`);
    setAbbr(m.abbr);
    setLabel(m.label);
    setIconKey(m.icon_key);
    setUsage(m.usage || null);
  }, [ministryId]);

  useEffect(() => {
    if (!can(user, "obs:manage")) return;
    if (!isNew) load().catch(imsError);
  }, [load, user, isNew]);

  if (!can(user, "obs:manage")) return <p>Accès réservé.</p>;

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body = { abbr, label, icon_key: iconKey };
      if (isNew) {
        await obsAdminFetch("/ministries", { method: "POST", body: JSON.stringify(body) });
        imsSuccess("Ministère créé.");
      } else {
        await obsAdminFetch(`/ministries/${ministryId}`, { method: "PATCH", body: JSON.stringify(body) });
        imsSuccess("Ministère enregistré.");
      }
      navigate("/ims/observatoire/ministeres");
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
        usageTotal: ministryUsageTotal(usage),
        blockedMessage: ministryUsageLabel,
        blockedTitle: "Impossible de supprimer ce ministère",
        confirmTitle: "Supprimer le ministère",
        confirmLabelText: `le ministère « ${label || abbr} »`,
        deleteRequest: () => obsAdminFetch(`/ministries/${ministryId}`, { method: "DELETE" }),
        onSuccess: () => {
          imsSuccess("Ministère supprimé.");
          navigate("/ims/observatoire/ministeres");
        },
      });
    } catch (err) {
      imsError(err);
    } finally {
      setSaving(false);
    }
  };

  const usageTotal = ministryUsageTotal(usage);
  const usageHelp = !isNew && usage ? ministryUsageLabel(usage) : null;

  return (
    <div className="ind-detail ind-ministry-form">
      <style>{PAGE_STYLES}</style>
      <Link to="/ims/observatoire/ministeres" className="ind-back">
        <ArrowLeft size={14} /> Retour
      </Link>
      <div className="ind-header">
        <div className="ind-header-left">
          <div className="ind-icon-box">
            <Building2 size={26} strokeWidth={2} />
          </div>
          <h1 className="ind-title">{isNew ? "Nouveau ministère" : "Modifier le ministère"}</h1>
        </div>
      </div>
      <form onSubmit={submit}>
        <section className="ind-card">
          <div className="ind-form-grid">
            <div className="ind-field ind-field-full">
              <label htmlFor="obs-ministry-abbr">Sigle *</label>
              <input
                id="obs-ministry-abbr"
                value={abbr}
                onChange={(e) => setAbbr(e.target.value)}
                required
              />
              <p className="ind-field-help">Abréviation affichée dans les listes et filtres.</p>
            </div>
            <div className="ind-field ind-field-full">
              <label htmlFor="obs-ministry-label">Intitulé officiel *</label>
              <input
                id="obs-ministry-label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                required
              />
            </div>
            <div className="ind-field ind-field-full">
              <ObsIconPicker
                label="Icône du ministère"
                value={iconKey}
                defaultIcon="account_balance"
                onChange={setIconKey}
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
          <button type="submit" className="ind-btn ind-btn-ok" disabled={saving}>
            <Save size={16} /> {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
          {!isNew ? (
            <button
              type="button"
              className="ind-btn ind-btn-no"
              disabled={saving}
              onClick={remove}
              title={usageTotal > 0 ? "Supprimez d'abord les données liées à ce ministère" : undefined}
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
