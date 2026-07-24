import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, Lock, Save } from "lucide-react";
import { useAuth } from "../../../ims/AuthContext";
import { canWriteObsIndicateur, isRole, ROLES } from "../../../ims/access";
import { imsError, imsSuccess } from "../../../ims/notify";
import { obsAdminFetch, obsPublicFetch } from "../../../ims/obsApi";
import { emptyKpi, emptyStrategy } from "../../../ims/observatoire/chartCatalog";
import {
  filterRegionalIndicatorsForSave,
  filterRegionalKpisForSave,
  regionalKpiHasContent,
} from "../../../ims/observatoire/regionalPublish";
import { IMS_CADRAGE_DETAIL_STYLES } from "../administration/_shared/imsCadrageDetailStyles";
import ObsIndicateurIdentification from "./ObsIndicateurIdentification";
import ObsPolicyRegionalSection from "./ObsPolicyRegionalSection";
import ObsPolicyDocumentsEditor from "./ObsPolicyDocumentsEditor";
import ObsKpiRepeater from "./ObsKpiRepeater";
import ObsIndicatorEditor from "./ObsIndicatorEditor";
import ObsIconPicker from "./ObsIconPicker";
import ObsPolicyPanelIntro from "./ObsPolicyPanelIntro";
import { OBS_POLICY_STEPS } from "./obsPolicyFormSteps";
import "./obsPolicyEditPage.css";

const STEPS = OBS_POLICY_STEPS;

function defaultChart(role) {
  const temporal = role === "temporal";
  return {
    chart_role: role,
    title: "",
    subtitle: "",
    badge_label: "",
    x_axis_label: temporal ? "Année" : "Région administrative",
    y_axis_label: temporal ? "m³/an par habitant" : "Valeur de l'indicateur",
    color_hex: temporal ? "#006C52" : "#008264",
    chart_type: temporal ? "line" : "bar",
    points: [{ label: "", value_numeric: 0, sort_order: 0 }],
  };
}

