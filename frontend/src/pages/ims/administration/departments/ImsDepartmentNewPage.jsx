import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Building2, Save, Shield } from "lucide-react";
import { apiFetch } from "../../../../ims/api";
import { useAuth } from "../../../../ims/AuthContext";
import { can } from "../../../../ims/access";
import { imsError, imsSuccess } from "../../../../ims/notify";
import { IMS_CADRAGE_DETAIL_STYLES } from "../_shared/imsCadrageDetailStyles";

export default function ImsDepartmentNewPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [abbr, setAbbr] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!can(user, "departments:create")) {
    return (
      <div className="ind-detail">
        <style>{IMS_CADRAGE_DETAIL_STYLES}</style>
        <p>Accès réservé.</p>
      </div>
    );
  }

  return (
    <div className="ind-detail">
      <style>{IMS_CADRAGE_DETAIL_STYLES}</style>

      <Link to="/ims/departments" className="ind-back">
        <ArrowLeft size={14} strokeWidth={2.5} /> Retour à la liste
      </Link>

      <div className="ind-header">
        <div className="ind-header-left">
          <div className="ind-icon-box" style={{ background: "#ccfbf1", color: "#0d9488" }}>
            <Building2 size={26} strokeWidth={2} />
          </div>
          <div>
            <div className="ind-ref">Nouveau</div>
            <h1 className="ind-title">Ajouter un département</h1>
            <p className="ind-kicker">Création d&apos;une entité dans le référentiel actif</p>
          </div>
        </div>
      </div>

      {error ? <div className="ind-alert ind-alert-error">{error}</div> : null}

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!name.trim()) {
            imsError("Veuillez saisir un nom.");
            return;
          }
          setSubmitting(true);
          setError("");
          try {
            await apiFetch("/departments", {
              method: "POST",
              body: JSON.stringify({
                name: name.trim(),
                abbr: abbr.trim() || undefined,
              }),
            });
            imsSuccess("Département créé.");
            navigate("/ims/departments");
          } catch (err) {
            imsError(err);
            setError(err.message);
          } finally {
            setSubmitting(false);
          }
        }}
      >
        <section className="ind-card">
          <div className="ind-section-head">
            <h2 className="ind-section-title">
              <Shield size={16} /> Identité
            </h2>
            <p className="ind-section-desc">
              Nom officiel et abréviation courte (affichée dans l&apos;en-tête IMS).
            </p>
          </div>
          <div className="ind-form-grid">
            <div className="ind-field ind-field-full">
              <label htmlFor="dept-name">Nom du département</label>
              <input
                id="dept-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ex. Ministère de l'Économie et des Finances"
                required
              />
            </div>
            <div className="ind-field">
              <label htmlFor="dept-abbr">Abréviation</label>
              <input
                id="dept-abbr"
                value={abbr}
                onChange={(e) => setAbbr(e.target.value.toUpperCase())}
                placeholder="ex. MEF"
                maxLength={16}
              />
            </div>
          </div>
        </section>

        <div className="ind-form-actions">
          <button type="button" className="ind-btn ind-btn-ghost" onClick={() => navigate("/ims/departments")}>
            Annuler
          </button>
          <button type="submit" className="ind-btn ind-btn-ok" disabled={submitting}>
            <Save size={16} /> {submitting ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </form>
    </div>
  );
}
