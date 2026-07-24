import {
  ArrowLeft,
  ExternalLink,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../../ims/AuthContext";
import { can } from "../../../ims/access";
import { imsError, imsSuccess } from "../../../ims/notify";
import { obsAdminFetch } from "../../../ims/obsApi";
import { IMS_CADRAGE_DETAIL_STYLES } from "../administration/_shared/imsCadrageDetailStyles";
import { useObsDeleteModal } from "./useObsDeleteModal";
import "./obsPolicyEditPage.css";

const CARTO_EDIT_CSS = `
.obs-carto-edit__domain-select {
  width: 100%;
  border: 1px solid var(--ope-border, #e2e8f0);
  border-radius: 10px;
  background: #fff;
  font-family: "Sora", "Inter", system-ui, sans-serif;
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--ope-accent, #00402f);
  padding: 10px 14px;
  margin: 0 0 10px;
  outline: none;
}
.obs-carto-edit__domain-select:focus {
  border-color: var(--ope-accent-mid, #006c52);
  box-shadow: 0 0 0 3px rgba(0, 108, 82, 0.12);
}
.obs-carto-edit__domain-select:disabled {
  background: #f8fafc;
  color: #94a3b8;
  cursor: not-allowed;
}
.obs-carto-edit__title-display {
  cursor: default;
  user-select: text;
}
.obs-interdep-hero-bindings {
  display: flex;
  flex-direction: column;
  gap: 0;
}
.obs-interdep-hero-hint {
  margin: 0 0 4px;
  font-size: 0.78rem;
  color: var(--ope-muted, #64748b);
  line-height: 1.45;
}
`;

const MATRIX_EDITOR_CSS = `
.carto-tree-panel {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
  background: #fafbfc;
}
.carto-tree-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  background: #fff;
  border-bottom: 1px solid #e2e8f0;
}
.carto-tree-toolbar-title {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.carto-tree-toolbar-title strong {
  font-size: 15px;
  color: #0f172a;
}
.carto-tree-toolbar-title span {
  font-size: 12px;
  color: #64748b;
}
.carto-tree-toolbar-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.carto-tree-list {
  padding: 12px;
  max-height: min(70vh, 720px);
  overflow-y: auto;
}
.interdep-entry-card {
  background: #fff;
  border: 1px solid #e8edf2;
  border-radius: 10px;
  margin-bottom: 10px;
  overflow: hidden;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.interdep-entry-card:hover {
  border-color: #cbd5e1;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
}
.interdep-entry-card:focus-within {
  border-color: #0f766e;
  box-shadow: 0 0 0 2px rgba(15, 118, 110, 0.12);
}
.interdep-entry-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 12px;
  background: linear-gradient(180deg, #f8fafc 0%, #fff 100%);
  border-bottom: 1px solid #f1f5f9;
}
.interdep-entry-level {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  height: 24px;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.02em;
  background: #ecfdf5;
  color: #065f46;
  border: 1px solid #a7f3d0;
}
.interdep-entry-body {
  padding: 12px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
@media (max-width: 720px) {
  .interdep-entry-body { grid-template-columns: 1fr; }
}
.interdep-field label {
  display: block;
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
  margin-bottom: 4px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.carto-tree-input,
.interdep-field select,
.interdep-field textarea {
  width: 100%;
  min-width: 0;
  padding: 8px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.4;
  background: #fff;
  color: #0f172a;
  font-family: inherit;
}
.interdep-field textarea {
  min-height: 72px;
  resize: vertical;
}
.carto-tree-input:focus,
.interdep-field select:focus,
.interdep-field textarea:focus {
  outline: none;
  border-color: #0f766e;
  box-shadow: 0 0 0 2px rgba(15, 118, 110, 0.15);
}
.interdep-field--full { grid-column: 1 / -1; }
.interdep-link-select { font-weight: 600; }
.carto-tree-icon-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #fff;
  color: #475569;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
}
.carto-tree-icon-btn:hover:not(:disabled) {
  background: #f8fafc;
  border-color: #cbd5e1;
}
.carto-tree-icon-btn--danger:hover:not(:disabled) {
  background: #fef2f2;
  border-color: #fecaca;
  color: #dc2626;
}
.carto-tree-icon-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.interdep-locked-overlay {
  padding: 32px 20px;
  text-align: center;
  color: #64748b;
  font-size: 13px;
  line-height: 1.55;
}
`;

const LINK_TYPES = [
  { value: "synergie", label: "Synergie" },
  { value: "complementarite", label: "Complémentarité" },
  { value: "neutralite", label: "Neutralité" },
  { value: "chevauchement", label: "Chevauchement" },
];

const EMPTY_ENTRY = () => ({
  label: "",
  department: "",
  linkType: "neutralite",
  description: "",
});

function countFilledEntries(entries) {
  return entries.filter((e) => e.label.trim() && e.department.trim()).length;
}

export default function ObsInterdependencePolicyEditPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { policyId: policyIdParam } = useParams();
  const isNew = !policyIdParam || policyIdParam === "new";
  const policyId = isNew ? null : Number(policyIdParam);

  const [policiesLoading, setPoliciesLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [domains, setDomains] = useState([]);
  const [domainId, setDomainId] = useState("");
  const [availablePolicies, setAvailablePolicies] = useState([]);
  const [selectedPolicyId, setSelectedPolicyId] = useState("");
  const [policyTitle, setPolicyTitle] = useState("");
  const [policySlug, setPolicySlug] = useState("");
  const [entries, setEntries] = useState([EMPTY_ENTRY()]);
  const { runDelete, DeleteModal } = useObsDeleteModal();

  const selectedDomain = useMemo(
    () => domains.find((d) => String(d.id) === String(domainId)) || null,
    [domains, domainId],
  );

  const selectedPolicy = useMemo(() => {
    if (!selectedPolicyId) return null;
    return availablePolicies.find((p) => String(p.id) === String(selectedPolicyId)) || null;
  }, [availablePolicies, selectedPolicyId]);

  const bindingComplete = isNew ? Boolean(domainId && selectedPolicyId) : true;
  const matrixLocked = isNew && !bindingComplete;
  const filledCount = useMemo(() => countFilledEntries(entries), [entries]);

  const selectedMeta = useMemo(() => {
    if (!isNew) return { title: policyTitle, slug: policySlug, domainLabel: selectedDomain?.label || "" };
    return {
      title: selectedPolicy?.title || "",
      slug: selectedPolicy?.slug || "",
      domainLabel: selectedDomain?.label || "",
    };
  }, [isNew, policyTitle, policySlug, selectedDomain, selectedPolicy]);

  const loadDomains = useCallback(async () => {
    const data = await obsAdminFetch("/domains");
    setDomains(Array.isArray(data) ? data : []);
  }, []);

  const loadPoliciesForDomain = useCallback(
    async (nextDomainId, { keepPolicyId } = {}) => {
      if (!nextDomainId) {
        setAvailablePolicies([]);
        return;
      }
      setPoliciesLoading(true);
      try {
        const data = await obsAdminFetch(`/interdependences/domains/${nextDomainId}/policies/available`);
        const list = Array.isArray(data) ? data : [];
        setAvailablePolicies(list);
        if (isNew) {
          const selectable = list.filter((p) => !p.already_used);
          if (keepPolicyId && selectable.some((p) => String(p.id) === String(keepPolicyId))) {
            setSelectedPolicyId(String(keepPolicyId));
          } else if (!keepPolicyId) {
            setSelectedPolicyId("");
          }
        }
      } catch (e) {
        imsError(e);
        setAvailablePolicies([]);
      } finally {
        setPoliciesLoading(false);
      }
    },
    [isNew],
  );

  const loadDetail = useCallback(async () => {
    if (!policyId) return;
    try {
      const detail = await obsAdminFetch(`/interdependences/policies/${policyId}`);
      setPolicyTitle(detail.title || "");
      setPolicySlug(detail.slug || "");
      setSelectedPolicyId(String(detail.obs_policy_id));
      const firstDomain = detail.domain_ids?.[0];
      if (firstDomain) {
        setDomainId(String(firstDomain));
        await loadPoliciesForDomain(String(firstDomain), { keepPolicyId: detail.obs_policy_id });
      }
      setEntries(
        (detail.entries || []).length
          ? detail.entries.map((e) => ({
              id: e.id,
              label: e.label || "",
              department: e.department || "",
              linkType: e.linkType || "neutralite",
              description: e.description || "",
            }))
          : [EMPTY_ENTRY()],
      );
    } catch (e) {
      imsError(e);
    }
  }, [policyId, loadPoliciesForDomain]);

  useEffect(() => {
    if (!can(user, "obs:manage")) return;
    loadDomains();
    if (!isNew) loadDetail();
  }, [user, isNew, loadDomains, loadDetail]);

  useEffect(() => {
    if (!isNew || !domainId) {
      if (isNew) {
        setAvailablePolicies([]);
        setSelectedPolicyId("");
      }
      return;
    }
    loadPoliciesForDomain(domainId);
  }, [domainId, isNew, loadPoliciesForDomain]);

  const policyOptions = useMemo(() => {
    if (!isNew) return availablePolicies;
    return availablePolicies.filter((p) => !p.already_used);
  }, [availablePolicies, isNew]);

  const updateEntry = (index, patch) => {
    setEntries((prev) => prev.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  };

  const addEntry = () => setEntries((prev) => [...prev, EMPTY_ENTRY()]);

  const removeEntry = (index) => {
    setEntries((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  const handleDomainChange = (value) => {
    setDomainId(value);
    setSelectedPolicyId("");
    setEntries([EMPTY_ENTRY()]);
  };

  const buildPayload = () => ({
    obs_policy_id: isNew ? Number(selectedPolicyId) : policyId,
    domain_id: domainId ? Number(domainId) : undefined,
    entries: entries.map((e, idx) => ({
      label: e.label.trim(),
      department: e.department.trim(),
      linkType: e.linkType,
      description: e.description?.trim() || null,
      sortOrder: idx,
    })),
  });

  const submit = async (e) => {
    e.preventDefault();
    if (isNew && !domainId) {
      imsError(new Error("Sélectionnez un domaine d'action."));
      return;
    }
    if (isNew && !selectedPolicyId) {
      imsError(new Error("Sélectionnez une politique publique de référence."));
      return;
    }
    if (!countFilledEntries(entries)) {
      imsError(new Error("Ajoutez au moins une ligne complète (politique sectorielle et département)."));
      return;
    }
    setSaving(true);
    try {
      const payload = buildPayload();
      if (isNew) {
        await obsAdminFetch("/interdependences/policies", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        imsSuccess("Matrice enregistrée pour la politique publique.");
      } else {
        await obsAdminFetch(`/interdependences/policies/${policyId}`, {
          method: "PATCH",
          body: JSON.stringify({ entries: payload.entries }),
        });
        imsSuccess("Matrice mise à jour.");
      }
      navigate("/ims/observatoire/interdependances/politiques");
    } catch (err) {
      imsError(err);
    } finally {
      setSaving(false);
    }
  };

  const removeMatrix = async () => {
    if (isNew || !policyId) return;
    setSaving(true);
    try {
      await runDelete({
        usageTotal: 0,
        confirmTitle: "Supprimer la matrice",
        confirmLabelText: `la matrice de « ${policyTitle} »`,
        deleteRequest: () => obsAdminFetch(`/interdependences/policies/${policyId}`, { method: "DELETE" }),
        onSuccess: () => {
          imsSuccess("Matrice supprimée pour cette politique.");
          navigate("/ims/observatoire/interdependances/politiques");
        },
      });
    } catch (err) {
      imsError(err);
    } finally {
      setSaving(false);
    }
  };

  if (!can(user, "obs:manage")) return <p>Accès réservé.</p>;

  const publicPreviewUrl = "/outils/interdependences";

  return (
    <>
      <style>{IMS_CADRAGE_DETAIL_STYLES}</style>
      <style>{CARTO_EDIT_CSS}</style>
      <style>{MATRIX_EDITOR_CSS}</style>
      <div className="ind-detail obs-policy-edit">
        <nav className="obs-policy-edit__crumb" aria-label="Fil d'Ariane">
          <Link to="/ims/observatoire/interdependances/politiques">
            <ArrowLeft size={14} aria-hidden />
            Matrice interdépendances
          </Link>
          <span aria-hidden>›</span>
          <span>{isNew ? "Nouvelle matrice" : "Modification"}</span>
          {selectedMeta.slug ? (
            <>
              <span aria-hidden>›</span>
              <span>{selectedMeta.slug}</span>
            </>
          ) : null}
        </nav>

        <header className="obs-policy-edit__hero">
          <div className="obs-policy-edit__hero-main">
            <div className="obs-policy-edit__eyebrow">Outil public · Interdépendances</div>
            <div className="obs-policy-edit__slug">
              {isNew ? "Brouillon" : policySlug || `PP-${policyId}`}
            </div>
            {isNew ? (
              <div className="obs-interdep-hero-bindings">
                <select
                  className="obs-carto-edit__domain-select"
                  value={domainId}
                  onChange={(e) => handleDomainChange(e.target.value)}
                  required
                  aria-label="Domaine d'action"
                >
                  <option value="">— Choisir un domaine d&apos;action —</option>
                  {domains.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label} ({d.slug})
                    </option>
                  ))}
                </select>
                {!domainId && (
                  <p className="obs-interdep-hero-hint">
                    Étape 1 — choisissez le domaine d&apos;action affiché en premier sur le portail public.
                  </p>
                )}
                <select
                  className="obs-carto-edit__domain-select"
                  value={selectedPolicyId}
                  disabled={!domainId || policiesLoading}
                  onChange={(e) => setSelectedPolicyId(e.target.value)}
                  required
                  aria-label="Politique publique de référence"
                >
                  <option value="">
                    {!domainId
                      ? "— Sélectionnez d'abord un domaine —"
                      : policiesLoading
                        ? "Chargement des politiques…"
                        : policyOptions.length
                          ? "— Choisir une politique publique —"
                          : "— Aucune politique disponible —"}
                  </option>
                  {policyOptions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
                {domainId && !policiesLoading && (
                  <p className="obs-interdep-hero-hint">
                    Étape 2 — politique de référence du domaine « {selectedDomain?.label || "…"} » (
                    {policyOptions.length} disponible{policyOptions.length > 1 ? "s" : ""}).
                  </p>
                )}
              </div>
            ) : (
              <div className="obs-policy-edit__title-input obs-carto-edit__title-display" role="heading" aria-level={1}>
                {policyTitle}
              </div>
            )}
            {!isNew && selectedDomain?.label && (
              <p className="obs-policy-edit__lead">Domaine d&apos;action : {selectedDomain.label}</p>
            )}
          </div>
          {!isNew && filledCount > 0 ? (
            <div className="obs-policy-edit__hero-actions">
              <a href={publicPreviewUrl} target="_blank" rel="noreferrer" className="ind-btn ind-btn-ghost">
                <ExternalLink size={15} /> Aperçu portail
              </a>
            </div>
          ) : null}
        </header>

        <form className="ind-card" onSubmit={submit}>
          <div className="carto-tree-panel">
            <div className="carto-tree-toolbar">
                <div className="carto-tree-toolbar-title">
                  <strong>Lignes de la matrice</strong>
                  <span>
                    {matrixLocked
                      ? "Complétez la sélection domaine / politique ci-dessus"
                      : `${filledCount} ligne(s) renseignée(s)`}
                  </span>
                </div>
                <div className="carto-tree-toolbar-actions">
                  <button
                    type="button"
                    className="carto-tree-icon-btn"
                    onClick={addEntry}
                    disabled={matrixLocked}
                  >
                    <Plus size={14} />
                    <span className="carto-tree-btn-label">Ajouter une ligne</span>
                  </button>
                </div>
              </div>
              <div className="carto-tree-list">
                {matrixLocked ? (
                  <div className="interdep-locked-overlay">
                    La politique publique reste désactivée tant qu&apos;aucun domaine n&apos;est choisi.
                    <br />
                    Sélectionnez domaine puis politique dans l&apos;en-tête pour éditer la matrice.
                  </div>
                ) : (
                  entries.map((entry, index) => (
                    <div key={entry.id || `row-${index}`} className="interdep-entry-card">
                      <div className="interdep-entry-head">
                        <span className="interdep-entry-level">Ligne {index + 1}</span>
                        <button
                          type="button"
                          className="carto-tree-icon-btn carto-tree-icon-btn--danger"
                          onClick={() => removeEntry(index)}
                          disabled={entries.length <= 1}
                          aria-label={`Supprimer la ligne ${index + 1}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <div className="interdep-entry-body">
                        <div className="interdep-field">
                          <label htmlFor={`interdep-label-${index}`}>Politique sectorielle</label>
                          <input
                            id={`interdep-label-${index}`}
                            className="carto-tree-input"
                            value={entry.label}
                            onChange={(e) => updateEntry(index, { label: e.target.value })}
                            placeholder="Intitulé de la politique croisée"
                          />
                        </div>
                        <div className="interdep-field">
                          <label htmlFor={`interdep-dept-${index}`}>Département ministériel</label>
                          <input
                            id={`interdep-dept-${index}`}
                            className="carto-tree-input"
                            value={entry.department}
                            onChange={(e) => updateEntry(index, { department: e.target.value })}
                            placeholder="Ex. Ministère de l'Économie et des Finances"
                          />
                        </div>
                        <div className="interdep-field">
                          <label htmlFor={`interdep-link-${index}`}>Nature du lien</label>
                          <select
                            id={`interdep-link-${index}`}
                            className="interdep-link-select"
                            value={entry.linkType}
                            onChange={(e) => updateEntry(index, { linkType: e.target.value })}
                          >
                            {LINK_TYPES.map((t) => (
                              <option key={t.value} value={t.value}>
                                {t.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="interdep-field interdep-field--full">
                          <label htmlFor={`interdep-desc-${index}`}>Description (portail public)</label>
                          <textarea
                            id={`interdep-desc-${index}`}
                            value={entry.description}
                            onChange={(e) => updateEntry(index, { description: e.target.value })}
                            placeholder="Commentaire affiché dans la matrice publique (optionnel)"
                          />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          <div
            style={{
              marginTop: 24,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 8,
              flexWrap: "wrap",
            }}
          >
            {!isNew ? (
              <button type="button" className="ind-btn ind-btn-no" disabled={saving} onClick={removeMatrix}>
                <Trash2 size={16} /> Supprimer la matrice
              </button>
            ) : (
              <span />
            )}
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className="ind-btn ind-btn-outline"
                onClick={() => navigate("/ims/observatoire/interdependances/politiques")}
              >
                Annuler
              </button>
              <button type="submit" className="ind-btn ind-btn-ok" disabled={saving || matrixLocked}>
                <Save size={16} /> {saving ? "Enregistrement…" : "Enregistrer"}
              </button>
            </div>
          </div>
        </form>
      </div>
      {DeleteModal}
    </>
  );
}
