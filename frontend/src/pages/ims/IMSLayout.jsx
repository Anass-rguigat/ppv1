import { useEffect, useMemo, useState, useRef } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  LayoutGrid,
  Users,
  Shield,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  Globe,
  Search,
  Settings,
  BookOpen,
  GitMerge,
  AlertTriangle,
  FileCheck2,
  Layers,
  FileEdit,
  BadgeCheck,
  Plus,
  Target,
  FolderTree,
  BarChart3,
} from "lucide-react";
import { useAuth } from "../../ims/AuthContext";
import { scrollImsToTop } from "./_shared/scrollImsToTop";
import {
  can,
  canAccessCncpp,
  canAccessObsDomaines,
  canAccessObsIndicateurs,
  canAccessProfessionalDashboard,
  imsHomePath,
} from "../../ims/access";
import NotificationBell from "../../ims/NotificationBell";
import ConnectionAuditDisplay from "../../ims/ConnectionAuditDisplay";
import ImsOutletErrorBoundary from "./ImsOutletErrorBoundary";
import { roleLabelFr } from "../../ims/auditLogPresentation";
import "../../styles/backoffice.css";
import "../../styles/ims-responsive.css";

/* ── SEGMENT LABELS ─────────────────────────────── */
/** Liens fil d'Ariane pour segments sans route dédiée. */
const CRUMB_LINK_TARGETS = {
  "/ims/observatoire": "/ims/observatoire/politiques",
  "/ims/observatoire/cartographie": "/ims/observatoire/cartographie/domaines",
};

const SEG_LABEL = {
  dashboard: "Tableau de bord",
  users: "Utilisateurs",
  departments: "Départements",
  archive: "Archives",
  notifications: "Notifications",
  logs: "Journal d'audit",
  cncpp: "CNCPP",
  phase1: "Phase 1 — Cadrage",
  "politiques-publiques": "Politiques publiques",
  "problematiques-et-objectifs": "Problématiques et objectifs",
  interdependances: "Interdépendances",
  "parties-prenantes": "Parties prenantes",
  risques: "Risques",
  validation: "Validation cadrage",
  list: "Liste",
  new: "Création",
  edit: "Modification",
  payload: "Données",
  history: "Historique",
  content: "Contenu",
  "access-denied": "Accès refusé",
  observatoire: "CMS",
  domaines: "Domaines d'action",
  contenu: "Contenu éditorial",
  ministeres: "Ministères",
  politiques: "Indicateurs politique publique",
};

/* ── NAVIGATION GROUPS ──────────────────────────── */
/** Liens plats (hors dropdown) — au-dessus de Cadrage. */
const TOP_FLAT_LINKS = [
  {
    to: "/ims/observatoire/domaines",
    label: "Domaine d'action",
    need: canAccessObsDomaines,
    icon: FolderTree,
    end: true,
  },
  {
    to: "/ims/cncpp/phase1/politiques-publiques/list",
    label: "Politique publique",
    need: canAccessCncpp,
    icon: Globe,
    end: true,
  },
  {
    to: "/ims/observatoire/politiques",
    label: "Indicateur politique publique",
    need: canAccessObsIndicateurs,
    icon: BarChart3,
    end: true,
  },
];

