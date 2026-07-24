import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, History, Pencil, XCircle } from "lucide-react";
import IndicatorDomainAnalysePanel from "../../../components/indicateurs/IndicatorDomainAnalysePanel";
import { useAuth } from "../../../ims/AuthContext";
import {
  canAccessObsIndicateurs,
  canDecideObsIndicateur,
  canPublishObsIndicateur,
  canWriteObsIndicateur,
} from "../../../ims/access";
import { imsError, imsSuccess } from "../../../ims/notify";
import { obsAdminFetch } from "../../../ims/obsApi";
import { formatTs } from "../administration/_shared/userAdminConfig";
import { IMS_CADRAGE_DETAIL_STYLES } from "../administration/_shared/imsCadrageDetailStyles";
import "./obsPolicyDetailPage.css";

const STATUS_LABELS = {
  draft: "Brouillon",
  in_review: "En validation",
  rejected: "Rejeté",
  validated: "Validé — à publier",
  published: "Publié sur le portail",
};

export default function ObsPolicyDetailPage() {
  const { policyId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bundle, setBundle] = useState(null);
  const [meta, setMeta] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectDraft, setRejectDraft] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [preview, detail, hist] = await Promise.all([
        obsAdminFetch(`/policies/${policyId}/preview`),
        obsAdminFetch(`/policies/${policyId}`),
        obsAdminFetch(`/policies/${policyId}/history`),
      ]);
      setBundle(preview);
      setMeta(detail);
      setHistory(Array.isArray(hist?.items) ? hist.items : []);
    } catch (e) {
      imsError(e);
      setBundle(null);
      setMeta(null);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  }, [policyId]);

  useEffect(() => {
    if (canAccessObsIndicateurs(user)) load();
  }, [load, user]);

  const permissions = meta?.permissions || bundle?.permissions || {};
  const workflowStatus = meta?.workflow_status || bundle?.workflow_status || "draft";
  const rejectionReason = meta?.rejection_reason || bundle?.rejection_reason || "";

  const canWrite = Boolean(permissions.can_write && canWriteObsIndicateur(user));
  const canDecide =
    Boolean(permissions.can_decide && canDecideObsIndicateur(user)) &&
    workflowStatus === "in_review";
  const canPublish =
    Boolean(permissions.can_publish && canPublishObsIndicateur(user)) &&
    (workflowStatus === "validated" ||
      workflowStatus === "published" ||
      workflowStatus === "draft");
  const canSubmit = canWrite && workflowStatus === "draft";

  const decide = async (status) => {
    if (status === "rejected" && !rejectDraft.trim()) {
      imsError("Indiquez le motif de rejet.");
      return;
    }
    setSaving(true);
    try {
      await obsAdminFetch(`/policies/${policyId}/decision`, {
        method: "POST",
        body: JSON.stringify({
          status,
          rejection_reason: status === "rejected" ? rejectDraft.trim() : undefined,
        }),
      });
      imsSuccess(status === "validated" ? "Indicateur accepté." : "Indicateur rejeté.");
      setShowRejectForm(false);
      setRejectDraft("");
      await load();
      navigate("/ims/observatoire/politiques");
    } catch (e) {
      imsError(e);
    } finally {
      setSaving(false);
    }
  };

  const doPublish = async (publish) => {
    setSaving(true);
    try {
      await obsAdminFetch(`/policies/${policyId}/publish`, {
        method: "POST",
        body: JSON.stringify({ publish }),
      });
      imsSuccess(
        publish
          ? "Indicateur publié sur le portail public."
          : "Indicateur retiré du portail public.",
      );
      await load();
    } catch (e) {
      imsError(e);
    } finally {
      setSaving(false);
    }
  };

  const submitForReview = async () => {
    setSaving(true);
    try {
      await obsAdminFetch(`/policies/${policyId}/submit`, { method: "POST", body: "{}" });
      imsSuccess("Indicateur soumis — le validateur de votre département a été notifié.");
      navigate("/ims/observatoire/politiques");
    } catch (e) {
      imsError(e);
    } finally {
      setSaving(false);
    }
  };

  if (!canAccessObsIndicateurs(user)) return <p>Accès réservé.</p>;
  if (loading) {
    return (
      <div className="obs-policy-detail">
        <p className="obs-policy-detail__muted">Chargement de l&apos;aperçu…</p>
      </div>
    );
  }
  if (!bundle || !meta) {
    return (
      <div className="obs-policy-detail">
        <p className="obs-policy-detail__muted">Indicateur introuvable.</p>
        <Link to="/ims/observatoire/politiques">Retour à la liste</Link>
      </div>
    );
  }

  return (
    <div className="obs-policy-detail">
      <style>{IMS_CADRAGE_DETAIL_STYLES}</style>

      <nav className="obs-policy-detail__crumb" aria-label="Fil d'Ariane">
        <Link to="/ims/observatoire/politiques">
          <ArrowLeft size={14} aria-hidden />
          Indicateurs politique
        </Link>
        <span aria-hidden>›</span>
        <span>Détail</span>
      </nav>

      {workflowStatus === "rejected" && rejectionReason ? (
        <div className="obs-policy-detail__reject-banner" role="status">
          <p className="obs-policy-detail__reject-title">Votre indicateur a été rejeté</p>
          <p className="obs-policy-detail__reject-reason">
            <span className="obs-policy-detail__reject-reason-label">Motif du rejet :</span>
            {rejectionReason}
          </p>
          {canWrite ? (
            <p className="obs-policy-detail__reject-hint">
              Cliquez sur <strong>Modifier</strong> pour corriger le contenu, puis enregistrez pour
              renvoyer l&apos;indicateur au validateur.
            </p>
          ) : null}
        </div>
      ) : null}

      <header className="obs-policy-detail__toolbar">
        <div>
          <p className="obs-policy-detail__status">
            {STATUS_LABELS[workflowStatus] || workflowStatus}
          </p>
          <h1 className="obs-policy-detail__title">{meta.title || bundle.policy?.title}</h1>
        </div>

        <div className="obs-policy-detail__actions">
          {canWrite ? (
            <button
              type="button"
              className="ind-btn ind-btn-primary"
              onClick={() => navigate(`/ims/observatoire/politiques/${policyId}/edit`)}
            >
              <Pencil size={16} aria-hidden /> Modifier
            </button>
          ) : null}

          {canSubmit ? (
            <button
              type="button"
              className="ind-btn ind-btn-ok"
              disabled={saving}
              onClick={submitForReview}
            >
              <CheckCircle2 size={16} aria-hidden /> Soumettre pour validation
            </button>
          ) : null}

          {canDecide ? (
            <>
              <button
                type="button"
                className="ind-btn ind-btn-primary"
                disabled={saving || showRejectForm}
                onClick={() => decide("validated")}
              >
                <CheckCircle2 size={16} aria-hidden /> Accepter
              </button>
              <button
                type="button"
                className="ind-btn ind-btn-no"
                disabled={saving}
                onClick={() => setShowRejectForm((v) => !v)}
              >
                <XCircle size={16} aria-hidden /> Rejeter
              </button>
            </>
          ) : null}

          {canPublish ? (
            <label className="obs-policy-detail__publish">
              <input
                type="checkbox"
                checked={workflowStatus === "published"}
                disabled={saving}
                onChange={(e) => doPublish(e.target.checked)}
              />
              <span>Publier sur la plateforme publique</span>
            </label>
          ) : null}

          {canDecide && showRejectForm ? (
            <div className="obs-policy-detail__reject-box">
              <label htmlFor="obs-reject-reason">Motif du rejet</label>
              <textarea
                id="obs-reject-reason"
                rows={3}
                value={rejectDraft}
                onChange={(e) => setRejectDraft(e.target.value)}
                placeholder="Expliquez les corrections attendues…"
              />
              <button
                type="button"
                className="ind-btn ind-btn-no"
                disabled={saving || !rejectDraft.trim()}
                onClick={() => decide("rejected")}
              >
                Continuer — confirmer le rejet
              </button>
            </div>
          ) : null}
        </div>
      </header>

      <div className="obs-policy-detail__preview">
        <IndicatorDomainAnalysePanel
          indicator={bundle.indicator}
          visibility={bundle.visibility}
          regionalWorkspace={bundle.regionalWorkspace}
          documents={bundle.documents}
          policy={bundle.policy}
          domain={bundle.domain}
          lockRegionalFromProps
          emptyMessage="Aucune section renseignée pour le moment. L'aperçu reflète ce qui sera visible sur le portail public."
        />
      </div>

      <section className="obs-policy-detail__history" aria-labelledby="obs-history-title">
        <div className="obs-policy-detail__history-head">
          <History size={18} aria-hidden />
          <h2 id="obs-history-title">Historique des actions</h2>
        </div>
        {history.length === 0 ? (
          <p className="obs-policy-detail__muted">Aucune action enregistrée pour le moment.</p>
        ) : (
          <ol className="obs-policy-detail__history-list">
            {history.map((entry) => (
              <li key={entry.id} className="obs-policy-detail__history-item">
                <div className="obs-policy-detail__history-meta">
                  <span className="obs-policy-detail__history-action">
                    {entry.action_label || entry.action}
                  </span>
                  <time dateTime={entry.at || undefined}>{formatTs(entry.at)}</time>
                </div>
                <p className="obs-policy-detail__history-who">
                  {entry.actor_full_name || entry.actor_username || "Utilisateur inconnu"}
                </p>
                {entry.details ? (
                  <p className="obs-policy-detail__history-details">{entry.details}</p>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
