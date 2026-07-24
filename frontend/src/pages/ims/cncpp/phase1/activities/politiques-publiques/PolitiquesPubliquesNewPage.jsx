import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Building2, Globe, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../../../../../ims/AuthContext";
import { canCreatePolitique } from "../../../../../../ims/access";
import { ensurePolitiquePublique } from "../../../../../../ims/phase1Api";
import PolicyMetaCard from "../PolicyMetaCard";
import {
  INTITULE_POLITIQUE_AUTRE,
  normalizePolicyMeta,
  resolveIntitulePolitique,
} from "../policyMetaConstants";
import { validateNewPolicyMetaBeforeSubmit } from "../policyMetaValidation";
import "../../../_shared/activity/cncppActivityPages.css";

function emptyCreateMeta() {
  return normalizePolicyMeta({
    intituleSelection: INTITULE_POLITIQUE_AUTRE,
    intituleAutre: "",
    intitulePolitique: "",
    domainId: "",
    domainePolitique: "",
    horizonTemporelDebut: "",
    horizonTemporelFin: "",
  });
}

/**
 * Création directe d'une politique publique :
 * intitulé, domaine, département (auto = créateur), horizon temporel.
 */
export default function PolitiquesPubliquesNewPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [policyMeta, setPolicyMeta] = useState(emptyCreateMeta);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const deptLabel = useMemo(() => {
    const abbr = String(user?.department_abbr || "").trim();
    const name = String(user?.department_name || "").trim();
    if (abbr && name) return `${abbr} — ${name}`;
    return name || abbr || "—";
  }, [user]);

  if (!canCreatePolitique(user)) {
    return (
      <div className="ind-detail">
        <Link to="/ims/cncpp/phase1/politiques-publiques/list" className="ind-back">
          <ArrowLeft size={14} strokeWidth={2.5} /> Retour à la liste
        </Link>
        <p className="ind-text">Vous n&apos;avez pas le droit de créer une politique publique.</p>
      </div>
    );
  }

  const handleSave = async () => {
    const pm = normalizePolicyMeta({
      ...policyMeta,
      intituleSelection: INTITULE_POLITIQUE_AUTRE,
    });
    const title = resolveIntitulePolitique(pm);
    if (!title) {
      setFieldErrors({ intituleAutre: "Indiquez l'intitulé de la politique publique." });
      toast.error("Indiquez l'intitulé de la politique publique.");
      return;
    }
    if (!pm.domainId) {
      setFieldErrors({ domainId: "Sélectionnez un domaine d'action." });
      toast.error("Sélectionnez un domaine d'action.");
      return;
    }
    if (!String(pm.horizonTemporelDebut || "").trim() || !String(pm.horizonTemporelFin || "").trim()) {
      toast.error("Renseignez l'horizon temporel (date de début et date de fin).");
      return;
    }
    if (!user?.department_id) {
      toast.error("Votre compte n'a pas de département — contactez un administrateur.");
      return;
    }

    setSaving(true);
    try {
      const ok = await validateNewPolicyMetaBeforeSubmit(pm, setFieldErrors);
      if (!ok) return;

      const row = await ensurePolitiquePublique({
        policyMeta: {
          ...pm,
          intitulePolitique: title,
        },
        domainId: Number(pm.domainId),
      });
      toast.success("Politique publique créée.");
      navigate(`/ims/cncpp/phase1/politiques-publiques/${row.id}`);
    } catch (e) {
      toast.error(e.message || "Création impossible");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="ind-detail">
      <Link to="/ims/cncpp/phase1/politiques-publiques/list" className="ind-back">
        <ArrowLeft size={14} strokeWidth={2.5} /> Retour à la liste
      </Link>

      <div className="ind-header">
        <div className="ind-header-left">
          <div className="ind-icon-box pp-edit-icon-box">
            <Globe size={26} strokeWidth={2} />
          </div>
          <div>
            <div className="ind-ref">Nouvelle politique</div>
            <h1 className="ind-title pp-edit-title">Créer une politique publique</h1>
          </div>
        </div>
      </div>

      <section className="ind-card ind-meta-bar">
        <div className="ind-meta-row">
          <Building2 size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">Département</span>
            <div className="ind-meta-value">{deptLabel}</div>
          </div>
        </div>
      </section>

      <section className="ind-card pp-edit-form-card">
        <div className="ind-section-head">
          <h2 className="ind-section-title">Données de la fiche</h2>
        </div>
        <PolicyMetaCard
          idPrefix="politique-new"
          value={policyMeta}
          onChange={setPolicyMeta}
          hideIntituleSelect
          showHeader={false}
          showHorizonTemporel
          fieldErrors={fieldErrors}
          onFieldErrorsChange={setFieldErrors}
        />
      </section>

      <div className="ind-footer" style={{ marginTop: 0 }}>
        <button
          type="button"
          className="ind-btn ind-btn-ghost"
          onClick={() => navigate("/ims/cncpp/phase1/politiques-publiques/list")}
        >
          <X size={16} strokeWidth={2.2} /> Annuler
        </button>
        <button type="button" className="ind-btn ind-btn-ok" disabled={saving} onClick={handleSave}>
          <Plus size={16} strokeWidth={2.2} />
          {saving ? "Création…" : "Créer la politique"}
        </button>
      </div>
    </div>
  );
}