const NAV_GROUPS = [
  {
    id: "admin",
    label: "Administration",
    icon: Shield,
    items: [
      { to: "/ims/users", label: "Liste utilisateurs", need: (u) => can(u, "users:read") },
      { to: "/ims/users/new", label: "Nouvel utilisateur", need: (u) => can(u, "users:create") },
      { to: "/ims/departments", label: "Liste des départements", need: (u) => can(u, "departments:read") },
      { to: "/ims/departments/new", label: "Nouveau département", need: (u) => can(u, "departments:create") },
    ],
  },
  {
    id: "cadrage",
    label: "Cadrage",
    icon: Layers,
    items: [
      {
        to: "/ims/cncpp/phase1/problematiques-et-objectifs/list",
        label: "Problématiques et objectifs",
        need: canAccessCncpp,
        icon: Target,
      },
      {
        to: "/ims/cncpp/phase1/interdependances/list",
        label: "Interdépendances",
        need: canAccessCncpp,
        icon: GitMerge,
      },
      {
        to: "/ims/cncpp/phase1/parties-prenantes/list",
        label: "Parties prenantes",
        need: canAccessCncpp,
        icon: Users,
      },
      {
        to: "/ims/cncpp/phase1/risques/list",
        label: "Risques",
        need: canAccessCncpp,
        icon: AlertTriangle,
      },
      {
        to: "/ims/cncpp/phase1/validation/list",
        label: "Validation cadrage",
        need: canAccessCncpp,
        icon: FileCheck2,
      },
    ],
  },
  {
    id: "elaboration",
    label: "Élaboration",
    icon: FileEdit,
    items: [
      {
        to: "/ims/cncpp/phase2/evaluation-note/list",
        label: "Évaluation",
        need: canAccessCncpp,
        icon: FileEdit,
      },
      {
        to: "/ims/cncpp/phase2/formalisation-ex-ante/list",
        label: "Formalisation",
        need: canAccessCncpp,
        icon: FileEdit,
      },
    ],
    allowEmpty: true,
  },
  {
    id: "adoption",
    label: "Adoption",
    icon: BadgeCheck,
    items: [
      {
        to: "/ims/cncpp/phase3/checklist-adoption/list",
        label: "Checklist",
        need: canAccessCncpp,
        icon: BadgeCheck,
      },
    ],
    allowEmpty: true,
  },
  {
    id: "cms",
    label: "CMS",
    icon: LayoutGrid,
    items: [
      { to: "/ims/observatoire/annees", label: "Années de référence", need: (u) => can(u, "obs:manage") },
      { to: "/ims/observatoire/contenu/navbar", label: "Barre de navigation", need: (u) => can(u, "obs:manage") },
      { to: "/ims/observatoire/contenu/home", label: "Page d'accueil", need: (u) => can(u, "obs:manage") },
      { to: "/ims/observatoire/actualites", label: "Actualités & ressources", need: (u) => can(u, "obs:manage") },
      { to: "/ims/observatoire/contenu/domaines", label: "Page domaines", need: (u) => can(u, "obs:manage") },
      { to: "/ims/observatoire/contenu/ministeres", label: "Page ministères", need: (u) => can(u, "obs:manage") },
      { to: "/ims/observatoire/ministeres", label: "Ministères", need: (u) => can(u, "obs:manage") },
      { to: "/ims/observatoire/contenu/cartographie", label: "Contenu cartographie", need: (u) => can(u, "obs:manage") },
      { to: "/ims/observatoire/cartographie/domaines", label: "Cartographie", need: (u) => can(u, "obs:manage") },
      { to: "/ims/observatoire/contenu/interdependances", label: "Contenu interdépendances", need: (u) => can(u, "obs:manage") },
      { to: "/ims/observatoire/contenu/parties-prenantes", label: "Contenu parties prenantes", need: (u) => can(u, "obs:manage") },
      { to: "/ims/observatoire/contenu/risques", label: "Contenu matrice risques", need: (u) => can(u, "obs:manage") },
    ],
  },
  {
    id: "systeme",
    label: "Système",
    icon: Settings,
    items: [
      { to: "/ims/notifications", label: "Notifications", need: (u) => can(u, "notifications:read") },
      { to: "/ims/logs", label: "Journal d'audit", need: (u) => can(u, "logs:read") },
    ],
  },
];

function filterItems(items, user) {
  return items.filter((item) => item.need(user));
}

function pathMatchesItem(pathname, itemTo) {
  if (pathname === itemTo) return true;
  if (itemTo.endsWith("/new")) return pathname === itemTo;
  return pathname.startsWith(itemTo + "/");
}

