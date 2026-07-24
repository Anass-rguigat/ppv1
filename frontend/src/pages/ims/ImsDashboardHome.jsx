import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Building2,
  Globe,
  ArrowRight,
  BarChart3,
  ClipboardList,
  Activity,
  LayoutGrid,
  FileText,
  Network,
  Newspaper,
  Sparkles,
  ChevronRight,
  Landmark,
  Calendar,
  Share2,
  UsersRound,
  AlertTriangle,
  FileBarChart2,
} from "lucide-react";
import { apiFetch } from "../../ims/api";
import { useAuth } from "../../ims/AuthContext";
import { can } from "../../ims/access";
import { getSocket } from "../../ims/socket";
import { imsError } from "../../ims/notify";
import { professionalActionSummary, roleLabelFr } from "../../ims/auditLogPresentation";
import { useChartJsReady } from "../../ims/chartJsLoader";
import DashboardDoughnutChart from "../../components/indicateurs/DashboardDoughnutChart";
import DashboardAreaChart from "../../components/indicateurs/DashboardAreaChart";
import "../../styles/ims-professional-dashboard.css";

const AUTO_REFRESH_MS = 30_000;

const CNCPP_DONUT_COLORS = {
  review: "#66CDB4",
  ok: "#006C52",
  reject: "#1A5FA8",
};

const CATEGORY_LABELS = {
  cncpp: "CNCPP",
  observatoire: "CMS",
  security: "Sécurité",
  user: "Utilisateurs",
  department: "Départements",
  notification: "Notifications",
};

const ACTIVITY_CATEGORY_ORDER = [
  "cncpp",
  "observatoire",
  "user",
  "department",
  "notification",
  "security",
];

const CMS_ICONS = {
  "obs-policies": FileText,
  "obs-domains": LayoutGrid,
  "obs-ministries": Landmark,
  "obs-years": Calendar,
  "obs-news": Newspaper,
  "obs-cartography": Network,
  "obs-interdependence": Share2,
  "obs-stakeholders": UsersRound,
  "obs-risks": AlertTriangle,
  "obs-portal-content": FileBarChart2,
};

