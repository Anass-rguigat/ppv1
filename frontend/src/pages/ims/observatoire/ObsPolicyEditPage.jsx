import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ChevronLeft,
  Save,
  Trash2,
} from "lucide-react";
import { useAuth } from "../../../ims/AuthContext";
import {
  canAccessObsIndicateurs,
  canWriteObsIndicateur,
  isRole,
  ROLES,
} from "../../../ims/access";
import { imsError, imsSuccess } from "../../../ims/notify";
import { listPolitiquesPubliques } from "../../../ims/phase1Api";
import { obsAdminFetch, obsPublicFetch } from "../../../ims/obsApi";
import { IMS_CADRAGE_DETAIL_STYLES } from "../administration/_shared/imsCadrageDetailStyles";
import ObsIndicateurIdentification, { politiqueLabel } from "./ObsIndicateurIdentification";
import ObsPolicyRegionalSection from "./ObsPolicyRegionalSection";
import ObsPolicyDocumentsEditor from "./ObsPolicyDocumentsEditor";
import ObsKpiRepeater from "./ObsKpiRepeater";
import ObsIndicatorEditor from "./ObsIndicatorEditor";
import ObsIconPicker from "./ObsIconPicker";
import ObsPolicyPanelIntro from "./ObsPolicyPanelIntro";
import { OBS_POLICY_STEPS } from "./obsPolicyFormSteps";
import { useObsDeleteModal } from "./useObsDeleteModal";
import { policyUsageLabel, policyUsageTotal } from "./obsDeleteUi";
import { emptyKpi, emptyStrategy } from "../../../ims/observatoire/chartCatalog";
import { htmlToPlainText } from "../../../ims/observatoire/plainText";
import {
  filterRegionalIndicatorsForSave,
  filterRegionalKpisForSave,
  portalSelectableMapKeys,
  regionalKpiHasContent,
  regionalIndicatorHasContent,
} from "../../../ims/observatoire/regionalPublish";
import "./obsPolicyEditPage.css";

const STEPS = OBS_POLICY_STEPS;

const EMPTY_KPI = (slot) => ({
  slot,
  label: "",
  value_display: "",
  subtitle: "",
  gap_label: "",
  trend: "up",
  icon_key: "",
  sort_order: slot,
});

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

function kpiHasContent(k) {
  return regionalKpiHasContent(k);
}

function stepProgress(stepId, ctx) {
  const {
    title,
    politiqueId,
    profile,
    nationalKpis,
    contextHtml,
    objectivesHtml,
    strategies,
    nationalIndicators,
    regional,
    documents,
  } = ctx;
  switch (stepId) {
    case 0:
      return politiqueId ? "done" : "empty";
    case 1:
      if (profile?.label?.trim() || nationalKpis?.some(kpiHasContent)) return "done";
      return "empty";
    case 2:
      if (contextHtml?.trim() || objectivesHtml?.trim() || strategies?.some((s) => s.label?.trim()))
        return "done";
      return "empty";
    case 3:
      return nationalIndicators?.some((ind) =>
        (ind.points || []).some((p) => p.label && p.value_numeric !== ""),
      )
        ? "done"
        : "empty";
    case 4: {
      const rk = regional?.regional_kpis || {};
      const ri = regional?.indicators || {};
      const has = Object.keys(rk).some((id) => (rk[id] || []).some(kpiHasContent));
      const hasInd = Object.keys(ri).some((id) =>
        (ri[id] || []).some(regionalIndicatorHasContent),
      );
      return has || hasInd ? "done" : regional?.enabled_region_ids?.length ? "partial" : "empty";
    }
    case 5:
      return documents?.some(
        (d) =>
          d.title?.trim() &&
          (d.source_type === "pdf" ? d.file_path?.trim() : d.url?.trim()),
      )
        ? "done"
        : documents?.length
          ? "partial"
          : "empty";
    default:
      return "empty";
  }
}