/* ── COMPONENT ──────────────────────────────────── */
export default function GovLayout() {
  const { user, logout, lastConnection, refreshLastConnection } = useAuth();
  const { pathname } = useLocation();
  const [expandedSection, setExpandedSection] = useState(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchRef = useRef(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  /* Close mobile sidebar on route change */
  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    scrollImsToTop();
  }, [pathname]);

  useEffect(() => {
    if (user?.id) refreshLastConnection();
  }, [user?.id, refreshLastConnection]);

  useEffect(() => {
    if (!userMenuOpen) return undefined;
    const onDoc = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [userMenuOpen]);

  /* Keyboard shortcut: Ctrl+B toggle sidebar, Ctrl+K focus search */
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey && e.key === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const visibleGroups = useMemo(
    () =>
      NAV_GROUPS.map((g) => ({ ...g, items: filterItems(g.items, user) })).filter(
        (g) => g.items.length > 0 || g.allowEmpty
      ),
    [user]
  );

  /* Breadcrumbs */
  const breadcrumbs = useMemo(() => {
    const raw = pathname.replace(/^\/ims\/?/, "").split("/").filter(Boolean);
    const crumbs = [{ to: imsHomePath(user), label: "IMS" }];
    let acc = "/ims";
    raw.forEach((seg) => {
      acc += "/" + seg;
      const isNum = /^\d+$/.test(seg);
      const label = isNum ? `Détail #${seg}` : SEG_LABEL[seg] || seg;
      crumbs.push({ to: acc, label });
    });
    return crumbs;
  }, [pathname, user]);

  /* Filter nav items by search */
  const isSearching = searchQuery.trim().length > 0;

  const filteredGroups = useMemo(() => {
    if (!isSearching) return visibleGroups;
    const q = searchQuery.toLowerCase();
    return visibleGroups
      .map((g) => ({
        ...g,
        items: g.items.filter((i) => i.label.toLowerCase().includes(q)),
        // Quand on cherche, n'afficher les groupes vides que si leur label matche.
        _matchedByLabel: g.label.toLowerCase().includes(q),
      }))
      .filter((g) => g.items.length > 0 || (g.allowEmpty && g._matchedByLabel));
  }, [visibleGroups, searchQuery, isSearching]);

  /* Filter standalone dashboard */
  const dashboardVisible = useMemo(() => {
    if (!canAccessProfessionalDashboard(user)) return false;
    if (!isSearching) return true;
    const q = searchQuery.toLowerCase();
    return "tableau de bord".includes(q) || "professionnel".includes(q) || "dashboard".includes(q);
  }, [searchQuery, isSearching, user]);

  const cncppVisible = useMemo(() => {
    if (!isSearching) return true;
    return "cncpp".includes(searchQuery.toLowerCase());
  }, [searchQuery, isSearching]);

  const flatTopLinks = useMemo(() => {
    const links = TOP_FLAT_LINKS.filter((item) => item.need(user));
    if (!isSearching) return links;
    const q = searchQuery.toLowerCase();
    return links.filter((item) => item.label.toLowerCase().includes(q));
  }, [user, searchQuery, isSearching]);

  const isCollapsed = false;

  const userInitials = (user?.full_name || user?.username || "U")
    .trim()
    .slice(0, 2)
    .toUpperCase();
  const headerRoleLine = [
    user?.department_abbr || user?.department_name,
    roleLabelFr(user?.role),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <style>{`
        /* Override backoffice.css for IMSLayout to match new light design */
        .gov-sidebar {
          background: #F8FAFC !important;
          color: #0F172A !important;
          border-right: 1px solid #E2E8F0 !important;
          box-shadow: none !important;
        }
        .gov-main {
          background: #FFFFFF !important;
        }
        .gov-sidebar::before, .gov-sidebar::after {
          display: none !important;
        }
        .gov-brand {
          border-bottom: 1px solid #E2E8F0 !important;
        }
        .gov-brand-icon {
          background: #00402f !important;
          color: #FFFFFF !important;
          box-shadow: none !important;
        }
        .gov-brand-title {
          color: #0F172A !important;
        }
        .gov-brand-sub {
          color: #64748B !important;
        }
        .gov-nav-link {
          color: #475569 !important;
        }
        .gov-nav-link:hover {
          background: #F1F5F9 !important;
          color: #0F172A !important;
        }
        .gov-nav-link.active {
          background: #00402f !important;
          color: #FFFFFF !important;
          border-color: transparent !important;
        }
        .gov-nav-link.active::before {
          display: none !important;
        }
        .gov-nav-icon {
          color: #64748B !important;
        }
        .gov-nav-link:hover .gov-nav-icon {
          color: #0F172A !important;
        }
        .gov-nav-link.active .gov-nav-icon {
          color: #FFFFFF !important;
          background: transparent !important;
        }
        .gov-nav-group-toggle {
          color: #475569 !important;
        }
        .gov-nav-group-toggle:hover {
          background: #F1F5F9 !important;
          color: #0F172A !important;
        }
        .gov-nav-group-toggle.expanded {
          color: #0F172A !important;
        }
        .gov-nav-chevron {
          color: #94A3B8 !important;
        }
        .gov-nav-divider {
          background: #E2E8F0 !important;
        }
        .gov-header {
          background: #FFFFFF !important;
          border-bottom: 1.5px solid #009688 !important;
          box-shadow: 0 2px 5px rgba(15, 23, 42, 0.06) !important;
        }
        .gov-header-user-wrap {
          border-left: 1px solid #E2E8F0 !important;
          padding-left: 16px !important;
        }
        .gov-header-avatar {
          background: #E2E8F0 !important;
          color: #0F172A !important;
          border: none !important;
        }
        .gov-header-user-name {
          color: #0F172A !important;
        }
        .gov-header-user-role {
          color: #64748B !important;
        }
        .gov-breadcrumb-item {
          color: #0F172A !important;
        }
        .gov-breadcrumb-link {
          color: #475569 !important;
        }
        .gov-breadcrumb-current {
          color: #00402f !important;
          font-weight: 700 !important;
        }
        .gov-sidebar .gov-search-input {
          background: #F1F5F9 !important;
          border: 1px solid #E2E8F0 !important;
          color: #0F172A !important;
        }
        .gov-sidebar .gov-search-input::placeholder {
          color: #64748B !important;
        }
        .gov-sidebar .gov-search-icon {
          color: #64748B !important;
        }
        .gov-sidebar .gov-search-kbd {
          background: #FFFFFF !important;
          border: 1px solid #CBD5E1 !important;
          color: #475569 !important;
        }
        .gov-sidebar .gov-search-input:focus {
          background: #FFFFFF !important;
          border-color: #16A34A !important;
          box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.1) !important;
          color: #0F172A !important;
        }
        .gov-header-btn {
          color: #475569 !important;
          background: #FFFFFF !important;
          border: 1px solid #E2E8F0 !important;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
        }
        .gov-header-btn:hover {
          background: #F8FAFC !important;
          color: #0F172A !important;
        }
        .gov-header-user-chevron {
          color: #64748B !important;
        }
      `}</style>
      <div className={`gov-shell ${isCollapsed ? "gov-collapsed" : ""}`}>
        {/* ═══ MOBILE TOP BAR ═══ */}
        <div className="gov-mobile-bar">
          <button
            type="button"
            className="gov-icon-btn gov-mobile-burger"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Ouvrir le menu"
          >
            <Menu size={20} strokeWidth={2} />
          </button>
          <div className="gov-mobile-brand">
            <span className="gov-mobile-brand-title">Data for Public Policy</span>
            <span className="gov-mobile-brand-sub">Strategic Policy Intelligence</span>
          </div>
          <div className="gov-mobile-bar-spacer" aria-hidden="true" />
        </div>

        {/* ═══ BACKDROP (mobile) ═══ */}
        <button
          type="button"
          className={`gov-backdrop ${mobileSidebarOpen ? "show" : ""}`}
          onClick={() => setMobileSidebarOpen(false)}
          aria-label="Fermer le menu"
        />

        {/* ═══ SIDEBAR ═══ */}
        <aside
          className={`gov-sidebar ${mobileSidebarOpen ? "gov-sidebar-open" : ""} ${isCollapsed ? "gov-sidebar-collapsed" : ""}`}
          aria-label="Navigation principale"
        >
          {/* Mobile close */}
          <div className="gov-sidebar-mobile-head">
            <button
              type="button"
              className="gov-icon-btn"
              onClick={() => setMobileSidebarOpen(false)}
              aria-label="Fermer"
            >
              <X size={20} strokeWidth={2} />
            </button>
          </div>

          {/* Brand */}
          <header className="gov-brand">
            <Link to={imsHomePath(user)} className="gov-brand-link" title="Accueil IMS">
              <div className="gov-brand-icon">
                <Globe size={22} strokeWidth={2.2} />
              </div>
              <div className="gov-brand-text">
                <span className="gov-brand-title">Data for Public Policy</span>
                <span className="gov-brand-sub">Strategic Policy Intelligence</span>
              </div>
            </Link>
          </header>

          {/* Search */}
          <div className="gov-sidebar-search">
            <Search size={14} strokeWidth={2.5} className="gov-search-icon" />
            <input
              ref={searchRef}
              type="text"
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="gov-search-input"
            />
            <kbd className="gov-search-kbd">Ctrl+K</kbd>
          </div>

          {/* Navigation */}
          <nav className="gov-nav" aria-label="Modules">
            {/* Dashboard (standalone) */}
            {dashboardVisible && (
              <div className="gov-nav-section">
                <NavLink
                  to="/ims/dashboard"
                  end
                  className={({ isActive }) => `gov-nav-link ${isActive ? "active" : ""}`}
                >
                  <span className="gov-nav-icon">
                    <LayoutDashboard size={18} strokeWidth={2} />
                  </span>
                  <span className="gov-nav-label">Tableau de bord</span>
                </NavLink>
              </div>
            )}

            {cncppVisible && (
              <div className="gov-nav-section">
                <NavLink
                  to="/ims/cncpp"
                  end
                  className={({ isActive }) => `gov-nav-link ${isActive ? "active" : ""}`}
                  onClick={() => setMobileSidebarOpen(false)}
                >
                  <span className="gov-nav-icon">
                    <BookOpen size={18} strokeWidth={2} />
                  </span>
                  <span className="gov-nav-label">CNCPP</span>
                </NavLink>
              </div>
            )}

            {/* Divider */}
            <div className="gov-nav-divider" />

            {/* Groups (+ liens plats juste au-dessus de Cadrage) */}
            {filteredGroups.map((group) => {
              const isExpanded = expandedSection === group.id || isSearching;
              const hasActiveItem = group.items.some((item) => pathMatchesItem(pathname, item.to));
              const GroupIcon = group.icon;
              const showFlatBefore =
                group.id === "cadrage" && flatTopLinks.length > 0;

              return (
                <div key={group.id}>
                  {showFlatBefore ? (
                    <div className="gov-nav-section">
                      {flatTopLinks.map((item) => {
                        const ItemIcon = item.icon || FolderTree;
                        return (
                          <NavLink
                            key={item.to}
                            to={item.to}
                            end={Boolean(item.end)}
                            className={({ isActive }) => `gov-nav-link ${isActive ? "active" : ""}`}
                            onClick={() => setMobileSidebarOpen(false)}
                          >
                            <span className="gov-nav-icon">
                              <ItemIcon size={18} strokeWidth={2} />
                            </span>
                            <span className="gov-nav-label">{item.label}</span>
                          </NavLink>
                        );
                      })}
                    </div>
                  ) : null}

                <div className="gov-nav-section">
                  <button
                    type="button"
                    className={`gov-nav-group-toggle ${isExpanded || hasActiveItem ? "expanded" : ""}`}
                    onClick={() => setExpandedSection(isExpanded ? null : group.id)}
                  >
                    <span className="gov-nav-icon">
                      <GroupIcon size={18} strokeWidth={2} />
                    </span>
                    <span className="gov-nav-label">{group.label}</span>
                    <ChevronDown
                      size={14}
                      strokeWidth={2.5}
                      className={`gov-nav-chevron ${isExpanded ? "rotated" : ""}`}
                    />
                  </button>

                <div className={`gov-nav-children ${isExpanded ? "open" : ""}`}>
                  <div className="gov-nav-children-inner">
                    {group.items.length === 0 ? (
                      <div
                        style={{
                          padding: "10px 14px",
                          fontSize: 12,
                          color: "#94a3b8",
                          fontStyle: "italic",
                        }}
                      >
                        Aucun élément
                      </div>
                    ) : null}
                    {group.items.map((item) => (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          end={
                            item.to === "/ims/users" ||
                            item.to === "/ims/departments" ||
                            item.to.endsWith("/list") ||
                            item.to.endsWith("/politiques") ||
                            item.to.endsWith("/domaines") ||
                            item.to.endsWith("/ministeres") ||
                            item.to.endsWith("/annees") ||
                            item.to.endsWith("/actualites")
                          }
                          className={({ isActive }) => `gov-nav-link gov-nav-sublink ${isActive ? "active" : ""}`}
                          onClick={() => setMobileSidebarOpen(false)}
                        >
                          <span className="gov-nav-dot" />
                          <span className="gov-nav-label">{item.label}</span>
                          {item.to.endsWith("/new") && (
                            <Plus size={12} strokeWidth={2.5} className="gov-nav-new-icon" />
                          )}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                </div>
                </div>
              );
            })}

            {!filteredGroups.some((g) => g.id === "cadrage") && flatTopLinks.length > 0 ? (
              <div className="gov-nav-section">
                {flatTopLinks.map((item) => {
                  const ItemIcon = item.icon || FolderTree;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={Boolean(item.end)}
                      className={({ isActive }) => `gov-nav-link ${isActive ? "active" : ""}`}
                      onClick={() => setMobileSidebarOpen(false)}
                    >
                      <span className="gov-nav-icon">
                        <ItemIcon size={18} strokeWidth={2} />
                      </span>
                      <span className="gov-nav-label">{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            ) : null}
          </nav>

        </aside>

        {/* ═══ MAIN ═══ */}
        <main className="gov-main">
          {/* Header */}
          <header className="gov-header">
            <div className="gov-header-left">
              {/* Breadcrumb */}
              <nav className="gov-breadcrumb" aria-label="Fil d'Ariane">
                {breadcrumbs.map((c, i) => (
                  <span key={`${c.to}-${i}`} className="gov-breadcrumb-item">
                    {i > 0 && <ChevronRight size={14} strokeWidth={2} className="gov-breadcrumb-sep" />}
                    {i < breadcrumbs.length - 1 ? (
                      <Link to={CRUMB_LINK_TARGETS[c.to] || c.to} className="gov-breadcrumb-link">{c.label}</Link>
                    ) : (
                      <span className="gov-breadcrumb-current">{c.label}</span>
                    )}
                  </span>
                ))}
              </nav>
            </div>

            <div className="gov-header-right">
              <Link to="/" className="gov-header-btn" title="Portail Public">
                <Globe size={18} strokeWidth={2} />
              </Link>
              <NotificationBell />
              <div className="gov-header-divider" />
              <div className="gov-header-user-wrap" ref={userMenuRef}>
                <button
                  type="button"
                  className={`gov-header-user-trigger ${userMenuOpen ? "is-open" : ""}`}
                  onClick={() => setUserMenuOpen((o) => !o)}
                  aria-expanded={userMenuOpen}
                  aria-haspopup="dialog"
                  aria-label="Profil et contexte de connexion"
                >
                  <div className="gov-header-avatar">{userInitials}</div>
                  <div className="gov-header-user-info">
                    <span className="gov-header-user-name">{user?.full_name || user?.username}</span>
                    <span className="gov-header-user-role">{headerRoleLine || roleLabelFr(user?.role)}</span>
                  </div>
                  <ChevronDown
                    size={16}
                    strokeWidth={2}
                    className={`gov-header-user-chevron ${userMenuOpen ? "rotated" : ""}`}
                    aria-hidden
                  />
                </button>
                {userMenuOpen ? (
                  <div
                    className="gov-header-user-dropdown"
                    role="dialog"
                    aria-label="Détails du profil et de la connexion"
                  >
                    <div className="gov-header-dropdown-head">
                      <div className="gov-header-dropdown-avatar">{userInitials}</div>
                      <div className="gov-header-dropdown-ident">
                        <div className="gov-header-dropdown-name">{user?.full_name || user?.username}</div>
                        <div className="gov-header-dropdown-email">{user?.email || "Courriel non communiqué"}</div>
                        <div className={`gov-dropdown-status ${user?.is_active !== false ? "is-active" : "is-inactive"}`}>
                          <span className="gov-dropdown-status-dot" aria-hidden />
                          {user?.is_active !== false ? "Compte actif" : "Compte désactivé"}
                        </div>
                        <div className="gov-header-dropdown-meta">{headerRoleLine}</div>
                      </div>
                    </div>
                    <div className="gov-header-dropdown-actions">
                      <button
                        type="button"
                        className="gov-btn-secondary gov-btn-sm gov-dropdown-logout"
                        onClick={() => {
                          setUserMenuOpen(false);
                          logout();
                        }}
                        style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
                      >
                        Déconnexion
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </header>

          {/* Content */}
          <div className="gov-content">
            <ImsOutletErrorBoundary>
              <Outlet />
            </ImsOutletErrorBoundary>
          </div>
        </main>
      </div>
    </>
  );
}