function formatRelative(iso) {
  if (!iso) return "";
  try {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "À l'instant";
    if (mins < 60) return `Il y a ${mins} min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `Il y a ${hours} h`;
    return `Il y a ${Math.floor(hours / 24)} j`;
  } catch {
    return "";
  }
}

function formatDayShort(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric" });
  } catch {
    return iso;
  }
}

function initials(name) {
  const s = String(name || "?").trim();
  const parts = s.split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return s.slice(0, 2).toUpperCase();
}

function DashboardSkeleton() {
  return (
    <div className="ims-pdash ims-pdash--loading">
      <div className="ims-pdash-skel ims-pdash-skel-topbar" />
      <div className="ims-pdash-skel-row">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="ims-pdash-skel ims-pdash-skel-kpi" />
        ))}
      </div>
      <div className="ims-pdash-skel-grid">
        <div className="ims-pdash-skel ims-pdash-skel-card-lg" />
        <div className="ims-pdash-skel ims-pdash-skel-card-md" />
      </div>
    </div>
  );
}

function CncppDonutChart({ totals, pendingModules, chartReady }) {
  const total = totals?.total ?? 0;
  const review = totals?.in_review ?? 0;
  const ok = totals?.validated ?? 0;
  const reject = totals?.rejected ?? 0;

  const segments = useMemo(
    () => [
      { label: "En revue", value: review, color: CNCPP_DONUT_COLORS.review },
      { label: "Validées", value: ok, color: CNCPP_DONUT_COLORS.ok },
      { label: "Rejetées", value: reject, color: CNCPP_DONUT_COLORS.reject },
    ],
    [review, ok, reject],
  );

  if (!total) {
    return (
      <div className="ims-pdash-empty-state">
        <BarChart3 size={28} strokeWidth={1.5} />
        <p>Aucune saisie CNCPP enregistrée</p>
      </div>
    );
  }

  if (!chartReady) {
    return (
      <div
        className={`ims-pdash-cncpp-pro${
          pendingModules.length > 0 ? "" : " ims-pdash-cncpp-pro--chart-only"
        }`}
      >
        <div className="ims-pdash-cncpp-chart-block ims-pdash-cncpp-chart-block--loading">
          <div className="ims-pdash-skel ims-pdash-skel-donut" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`ims-pdash-cncpp-pro${
        pendingModules.length > 0 ? "" : " ims-pdash-cncpp-pro--chart-only"
      }`}
    >
      <div className="ims-pdash-cncpp-chart-block">
        <DashboardDoughnutChart
          segments={segments}
          centerValue={total}
          centerLabel="saisies actives"
          height={300}
          cutout="70%"
          showLegend
        />
      </div>

      {pendingModules.length > 0 ? (
        <div className="ims-pdash-cncpp-modules">
          <div className="ims-pdash-cncpp-modules-head">
            <h3>Modules en revue</h3>
            <span className="ims-pdash-cncpp-modules-total">
              {pendingModules.reduce((n, m) => n + m.in_review, 0)} saisies
            </span>
          </div>
          <ul className="ims-pdash-cncpp-modules-grid">
            {pendingModules.map((m) => (
              <li key={m.key}>
                <Link to={m.listPath} className="ims-pdash-cncpp-module-link">
                  <span className="ims-pdash-cncpp-module-name">
                    {m.label.replace(/^Phase \d — /, "")}
                  </span>
                  <span className="ims-pdash-cncpp-module-count">{m.in_review}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function SystemActivityChart({ daily, byCategory, chartReady }) {
  const points = daily ?? [];
  const labels = useMemo(() => points.map((p) => formatDayShort(p.date)), [points]);
  const values = useMemo(() => points.map((p) => p.count), [points]);

  if (!points.length) {
    return (
      <div className="ims-pdash-empty-state ims-pdash-empty-state--sm">
        <Activity size={24} strokeWidth={1.5} />
        <p>Pas d&apos;activité sur les 7 derniers jours</p>
      </div>
    );
  }

  return (
    <div className="ims-pdash-sys-chart">
      {!chartReady ? (
        <div className="ims-pdash-chartjs-area ims-pdash-chartjs-area--loading">
          <div className="ims-pdash-skel ims-pdash-skel-area" />
        </div>
      ) : (
        <DashboardAreaChart
          labels={labels}
          data={values}
          height={220}
          color="#14a382"
          datasetLabel="Activité"
        />
      )}
      <div className="ims-pdash-cat-row">
        {ACTIVITY_CATEGORY_ORDER.filter((key) => (byCategory?.[key] ?? 0) > 0).map((key) => (
          <div key={key} className={`ims-pdash-cat-chip ims-pdash-cat-chip--${key}`}>
            <span>{CATEGORY_LABELS[key] || key}</span>
            <strong>{byCategory[key]}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function ModernKpi({ kpi }) {
  const Icon = kpi.icon;
  const body = (
    <>
      <div className={`ims-pdash-mkpi-glow ims-pdash-mkpi-glow--${kpi.tone}`} aria-hidden="true" />
      <div className={`ims-pdash-mkpi-icon ims-pdash-mkpi-icon--${kpi.tone}`}>
        <Icon size={20} strokeWidth={2} />
      </div>
      <div className="ims-pdash-mkpi-body">
        <span className="ims-pdash-mkpi-value">{kpi.value}</span>
        <span className="ims-pdash-mkpi-label">{kpi.label}</span>
        <span className="ims-pdash-mkpi-hint">{kpi.hint}</span>
      </div>
      {kpi.to ? <ChevronRight size={16} className="ims-pdash-mkpi-chevron" /> : null}
    </>
  );

  if (kpi.to) {
    return (
      <Link to={kpi.to} className="ims-pdash-mkpi" style={{ animationDelay: kpi.delay }}>
        {body}
      </Link>
    );
  }
  return (
    <div className="ims-pdash-mkpi" style={{ animationDelay: kpi.delay }}>
      {body}
    </div>
  );
}

function CmsKpi({ module: m }) {
  const Icon = CMS_ICONS[m.key] || LayoutGrid;
  return (
    <Link to={m.listPath} className="ims-pdash-cms-kpi">
      <div className="ims-pdash-cms-kpi-icon">
        <Icon size={16} strokeWidth={2} />
      </div>
      <div className="ims-pdash-cms-kpi-text">
        <span className="ims-pdash-cms-kpi-value">{m.count ?? 0}</span>
        <span className="ims-pdash-cms-kpi-label">{m.label}</span>
      </div>
      <ChevronRight size={14} className="ims-pdash-cms-kpi-chevron" />
    </Link>
  );
}

export default function ImsDashboardHome() {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const chartReady = useChartJsReady();

  const refresh = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const data = await apiFetch("/admin/dashboard-overview");
      setOverview(data);
    } catch (e) {
      if (!silent) {
        imsError(e);
        setOverview(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const interval = window.setInterval(() => refresh({ silent: true }), AUTO_REFRESH_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh({ silent: true });
    };
    document.addEventListener("visibilitychange", onVisible);

    const socket = getSocket();
    const onLiveUpdate = () => refresh({ silent: true });
    socket.on("new_notification", onLiveUpdate);
    socket.on("notification_resolved", onLiveUpdate);
    socket.on("notification_read", onLiveUpdate);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
      socket.off("new_notification", onLiveUpdate);
      socket.off("notification_resolved", onLiveUpdate);
      socket.off("notification_read", onLiveUpdate);
    };
  }, [refresh]);

  const totals = overview?.submissions?.totals;
  const obs = overview?.observatoire?.totals ?? {};
  const cmsModules = overview?.observatoire?.modules ?? [];
  const indicateurs = overview?.indicateurs ?? {};
  const pulse = overview?.activityPulse;

  const pendingModules = useMemo(
    () =>
      (overview?.submissions?.modules ?? [])
        .filter((m) => m.in_review > 0)
        .sort((a, b) => b.in_review - a.in_review),
    [overview],
  );

  const roles = useMemo(() => {
    const entries = Object.entries(overview?.users?.byRole ?? {});
    const max = Math.max(1, ...entries.map(([, c]) => c));
    return entries.map(([role, count]) => ({
      role,
      label: roleLabelFr(role) || role,
      count,
      width: (count / max) * 100,
    }));
  }, [overview]);

  const kpis = useMemo(
    () => [
      {
        key: "users",
        label: "Utilisateurs actifs",
        value: overview?.users?.active ?? 0,
        hint: `${overview?.departments?.active ?? 0} départements`,
        icon: Users,
        tone: "navy",
        to: can(user, "users:read") ? "/ims/users" : null,
        delay: "0ms",
      },
      {
        key: "cncpp",
        label: "Politiques CNCPP",
        value: overview?.politiques?.active ?? 0,
        hint: `${totals?.in_review ?? 0} en revue`,
        icon: Globe,
        tone: "gold",
        to: "/ims/cncpp/phase1/politiques-publiques/list",
        delay: "50ms",
      },
      {
        key: "review",
        label: "Saisies en attente",
        value: totals?.in_review ?? 0,
        hint: "CNCPP à valider",
        icon: ClipboardList,
        tone: "accent",
        to: "/ims/cncpp",
        delay: "100ms",
      },
      {
        key: "indicateurs",
        label: "Indicateurs politique",
        value: obs.policiesActive ?? indicateurs.total ?? 0,
        hint:
          (indicateurs.in_review ?? 0) > 0
            ? `${indicateurs.in_review} en revue`
            : "Observatoire",
        icon: FileBarChart2,
        tone: "mid",
        to: "/ims/observatoire/politiques",
        delay: "150ms",
      },
    ],
    [overview, totals, indicateurs, obs, user],
  );

  if (loading && !overview) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="ims-pdash">
      <header className="ims-pdash-topbar">
        <div className="ims-pdash-topbar-main">
          <div className="ims-pdash-topbar-icon">
            <Sparkles size={22} strokeWidth={1.75} />
          </div>
          <div>
            <h1>Tableau de bord</h1>
            <p>
              Bienvenue, <strong>{user?.full_name || user?.username}</strong>
            </p>
          </div>
        </div>
      </header>

      <section className="ims-pdash-mkpi-row" aria-label="Indicateurs clés">
        {kpis.map((kpi) => (
          <ModernKpi key={kpi.key} kpi={kpi} />
        ))}
      </section>

      <div className="ims-pdash-bento">
        <div className="ims-pdash-bento-main">
          <article className="ims-pdash-panel ims-pdash-panel--cncpp">
            <header className="ims-pdash-panel-head">
              <div className="ims-pdash-panel-head-text">
                <span className="ims-pdash-panel-tag">CNCPP</span>
                <h2>Validations &amp; publication</h2>
                <p>Saisies par statut et matrices publiées</p>
              </div>
              <Link to="/ims/cncpp" className="ims-pdash-panel-cta">
                Accéder <ArrowRight size={15} />
              </Link>
            </header>
            <CncppDonutChart
              totals={totals}
              pendingModules={pendingModules}
              chartReady={chartReady}
            />
          </article>

          <article className="ims-pdash-panel ims-pdash-panel--wide">
            <header className="ims-pdash-panel-head">
              <div className="ims-pdash-panel-head-text">
                <span className="ims-pdash-panel-tag ims-pdash-panel-tag--muted">Système</span>
                <h2>Activité du système</h2>
                <p>Évolution sur les 7 derniers jours</p>
              </div>
            </header>
            <SystemActivityChart daily={pulse?.daily} byCategory={pulse?.byCategory} chartReady={chartReady} />
          </article>
        </div>

        <aside className="ims-pdash-bento-side">
          <article className="ims-pdash-panel">
            <header className="ims-pdash-panel-head ims-pdash-panel-head--compact">
              <h2>Équipes</h2>
            </header>
            <div className="ims-pdash-roles">
              {roles.length === 0 ? (
                <p className="ims-pdash-muted">Aucun utilisateur actif.</p>
              ) : (
                roles.map((r) => (
                  <div key={r.role} className="ims-pdash-role">
                    <div className="ims-pdash-role-meta">
                      <span>{r.label}</span>
                      <strong>{r.count}</strong>
                    </div>
                    <div className="ims-pdash-role-track">
                      <div className="ims-pdash-role-fill" style={{ width: `${r.width}%` }} />
                    </div>
                  </div>
                ))
              )}
            </div>
            {can(user, "users:read") ? (
              <Link to="/ims/users" className="ims-pdash-panel-footer-link">
                Gérer les comptes <ChevronRight size={14} />
              </Link>
            ) : null}
            {can(user, "departments:read") ? (
              <Link to="/ims/departments" className="ims-pdash-panel-footer-link">
                <Building2 size={14} /> Départements ({overview?.departments?.active ?? 0})
              </Link>
            ) : null}
          </article>

          <article className="ims-pdash-panel ims-pdash-panel--cms">
            <header className="ims-pdash-panel-head">
              <div className="ims-pdash-panel-head-text">
                <span className="ims-pdash-panel-tag ims-pdash-panel-tag--teal">CMS</span>
                <h2>Contenu &amp; référentiels</h2>
                <p>Volumes du portail public</p>
              </div>
            </header>
            <div className="ims-pdash-cms-grid ims-pdash-cms-grid--side">
              {cmsModules.map((m) => (
                <CmsKpi key={m.key} module={m} />
              ))}
            </div>
          </article>

          <article className="ims-pdash-panel ims-pdash-panel--feed">
            <header className="ims-pdash-panel-head ims-pdash-panel-head--compact">
              <h2>Activité récente</h2>
              {can(user, "logs:read") ? (
                <Link to="/ims/logs" className="ims-pdash-panel-cta ims-pdash-panel-cta--sm">
                  Tout voir
                </Link>
              ) : null}
            </header>
            <ul className="ims-pdash-timeline">
              {(overview?.recentActivity ?? []).slice(0, 7).length === 0 ? (
                <li className="ims-pdash-muted">Aucune action récente.</li>
              ) : (
                overview.recentActivity.slice(0, 7).map((row) => {
                  const actor = row.full_name || row.username || "Système";
                  const catLabel =
                    row.category === "observatoire" ? "CMS" : row.categoryLabel;
                  return (
                    <li key={row.id}>
                      <div className="ims-pdash-timeline-dot" />
                      <div className="ims-pdash-timeline-content">
                        <div className="ims-pdash-timeline-head">
                          {catLabel ? (
                            <span
                              className={`ims-pdash-cat-chip ims-pdash-cat-chip--${row.category} ims-pdash-cat-chip--xs`}
                            >
                              {catLabel}
                            </span>
                          ) : null}
                          <time>{formatRelative(row.timestamp)}</time>
                        </div>
                        <p>
                          {professionalActionSummary({
                            action: row.action,
                            entity_type: row.entity_type,
                            meta: row.meta,
                          })}
                        </p>
                        <div className="ims-pdash-timeline-actor">
                          <span className="ims-pdash-avatar">{initials(actor)}</span>
                          {actor}
                        </div>
                      </div>
                    </li>
                  );
                })
              )}
            </ul>
          </article>
        </aside>
      </div>
    </div>
  );
}