export default function ObsPolicyEditPage() {
  const { policyId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [slug, setSlug] = useState("");
  const [domainSlug, setDomainSlug] = useState("environnement");
  const [domainIds, setDomainIds] = useState([]);
  const [ministryIds, setMinistryIds] = useState([]);
  const [domains, setDomains] = useState([]);
  const [ministries, setMinistries] = useState([]);
  const [title, setTitle] = useState("");
  const [strategicHorizon, setStrategicHorizon] = useState("");
  const [profile, setProfile] = useState({});
  const [contextHtml, setContextHtml] = useState("");
  const [objectivesHtml, setObjectivesHtml] = useState("");
  const [strategies, setStrategies] = useState([]);
  const [nationalKpis, setNationalKpis] = useState([emptyKpi()]);
  const [nationalIndicators, setNationalIndicators] = useState([]);
  const [regional, setRegional] = useState({
    reference_year_id: null,
    enabled_region_ids: [],
    snapshots: {},
  });
  const [documents, setDocuments] = useState([]);
  const [catalogRegions, setCatalogRegions] = useState([]);
  const [refYears, setRefYears] = useState([]);
  const [saving, setSaving] = useState(false);
  const [usage, setUsage] = useState(null);
  const [workflowStatus, setWorkflowStatus] = useState("draft");
  const [rejectionReason, setRejectionReason] = useState("");
  const [politiqueId, setPolitiqueId] = useState("");
  const [politiques, setPolitiques] = useState([]);
  const [permissions, setPermissions] = useState({
    can_write: false,
    can_decide: false,
    can_publish: false,
    can_delete: false,
  });
  const [ministryMine, setMinistryMine] = useState(null);
  const { runDelete, DeleteModal } = useObsDeleteModal();
  const isAdmin = isRole(user, ROLES.ADMIN);

  const load = useCallback(async () => {
    const [p, regions, years, domainsList, ministriesList, pols, availablePols, mine] =
      await Promise.all([
        obsAdminFetch(`/policies/${policyId}`),
        obsPublicFetch("/regions"),
        obsAdminFetch("/reference-years"),
        obsAdminFetch("/domains"),
        obsAdminFetch("/ministries"),
        listPolitiquesPubliques(false).catch(() => []),
        obsAdminFetch(`/policies/available-politiques?exclude_policy_id=${policyId}`).catch(
          () => ({ items: [] }),
        ),
        obsAdminFetch("/ministries/mine").catch(() => ({ ministry: null })),
      ]);
    setMinistryMine(mine?.ministry || null);
    const available = Array.isArray(availablePols)
      ? availablePols
      : availablePols?.items || [];
    const allPols = Array.isArray(pols) ? pols : pols?.items || [];
    const currentId = p.politique_publique_id ? String(p.politique_publique_id) : "";
    const merged = [...available];
    if (currentId && !merged.some((x) => String(x.id) === currentId)) {
      const current = allPols.find((x) => String(x.id) === currentId);
      if (current) merged.unshift(current);
    }
    setPolitiques(merged);
    setCatalogRegions(regions);
    setRefYears(years);
    setDomains(domainsList);
    setMinistries(ministriesList);
    setSlug(p.slug);
    setUsage(p.usage || null);
    setWorkflowStatus(p.workflow_status || "draft");
    setRejectionReason(p.rejection_reason || "");
    setPolitiqueId(p.politique_publique_id ? String(p.politique_publique_id) : "");
    setPermissions(
      p.permissions || {
        can_write: false,
        can_decide: false,
        can_publish: false,
        can_delete: false,
      },
    );
    if (!(p.permissions?.can_write)) {
      navigate(`/ims/observatoire/politiques/${policyId}`, { replace: true });
      return;
    }
    setDomainSlug(p.domain?.slug || "environnement");
    setDomainIds(
      p.domain_ids?.length
        ? p.domain_ids.map(Number)
        : p.domain_id
          ? [Number(p.domain_id)]
          : p.domains?.map((d) => d.id) || [],
    );
    const loadedMinistryIds =
      p.ministry_ids?.length
        ? p.ministry_ids.map(Number)
        : p.ministry_id
          ? [Number(p.ministry_id)]
          : p.ministries?.map((m) => m.id) || [];
    if ((!loadedMinistryIds || !loadedMinistryIds.length) && mine?.ministry?.id) {
      setMinistryIds([mine.ministry.id]);
    } else {
      setMinistryIds(loadedMinistryIds);
    }
    setTitle(p.title);
    setStrategicHorizon(p.strategic_horizon || "");
    setProfile(p.indicator_profile || {});
    setContextHtml(htmlToPlainText(p.rich_texts?.context || ""));
    setObjectivesHtml(htmlToPlainText(p.rich_texts?.objectives || ""));
    setStrategies(
      p.strategies?.length
        ? p.strategies
        : p.analysis_tiles?.length
          ? p.analysis_tiles
          : [emptyStrategy(), emptyStrategy(), emptyStrategy()],
    );
    setNationalKpis(
      p.national_kpis?.length ? p.national_kpis : p.kpis?.length ? p.kpis : [emptyKpi()],
    );
    setNationalIndicators(
      p.national_indicators?.length
        ? p.national_indicators
        : [
            p.charts?.temporal && {
              ...defaultChart("temporal"),
              ...p.charts.temporal,
              description: p.charts.temporal.subtitle,
            },
            p.charts?.regional && {
              ...defaultChart("regional"),
              ...p.charts.regional,
              description: p.charts.regional.subtitle,
            },
          ].filter(Boolean),
    );
    if (p.regional) {
      const defaultYearId =
        p.regional.reference_year_id ||
        p.indicator_profile?.default_reference_year_id ||
        years.find((y) => y.year === 2024)?.id ||
        years[0]?.id ||
        null;
      setRegional({
        reference_year_id: defaultYearId,
        reference_year: p.regional.reference_year,
        enabled_region_ids: p.regional.enabled_region_ids || [],
        regional_kpis: p.regional.regional_kpis || {},
        indicators: p.regional.indicators || {},
        snapshots: p.regional.snapshots || {},
        portal_selectable_map_keys: p.regional.portal_selectable_map_keys || [],
        policy_uses_flexible_regional: Boolean(p.regional.policy_uses_flexible_regional),
      });
    }
    setDocuments(p.documents || []);
  }, [policyId, navigate]);

  useEffect(() => {
    if (canAccessObsIndicateurs(user)) load().catch(imsError);
  }, [load, user]);

  useEffect(() => {
    if (!politiqueId || !politiques.length) return;
    const pol = politiques.find((p) => String(p.id) === String(politiqueId));
    if (pol) setTitle(politiqueLabel(pol));
  }, [politiqueId, politiques]);

  const reloadRegionalForYear = useCallback(
    async (yearId) => {
      if (!yearId || !policyId) return;
      try {
        const p = await obsAdminFetch(`/policies/${policyId}?regional_year_id=${yearId}`);
        if (!p?.regional) return;
        setRegional((prev) => ({
          ...prev,
          reference_year_id: yearId,
          reference_year: p.regional.reference_year,
          regional_kpis: p.regional.regional_kpis || {},
          indicators: p.regional.indicators || {},
          portal_selectable_map_keys: p.regional.portal_selectable_map_keys || [],
        }));
      } catch (e) {
        imsError(e);
      }
    },
    [policyId],
  );

  const progressCtx = useMemo(
    () => ({
      title,
      ministryIds,
      politiqueId,
      profile,
      nationalKpis,
      contextHtml,
      objectivesHtml,
      strategies,
      nationalIndicators,
      regional,
      documents,
    }),
    [
      title,
      ministryIds,
      politiqueId,
      profile,
      nationalKpis,
      contextHtml,
      objectivesHtml,
      strategies,
      nationalIndicators,
      regional,
      documents,
    ],
  );

  const completedSteps = useMemo(
    () => STEPS.filter((s) => stepProgress(s.id, progressCtx) === "done").length,
    [progressCtx],
  );

  const progressPct = Math.round((completedSteps / STEPS.length) * 100);

  const publicPreviewUrl = useMemo(() => {
    if (!slug) return "#";
    const firstDomain = domains.find((x) => domainIds.includes(x.id));
    if (firstDomain?.slug) return `/politiques/domaines/${firstDomain.slug}/${slug}`;
    const firstMinistry = ministries.find((x) => ministryIds.includes(x.id));
    if (firstMinistry?.slug) return `/politiques/ministeres/${firstMinistry.slug}/${slug}`;
    return `/politiques/domaines/${domainSlug}/${slug}`;
  }, [slug, domainIds, ministryIds, domains, ministries, domainSlug]);

  const save = async () => {
    if (!politiqueId) {
      imsError("Sélectionnez une politique publique.");
      return;
    }
    const selectedPol = politiques.find((p) => String(p.id) === String(politiqueId));
    if (
      selectedPol &&
      !selectedPol.domain_id &&
      !selectedPol.domain_label &&
      !selectedPol.policyMeta?.domainePolitique &&
      !selectedPol.policyMeta?.domainId
    ) {
      imsError(
        "Cette politique n'a pas de domaine. Complétez la politique publique avant d'enregistrer.",
      );
      return;
    }
    const wasRejected = workflowStatus === "rejected";
    setSaving(true);
    try {
      const refYearId =
        regional.reference_year_id ||
        refYears.find((y) => y.year === 2024)?.id ||
        refYears[0]?.id ||
        null;
      const regionalKpisSave = filterRegionalKpisForSave(regional.regional_kpis || {});
      const regionalIndicatorsSave = filterRegionalIndicatorsForSave(regional.indicators || {});
      const byMapKey = {};
      catalogRegions.forEach((r) => {
        if (r.mapKey) byMapKey[r.mapKey] = r;
      });
      const enabledKeys = catalogRegions
        .filter((r) => (regional.enabled_region_ids || []).includes(r.id))
        .map((r) => r.mapKey)
        .filter(Boolean);
      const publishedCount = portalSelectableMapKeys(
        enabledKeys,
        byMapKey,
        regionalKpisSave,
        regionalIndicatorsSave,
      ).length;

      const updated = await obsAdminFetch(`/policies/${policyId}/content`, {
        method: "PUT",
        body: JSON.stringify({
          strategic_horizon: strategicHorizon,
          ministry_ids: ministryIds,
          politique_publique_id: politiqueId ? Number(politiqueId) : null,
          indicator_profile: {
            ...profile,
            default_reference_year_id: refYearId ?? profile.default_reference_year_id,
          },
          national_kpis: nationalKpis.filter(kpiHasContent),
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
            regional_kpis: regionalKpisSave,
            indicators: regionalIndicatorsSave,
          },
          documents: documents.filter((d) => {
            if (!d.title?.trim()) return false;
            if (d.source_type === "pdf") return Boolean(d.file_path?.trim());
            return Boolean(d.url?.trim());
          }),
        }),
      });
      if (updated) {
        if (updated.domain_ids) setDomainIds(updated.domain_ids.map(Number));
        if (updated.ministry_ids) setMinistryIds(updated.ministry_ids.map(Number));
        if (updated.domain?.slug) setDomainSlug(updated.domain.slug);
        if (updated.workflow_status) setWorkflowStatus(updated.workflow_status);
        if ("rejection_reason" in (updated || {})) setRejectionReason(updated.rejection_reason || "");
        if ("politique_publique_id" in (updated || {})) {
          setPolitiqueId(updated.politique_publique_id ? String(updated.politique_publique_id) : "");
        }
        if (updated.title) setTitle(updated.title);
      }
      if (updated?.regional) {
        setRegional({
          reference_year_id: updated.regional.reference_year_id,
          reference_year: updated.regional.reference_year,
          enabled_region_ids: updated.regional.enabled_region_ids || [],
          regional_kpis: updated.regional.regional_kpis || {},
          indicators: updated.regional.indicators || {},
          snapshots: updated.regional.snapshots || {},
          portal_selectable_map_keys: updated.regional.portal_selectable_map_keys || [],
          policy_uses_flexible_regional: Boolean(updated.regional.policy_uses_flexible_regional),
        });
      }
      imsSuccess(
        wasRejected
          ? "Modifications enregistrées — renvoyé au validateur."
          : `Indicateur enregistré — ${publishedCount} région(s) publiable(s) sur la carte.`,
      );
      if (wasRejected) {
        navigate("/ims/observatoire/politiques");
        return;
      }
    } catch (e) {
      imsError(e);
    } finally {
      setSaving(false);
    }
  };

  const goStep = (next) => {
    setStep(Math.max(0, Math.min(STEPS.length - 1, next)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async () => {
    setSaving(true);
    try {
      await runDelete({
        usage,
        usageTotal: policyUsageTotal(usage),
        blockedMessage: policyUsageLabel,
        blockedTitle: "Impossible de supprimer cet indicateur",
        confirmTitle: "Supprimer l'indicateur",
        confirmLabelText: `l'indicateur « ${title || slug} »`,
        deleteRequest: () => obsAdminFetch(`/policies/${policyId}`, { method: "DELETE" }),
        onSuccess: () => {
          imsSuccess("Indicateur supprimé.");
          navigate("/ims/observatoire/politiques");
        },
      });
    } catch (e) {
      imsError(e);
    } finally {
      setSaving(false);
    }
  };

  const canWrite = permissions.can_write && canWriteObsIndicateur(user);
  const readOnly = !canWrite;

  if (!canAccessObsIndicateurs(user)) return <p>Accès réservé.</p>;

  const currentStep = STEPS[step];

  return (
    <div className="ind-detail obs-policy-edit">
      <style>{IMS_CADRAGE_DETAIL_STYLES}</style>

      <nav className="obs-policy-edit__crumb" aria-label="Fil d'Ariane">
        <Link to="/ims/observatoire/politiques">
          <ArrowLeft size={14} aria-hidden />
          Indicateurs politique
        </Link>
        <span aria-hidden>›</span>
        <Link to={`/ims/observatoire/politiques/${policyId}`}>Détail</Link>
        <span aria-hidden>›</span>
        <span>Modification</span>
      </nav>

      {workflowStatus === "rejected" && rejectionReason ? (
        <div className="obs-policy-edit__reject-banner" role="status">
          <p className="obs-policy-edit__reject-title">Votre indicateur a été rejeté</p>
          <p className="obs-policy-edit__reject-reason">
            <span className="obs-policy-edit__reject-reason-label">Motif du rejet :</span>
            {rejectionReason}
          </p>
          <p className="obs-policy-edit__reject-hint">
            Corrigez le formulaire ci-dessous, puis cliquez sur <strong>Enregistrer</strong> pour
            renvoyer l&apos;indicateur au validateur.
          </p>
        </div>
      ) : null}

      <header className="obs-policy-edit__hero">
        <div className="obs-policy-edit__hero-main">
          <div className="obs-policy-edit__slug">{slug || `id #${policyId}`}</div>
          <h1 className="obs-policy-edit__title-input" style={{ border: "none", padding: 0, margin: 0 }}>
            {title?.trim() || "Indicateur politique publique"}
          </h1>
          <p className="obs-policy-edit__lead">
            Composez la page publique section par section. Seuls les blocs renseignés apparaissent sur
            le portail — laissez vide ce que vous ne souhaitez pas publier.
          </p>
        </div>
        <div className="obs-policy-edit__hero-actions">
          <Link to={`/ims/observatoire/politiques/${policyId}`} className="ind-btn ind-btn-ghost">
            Voir l&apos;aperçu
          </Link>
        </div>
      </header>

      <div className="obs-policy-edit__progress" aria-label="Progression de la fiche">
        <div className="obs-policy-edit__progress-bar">
          <div
            className="obs-policy-edit__progress-fill"
            style={{ width: `${Math.max(8, progressPct)}%` }}
          />
        </div>
        <div className="obs-policy-edit__progress-label">
          {completedSteps} / {STEPS.length} sections complétées · {progressPct}%
        </div>
      </div>

      <div className="obs-policy-edit__layout">
        <nav className="obs-policy-edit__nav" aria-label="Sections de la fiche">
          <p className="obs-policy-edit__nav-title">Sections</p>
          {STEPS.map((s) => {
            const status = stepProgress(s.id, progressCtx);
            const Icon = s.Icon;
            return (
              <button
                key={s.id}
                type="button"
                className={`obs-policy-edit__step-btn${step === s.id ? " obs-policy-edit__step-btn--active" : ""}`}
                onClick={() => goStep(s.id)}
                aria-current={step === s.id ? "step" : undefined}
              >
                <span className="obs-policy-edit__step-icon" aria-hidden>
                  <Icon size={18} strokeWidth={2} />
                </span>
                <span className="obs-policy-edit__step-text">
                  <span className="obs-policy-edit__step-label">{s.label}</span>
                  <span className="obs-policy-edit__step-desc">{s.desc}</span>
                </span>
                <span
                  className={`obs-policy-edit__step-dot${status === "done" ? " obs-policy-edit__step-dot--done" : status === "partial" ? " obs-policy-edit__step-dot--partial" : ""}`}
                  title={
                    status === "done"
                      ? "Section complète"
                      : status === "partial"
                        ? "En cours"
                        : "À compléter"
                  }
                  aria-hidden
                />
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
                slug={slug}
                politiques={politiques}
                politiqueId={politiqueId}
                onPolitiqueIdChange={setPolitiqueId}
                selectedPolitique={
                  politiques.find((p) => String(p.id) === String(politiqueId)) || null
                }
                ministry={
                  ministryMine ||
                  ministries.find((m) => ministryIds.includes(m.id)) ||
                  null
                }
                ministryLocked={!isAdmin}
                ministries={ministries}
                ministryIds={ministryIds}
                onMinistryIdsChange={setMinistryIds}
                isAdmin={isAdmin}
                readOnly={readOnly}
              />
            ) : null}

            {step === 1 ? (
              <>
                <ObsPolicyPanelIntro
                  title="Profil & KPIs nationaux"
                  lead="Bloc héro du portail : nom de l'indicateur, icône, description et cartes KPI nationales."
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
                  lead="Trois colonnes « Contexte », « Objectifs » et « Stratégies » sur la page publique."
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
                  <p className="ind-field-help" style={{ marginBottom: 16 }}>
                    Chaque carte comporte un libellé, un titre principal et un sous-titre.
                  </p>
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
                            placeholder="ex. Stratégie 1 — Offre"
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
                            placeholder="ex. Stockage et transferts"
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
                            placeholder="ex. Sécurisation de l'offre"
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
                  lead="Graphiques temporels ou comparatifs affichés sous les blocs de contexte."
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
                  lead="Carte interactive du Maroc : KPIs et graphiques par région administrative."
                />
                <section className="ind-card">
                  <ObsPolicyRegionalSection
                    regions={catalogRegions}
                    years={refYears}
                    value={regional}
                    onChange={setRegional}
                    onReferenceYearChange={reloadRegionalForYear}
                    embedded
                  />
                </section>
              </>
            ) : null}

            {step === 5 ? (
              <>
                <ObsPolicyPanelIntro
                  title="Documents politique publique"
                  lead="Lois, plans, rapports et guides — carousel sous l'indicateur régional."
                />
                <ObsPolicyDocumentsEditor
                  items={documents}
                  onChange={setDocuments}
                  policyId={policyId}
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
                aria-label="Étape précédente"
              >
                <ChevronLeft size={16} aria-hidden />
                <span className="obs-policy-edit__dock-btn-text">Précédent</span>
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
              className="ind-btn ind-btn-ghost obs-policy-edit__dock-danger"
              disabled={saving || readOnly || !permissions.can_delete}
              onClick={remove}
              aria-label="Supprimer l'indicateur"
              title={
                policyUsageTotal(usage) > 0
                  ? "Supprimez d'abord les données liées à cet indicateur"
                  : undefined
              }
            >
              <Trash2 size={16} aria-hidden />
              <span className="obs-policy-edit__dock-btn-text">Supprimer</span>
            </button>
            <button
              type="button"
              className="ind-btn ind-btn-ok obs-policy-edit__dock-primary"
              disabled={saving || readOnly}
              onClick={save}
            >
              <Save size={16} aria-hidden />
              {saving ? (
                "Enregistrement…"
              ) : (
                <>
                  <span className="obs-policy-edit__label-full">Enregistrer les modifications</span>
                  <span className="obs-policy-edit__label-short">Enregistrer</span>
                </>
              )}
            </button>
          </div>
        </div>
      </footer>
      {DeleteModal}
    </div>
  );
}
