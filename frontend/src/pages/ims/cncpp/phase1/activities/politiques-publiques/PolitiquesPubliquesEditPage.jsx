import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Globe, RefreshCw, Save, User, X } from "lucide-react";
import { toast } from "sonner";
import { AuthorCell } from "../_shared/Phase1ListPage";
import { isoToFrDateTime } from "../_shared/phase1Dates";
import PolicyMetaCard from "../PolicyMetaCard";
import { normalizePolicyMeta } from "../policyMetaConstants";
import {
  getPolitiquePublique,
  updatePolitiquePublique,
} from "../../../../../../ims/phase1Api";
import "../../../_shared/activity/cncppActivityPages.css";

export default function PolitiquesPubliquesEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [policyMeta, setPolicyMeta] = useState(() => normalizePolicyMeta({}));
  const [head, setHead] = useState(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const d = await getPolitiquePublique(id, { archivedOk: false });
      if (d.is_archived) {
        toast.message("Cette politique est archivée — ouverture en lecture seule depuis le détail.");
        navigate(`/ims/cncpp/phase1/politiques-publiques/${id}?archived=1`, { replace: true });
        return;
      }
      setPolicyMeta(
        normalizePolicyMeta({
          ...(d.policyMeta || {}),
          domainId: d.domain_id ?? d.policyMeta?.domainId ?? "",
          domainePolitique: d.domain_label || d.policyMeta?.domainePolitique || "",
        }),
      );
      setHead(d);
    } catch (e) {
      toast.error(e.message || "Chargement impossible");
      navigate("/ims/cncpp/phase1/politiques-publiques/list");
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async () => {
    const pm = normalizePolicyMeta(policyMeta);
    if (!pm.domainId) {
      toast.error("Sélectionnez un domaine d'action.");
      return;
    }
    setSaving(true);
    try {
      await updatePolitiquePublique(id, {
        policyMeta: pm,
        domainId: Number(pm.domainId),
      });
      toast.success("Politique mise à jour");
      navigate(`/ims/cncpp/phase1/politiques-publiques/${id}`);
    } catch (e) {
      toast.error(e.message || "Enregistrement impossible");
    } finally {
      setSaving(false);
    }
  };

  const author =
    head?.created_by?.full_name || head?.created_by?.username || head?.author || "—";

  if (loading) {
    return (
      <div style={{ padding: 24, fontFamily: "Inter, sans-serif" }}>Chargement…</div>
    );
  }

  if (!head) {
    return null;
  }

  return (
    <div className="ind-detail">
<Link to={`/ims/cncpp/phase1/politiques-publiques/${id}`} className="ind-back">
        <ArrowLeft size={14} strokeWidth={2.5} /> Retour au détail
      </Link>

      <div className="ind-header">
          <div className="ind-header-left">
            <div className="ind-icon-box pp-edit-icon-box">
              <Globe size={26} strokeWidth={2} />
            </div>
            <div>
              <div className="ind-ref">{head.publicId ?? `POL-${head.id}`}</div>
              <h1 className="ind-title pp-edit-title">{head.title ?? "Politique publique"}</h1>
              <p className="pp-edit-kicker">Fiche politique · mode édition</p>
              <div className="ind-status-row">
                <span className="p1l-badge" style={{ background: "#ffedd5", color: "#9a3412" }}>
                  Modification
                </span>
              </div>
            </div>
        </div>
      </div>

      <section className="ind-card ind-meta-bar">
          <div className="ind-meta-row">
            <User size={15} strokeWidth={2.2} />
            <div>
              <span className="ind-meta-label">Créée par</span>
              <div className="ind-meta-value">
                <AuthorCell name={author} />
              </div>
            </div>
          </div>
          <div className="ind-meta-row">
            <RefreshCw size={15} strokeWidth={2.2} />
            <div>
              <span className="ind-meta-label">Département</span>
              <div className="ind-meta-value">{head.department ?? "—"}</div>
            </div>
          </div>
          <div className="ind-meta-row">
            <Calendar size={15} strokeWidth={2.2} />
            <div>
              <span className="ind-meta-label">Création</span>
              <div className="ind-meta-value">{isoToFrDateTime(head.created_at)}</div>
            </div>
          </div>
          <div className="ind-meta-row">
            <Calendar size={15} strokeWidth={2.2} />
            <div>
              <span className="ind-meta-label">Dernière mise à jour</span>
              <div className="ind-meta-value">
                {head.updated_at ? isoToFrDateTime(head.updated_at) : "—"}
              </div>
            </div>
          </div>
        </section>

        {Array.isArray(head.history) && head.history.length > 0 ? (
          <p className="ind-text" style={{ color: "#64748b", margin: "0 0 16px", fontSize: 13 }}>
            Dernière activité enregistrée : <strong>{head.history[0].summary}</strong> — par{" "}
            <strong>{head.history[0].actor}</strong>
            {head.history[0].actorDept && head.history[0].actorDept !== "—"
              ? <> ({head.history[0].actorDept})</>
              : null}{" "}
            · <strong>{head.history[0].timestamp}</strong>
          </p>
        ) : null}

        <p className="p1-edit-banner">
          Mode édition : le formulaire ci-dessous remplace la fiche jusqu&apos;à enregistrement ou annulation. Les
          changements mettent à jour la fiche et la clé technique ; en cas de conflit avec une autre politique active,
          l&apos;enregistrement sera refusé.
        </p>

        <section className="ind-card pp-edit-form-card">
          <div className="ind-section-head">
            <h2 className="ind-section-title">Données de la fiche</h2>
          </div>
          <PolicyMetaCard idPrefix={`politique-edit-${id}`} value={policyMeta} onChange={setPolicyMeta} />
        </section>

        <div className="ind-footer" style={{ marginTop: 0 }}>
          <button
            type="button"
            className="ind-btn ind-btn-ghost"
            onClick={() => navigate(`/ims/cncpp/phase1/politiques-publiques/${id}`)}
          >
            <X size={16} strokeWidth={2.2} /> Annuler les modifications
          </button>
          <button type="button" className="ind-btn ind-btn-ok" disabled={saving} onClick={handleSave}>
            <Save size={16} strokeWidth={2.2} />
            {saving ? "Enregistrement…" : "Enregistrer les modifications"}
          </button>
        </div>
    </div>
  );
}

/** Même base visuelle que la modification des problématiques (Phase 1). */