export default function ObsPolicyNewPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [maxReached, setMaxReached] = useState(0);
  const [ministries, setMinistries] = useState([]);
  const [ministry, setMinistry] = useState(null);
  const [ministryIds, setMinistryIds] = useState([]);
  const [politiques, setPolitiques] = useState([]);
  const [politiqueId, setPolitiqueId] = useState("");
  const [strategicHorizon, setStrategicHorizon] = useState("");
  const [publishNow, setPublishNow] = useState(true);
  const [profile, setProfile] = useState({});
  const [contextHtml, setContextHtml] = useState("");
  const [objectivesHtml, setObjectivesHtml] = useState("");
  const [strategies, setStrategies] = useState([emptyStrategy(), emptyStrategy(), emptyStrategy()]);
  const [nationalKpis, setNationalKpis] = useState([emptyKpi()]);
  const [nationalIndicators, setNationalIndicators] = useState([
    defaultChart("temporal"),
    defaultChart("regional"),
  ]);
  const [regional, setRegional] = useState({
    reference_year_id: null,
    enabled_region_ids: [],
    regional_kpis: {},
    indicators: {},
  });
  const [documents, setDocuments] = useState([]);
  const [catalogRegions, setCatalogRegions] = useState([]);
  const [refYears, setRefYears] = useState([]);
  const [saving, setSaving] = useState(false);
  const isAdmin = isRole(user, ROLES.ADMIN);

  const selectedPolitique = useMemo(
    () => politiques.find((p) => String(p.id) === String(politiqueId)) || null,
    [politiques, politiqueId],
  );

  useEffect(() => {
    if (!canWriteObsIndicateur(user)) return;
    Promise.all([
      obsAdminFetch("/ministries"),
      obsAdminFetch("/ministries/mine"),
      obsAdminFetch("/policies/available-politiques"),
      obsPublicFetch("/regions"),
      obsAdminFetch("/reference-years"),
    ])
      .then(([m, mine, pols, regions, years]) => {
        setMinistries(Array.isArray(m) ? m : []);
        const auto = mine?.ministry || null;
        setMinistry(auto);
        if (auto?.id) setMinistryIds([auto.id]);
        setPolitiques(Array.isArray(pols) ? pols : pols?.items || []);
        setCatalogRegions(Array.isArray(regions) ? regions : []);
        setRefYears(Array.isArray(years) ? years : []);
        const defaultYearId =
          years?.find((y) => y.year === 2024)?.id || years?.[0]?.id || null;
        if (defaultYearId) {
          setRegional((prev) => ({ ...prev, reference_year_id: defaultYearId }));
        }
      })
      .catch(imsError);
  }, [user]);

  const identificationDone = Boolean(politiqueId);
  const currentStep = STEPS[step];

  const goStep = (next) => {
    const target = Math.max(0, Math.min(STEPS.length - 1, next));
    if (target > 0 && !identificationDone) {
      imsError("Sélectionnez une politique publique avant de continuer.");
      return;
    }
    setStep(target);
    setMaxReached((m) => Math.max(m, target));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const next = () => {
    if (step === 0 && !identificationDone) {
      imsError("Sélectionnez une politique publique avant de continuer.");
      return;
    }
    goStep(step + 1);
  };

  const save = async () => {
    if (!politiqueId) {
      imsError("Sélectionnez une politique publique.");
      return;
    }
    if (
      selectedPolitique &&
      !selectedPolitique.domain_id &&
      !selectedPolitique.domain_label &&
      !selectedPolitique.policyMeta?.domainePolitique &&
      !selectedPolitique.policyMeta?.domainId
    ) {
      imsError(
        "Cette politique n'a pas de domaine. Complétez la politique publique avant d'enregistrer.",
      );
      return;
    }
    setSaving(true);
    try {
      const body = {
        ministry_ids: ministryIds.length
          ? ministryIds
          : ministry?.id
            ? [ministry.id]
            : [],
        politique_publique_id: Number(politiqueId),
        strategic_horizon: strategicHorizon,
      };
      if (isAdmin) body.publish_now = publishNow;
      const created = await obsAdminFetch("/policies", {
        method: "POST",
        body: JSON.stringify(body),
      });

      const refYearId =
        regional.reference_year_id ||
        refYears.find((y) => y.year === 2024)?.id ||
        refYears[0]?.id ||
        null;

      await obsAdminFetch(`/policies/${created.id}/content`, {
        method: "PUT",
        body: JSON.stringify({
          strategic_horizon: strategicHorizon,
          ministry_ids: ministryIds.length
            ? ministryIds
            : ministry?.id
              ? [ministry.id]
              : [],
          politique_publique_id: Number(politiqueId),
          indicator_profile: {
            ...profile,
            default_reference_year_id: refYearId ?? profile.default_reference_year_id,
          },
          national_kpis: nationalKpis.filter(regionalKpiHasContent),
          rich_texts: { context: contextHtml, objectives: objectivesHtml },
          strategies: strategies.filter(
            (t) => t.label?.trim() || t.value_display?.trim() || t.subtitle?.trim(),
          ),
          national_indicators: nationalIndicators.filter((ind) =>
            (ind.points || []).some((p) => p.label && p.value_numeric !== ""),
          ),
          regional: {
            reference_year_id: refYearId,
            enabled_region_ids: regional.enabled_region_ids || [],
            regional_kpis: filterRegionalKpisForSave(regional.regional_kpis || {}),
            indicators: filterRegionalIndicatorsForSave(regional.indicators || {}),
          },
          documents: documents.filter((d) => {
            if (!d.title?.trim()) return false;
            if (d.source_type === "pdf") return Boolean(d.file_path?.trim());
            return Boolean(d.url?.trim());
          }),
        }),
      });

      if (!isAdmin) {
        await obsAdminFetch(`/policies/${created.id}/submit`, {
          method: "POST",
          body: "{}",
        });
      }

      imsSuccess(
        isAdmin && publishNow
          ? "Indicateur créé et publié sur le portail."
          : isAdmin
            ? "Indicateur créé en brouillon."
            : "Indicateur enregistré — envoyé au validateur de votre département.",
      );
      navigate("/ims/observatoire/politiques");
    } catch (err) {
      imsError(err);
    } finally {
      setSaving(false);
    }
  };

  if (!canWriteObsIndicateur(user)) return <p>Accès réservé.</p>;

  return (
    <div className="ind-detail obs-policy-edit">
      <style>{IMS_CADRAGE_DETAIL_STYLES}</style>

      <nav className="obs-policy-edit__crumb" aria-label="Fil d'Ariane">
        <Link to="/ims/observatoire/politiques">
          <ArrowLeft size={14} aria-hidden />
          Indicateurs politique
        </Link>
        <span aria-hidden>›</span>
        <span>Nouvel indicateur</span>
      </nav>

      <div className="obs-policy-edit__progress" aria-label="Progression">
        <div className="obs-policy-edit__progress-bar">
          <div
            className="obs-policy-edit__progress-fill"
            style={{
              width: `${Math.max(8, Math.round(((maxReached + 1) / STEPS.length) * 100))}%`,
            }}
          />
        </div>
        <div className="obs-policy-edit__progress-label">
          Étape {step + 1} / {STEPS.length} · {currentStep?.label}
        </div>
      </div>

      <div className="obs-policy-edit__layout">
        <nav className="obs-policy-edit__nav" aria-label="Sections">
          <p className="obs-policy-edit__nav-title">Sections</p>
          {STEPS.map((s, i) => {
            const locked = i > maxReached && i !== step;
            const Icon = s.Icon;
            return (
              <button
                key={s.id}
                type="button"
                className={`obs-policy-edit__step-btn${step === i ? " obs-policy-edit__step-btn--active" : ""}`}
                disabled={locked}
                onClick={() => !locked && goStep(i)}
              >
                <span className="obs-policy-edit__step-icon" aria-hidden>
                  {locked ? <Lock size={16} /> : <Icon size={18} strokeWidth={2} />}
                </span>
                <span className="obs-policy-edit__step-text">
                  <span className="obs-policy-edit__step-label">{s.label}</span>
                  <span className="obs-policy-edit__step-desc">{s.desc}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <main className="obs-policy-edit__main">
          <div key={step} className="obs-policy-edit__panel">
            {step === 0 ? (
              <ObsIndicateurIdentification
                strategicHorizon={strategicHorizon}
                onStrategicHorizonChange={setStrategicHorizon}
                showHorizon
                politiques={politiques}
                politiqueId={politiqueId}
                onPolitiqueIdChange={setPolitiqueId}
                selectedPolitique={selectedPolitique}
                isAdmin={isAdmin}
                publishNow={publishNow}
                onPublishNowChange={setPublishNow}
              />
            ) : null}

            {step === 1 ? (
              <>
                <ObsPolicyPanelIntro
                  title="Profil & KPIs nationaux"
                  lead="En-tête et indicateurs nationaux affichés sur le portail."
                />
                <section className="ind-card" style={{ marginBottom: 16 }}>
                  <h2 className="obs-policy-edit__panel-title" style={{ marginBottom: 14 }}>
                    Profil indicateur
                  </h2>
                  <div className="ind-form-grid">
                    <div className="ind-field ind-field-full">
                      <label>Nom de l&apos;indicateur</label>
                      <input
                        value={profile.label || ""}
                        onChange={(e) => setProfile({ ...profile, label: e.target.value })}
                        placeholder="ex. Disponibilité en eau par habitant"
                      />
                    </div>
                    <div className="ind-field ind-field-full">
                      <ObsIconPicker
                        label="Icône de l'indicateur"
                        value={profile.icon_key || ""}
                        defaultIcon="water_drop"
                        onChange={(icon_key) => setProfile({ ...profile, icon_key })}
                      />
                    </div>
                    <div className="ind-field ind-field-full">
                      <label>Description courte</label>
                      <textarea
                        rows={3}
                        value={profile.description || ""}
                        onChange={(e) => setProfile({ ...profile, description: e.target.value })}
                        placeholder="Phrase d'introduction sous le titre"
                      />
                    </div>
                  </div>
                </section>
                <section className="ind-card">
                  <ObsKpiRepeater
                    title="KPIs nationaux"
                    items={nationalKpis}
                    onChange={setNationalKpis}
                    referenceYears={refYears}
                    embedded
                  />
                </section>
              </>
            ) : null}

            {step === 2 ? (
              <>
                <ObsPolicyPanelIntro
                  title="Contexte, objectifs & stratégies"
                  lead="Textes et axes stratégiques de la page publique."
                />
                <section className="ind-card ind-form-grid">
                  <div className="ind-field ind-field-full">
                    <label>Contexte</label>
                    <textarea
                      rows={6}
                      value={contextHtml}
                      onChange={(e) => setContextHtml(e.target.value)}
                      placeholder="Situation, enjeux, cadre général…"
                    />
                  </div>
                  <div className="ind-field ind-field-full">
                    <label>Objectifs</label>
                    <textarea
                      rows={6}
                      value={objectivesHtml}
                      onChange={(e) => setObjectivesHtml(e.target.value)}
                      placeholder="Objectifs de la politique publique…"
                    />
                  </div>
                </section>
                <section className="ind-card">
                  <h2 className="ind-section-title">Stratégies</h2>
                  {strategies.map((t, i) => (
                    <div key={i} className="obs-policy-edit__strategy-card">
                      <div className="obs-policy-edit__strategy-head">
                        <span className="obs-policy-edit__strategy-index">Stratégie {i + 1}</span>
                      </div>
                      <div className="ind-form-grid">
                        <div className="ind-field ind-field-full">
                          <label>Libellé</label>
                          <input
                            value={t.label || ""}
                            onChange={(e) => {
                              const n = [...strategies];
                              n[i] = { ...t, label: e.target.value };
                              setStrategies(n);
                            }}
                          />
                        </div>
                        <div className="ind-field">
                          <label>Titre</label>
                          <input
                            value={t.value_display || ""}
                            onChange={(e) => {
                              const n = [...strategies];
                              n[i] = { ...t, value_display: e.target.value };
                              setStrategies(n);
                            }}
                          />
                        </div>
                        <div className="ind-field">
                          <label>Sous-titre</label>
                          <input
                            value={t.subtitle || ""}
                            onChange={(e) => {
                              const n = [...strategies];
                              n[i] = { ...t, subtitle: e.target.value };
                              setStrategies(n);
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="ind-btn ind-btn-ghost"
                    onClick={() =>
                      setStrategies([
                        ...strategies,
                        { ...emptyStrategy(), sort_order: strategies.length },
                      ])
                    }
                  >
                    + Ajouter une stratégie
                  </button>
                </section>
              </>
            ) : null}

            {step === 3 ? (
              <>
                <ObsPolicyPanelIntro
                  title="Indicateurs nationaux"
                  lead="Graphiques nationaux (courbes / barres)."
                />
                <section className="ind-card">
                  <ObsIndicatorEditor
                    indicators={nationalIndicators}
                    onChange={setNationalIndicators}
                    title="Graphiques nationaux"
                    embedded
                  />
                </section>
              </>
            ) : null}

            {step === 4 ? (
              <>
                <ObsPolicyPanelIntro
                  title="Données régionales"
                  lead="KPIs et graphiques régionaux."
                />
                <section className="ind-card">
                  <ObsPolicyRegionalSection
                    regions={catalogRegions}
                    years={refYears}
                    value={regional}
                    onChange={setRegional}
                    embedded
                  />
                </section>
              </>
            ) : null}

            {step === 5 ? (
              <>
                <ObsPolicyPanelIntro
                  title="Documents politique publique"
                  lead="Liens et PDF officiels. Les PDF pourront être ajoutés après enregistrement."
                />
                <ObsPolicyDocumentsEditor
                  items={documents}
                  onChange={setDocuments}
                  policyId={null}
                  embedded
                />
              </>
            ) : null}
          </div>
        </main>
      </div>

      <footer className="obs-policy-edit__dock">
        <div className="obs-policy-edit__dock-inner">
          <div className="obs-policy-edit__dock-left">
            {step > 0 ? (
              <button
                type="button"
                className="ind-btn ind-btn-ghost obs-policy-edit__dock-back"
                onClick={() => goStep(step - 1)}
              >
                <ChevronLeft size={16} aria-hidden />
                Précédent
              </button>
            ) : null}
            <span className="obs-policy-edit__dock-step">
              <span className="obs-policy-edit__dock-step-name">{currentStep?.label}</span>
              <span className="obs-policy-edit__dock-step-index">
                {step + 1} / {STEPS.length}
              </span>
            </span>
          </div>
          <div className="obs-policy-edit__dock-actions">
            <button
              type="button"
              className="ind-btn ind-btn-ok"
              disabled={saving || !identificationDone}
              onClick={save}
            >
              <Save size={16} aria-hidden />
              {saving ? "Enregistrement…" : "Enregistrer"}
            </button>
            {step < STEPS.length - 1 ? (
              <button
                type="button"
                className="ind-btn ind-btn-primary"
                disabled={saving || (step === 0 && !identificationDone)}
                onClick={next}
              >
                Suivant
                <ChevronRight size={16} aria-hidden />
              </button>
            ) : null}
          </div>
        </div>
      </footer>
    </div>
  );
}
