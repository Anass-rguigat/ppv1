import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Save, Trash2 } from "lucide-react";
import { useAuth } from "../../../ims/AuthContext";
import { can } from "../../../ims/access";
import { imsError, imsSuccess } from "../../../ims/notify";
import { obsAdminFetch } from "../../../ims/obsApi";
import { IMS_CADRAGE_DETAIL_STYLES } from "../administration/_shared/imsCadrageDetailStyles";
import { yearUsageLabel, yearUsageTotal } from "./obsDeleteUi";
import { useObsDeleteModal } from "./useObsDeleteModal";

const PAGE_STYLES = `
  ${IMS_CADRAGE_DETAIL_STYLES}
  .ind-year-form .ind-form-grid {
    grid-template-columns: 1fr;
  }
  .ind-year-form .ind-header-left {
    align-items: center;
  }
  .ind-year-form .ind-header-left .ind-title {
    margin: 0;
  }
  .ind-year-form .ind-checkbox-label {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin: 0;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #64748b;
    cursor: pointer;
  }
  .ind-year-form .ind-checkbox-label input[type="checkbox"] {
    width: 16px;
    height: 16px;
    margin: 2px 0 0;
    padding: 0;
    flex-shrink: 0;
    accent-color: #00402f;
  }
  .ind-year-form .ind-checkbox-label span {
    flex: 1;
    line-height: 1.45;
  }
  .ind-year-form .ind-checkbox-label.is-disabled {
    cursor: not-allowed;
    opacity: 0.85;
  }
`;

export default function ObsYearFormPage() {
  const { yearId } = useParams();
  const isNew = !yearId || yearId === "new";
  const { user } = useAuth();
  const navigate = useNavigate();
  const [year, setYear] = useState(new Date().getFullYear());
  const [isDefault, setIsDefault] = useState(false);
  const [isDefaultLocked, setIsDefaultLocked] = useState(false);
  const [hasOtherYears, setHasOtherYears] = useState(false);
  const [usage, setUsage] = useState(null);
  const [saving, setSaving] = useState(false);
  const { runDelete, DeleteModal } = useObsDeleteModal();

  const load = useCallback(async () => {
    const row = await obsAdminFetch(`/reference-years/${yearId}`);
    setYear(row.year);
    setIsDefault(row.is_default);
    setIsDefaultLocked(Boolean(row.is_default));
    setUsage(row.usage || null);
  }, [yearId]);

  const loadNewYearContext = useCallback(async () => {
    const rows = await obsAdminFetch("/reference-years");
    const list = Array.isArray(rows) ? rows : [];
    setHasOtherYears(list.length > 0);
    if (list.length === 0) {
      setIsDefault(true);
      setIsDefaultLocked(true);
    }
  }, []);

  useEffect(() => {
    if (!can(user, "obs:manage")) return;
    if (isNew) {
      loadNewYearContext().catch(imsError);
      return;
    }
    load().catch(imsError);
  }, [load, loadNewYearContext, user, isNew]);

  if (!can(user, "obs:manage")) return <p>Accès réservé.</p>;

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isNew) {
        await obsAdminFetch("/reference-years", {
          method: "POST",
          body: JSON.stringify({ year, is_default: isDefault }),
        });
        imsSuccess(isDefault ? "Année créée et définie par défaut." : "Année créée.");
      } else {
        await obsAdminFetch(`/reference-years/${yearId}`, {
          method: "PATCH",
          body: JSON.stringify({ year, is_default: isDefault }),
        });
        imsSuccess(isDefault ? "Année enregistrée et définie par défaut." : "Année enregistrée.");
      }
      navigate("/ims/observatoire/annees");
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
        usageTotal: yearUsageTotal(usage),
        blockedMessage: yearUsageLabel,
        blockedTitle: "Impossible de supprimer cette année",
        confirmTitle: "Supprimer l'année",
        confirmLabelText: `l'année ${year}`,
        deleteRequest: () => obsAdminFetch(`/reference-years/${yearId}`, { method: "DELETE" }),
        onSuccess: () => {
          imsSuccess("Année supprimée.");
          navigate("/ims/observatoire/annees");
        },
      });
    } catch (err) {
      imsError(err);
    } finally {
      setSaving(false);
    }
  };

  const usageTotal = yearUsageTotal(usage);
  const usageHelp = !isNew && usage ? yearUsageLabel(usage) : null;
  const defaultHelp = isDefaultLocked
    ? "Cette année est actuellement l'année par défaut. Pour en choisir une autre, ouvrez une autre année et activez cette option."
    : isDefault && hasOtherYears
      ? "En enregistrant, cette année remplacera l'année par défaut actuelle."
      : "Une seule année peut être définie par défaut. Elle est proposée automatiquement sur les fiches politique et le portail public.";

  return (
    <div className="ind-detail ind-year-form">
      <style>{PAGE_STYLES}</style>
      <Link to="/ims/observatoire/annees" className="ind-back">
        <ArrowLeft size={14} /> Retour
      </Link>
      <div className="ind-header">
        <div className="ind-header-left">
          <div className="ind-icon-box">
            <Calendar size={26} strokeWidth={2} />
          </div>
          <h1 className="ind-title">{isNew ? "Nouvelle année" : "Modifier l'année"}</h1>
        </div>
      </div>
      <form onSubmit={submit}>
        <section className="ind-card">
          <div className="ind-form-grid">
            <div className="ind-field ind-field-full">
              <label htmlFor="obs-year-value">Année civile *</label>
              <input
                id="obs-year-value"
                type="number"
                min={1900}
                max={2200}
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                required
              />
              <p className="ind-field-help">Valeur entre 1900 et 2200.</p>
            </div>
            <div className="ind-field ind-field-full">
              <label
                className={`ind-checkbox-label${isDefaultLocked ? " is-disabled" : ""}`}
              >
                <input
                  type="checkbox"
                  checked={isDefault}
                  disabled={isDefaultLocked}
                  onChange={(e) => {
                    if (isDefaultLocked) return;
                    setIsDefault(e.target.checked);
                  }}
                />
                <span>Année par défaut sur le portail public</span>
              </label>
              <p className="ind-field-help">{defaultHelp}</p>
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
              title={
                usageTotal > 0
                  ? "Supprimez d'abord les fiches politique publiques liées à cette année"
                  : undefined
              }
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
