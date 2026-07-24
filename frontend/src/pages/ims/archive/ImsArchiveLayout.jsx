import { NavLink, Outlet } from "react-router-dom";
import { Archive, Building2 } from "lucide-react";
import { useMemo } from "react";
import { useAuth } from "../../../ims/AuthContext";
import { canAccessArchiveHub, canAny } from "../../../ims/access";
import { ImsPageHeader } from "../../../ims/ImsPageChrome";

const LINKS = [
  {
    path: "departments",
    label: "Référentiel Départements",
    icon: <Building2 size={18} />,
    need: (u) => canAny(u, ["archive:read", "departments:read", "roles:read"]),
  },
];

export default function ImsArchiveLayout() {
  const { user } = useAuth();

  const visibleLinks = useMemo(() => LINKS.filter((l) => l.need(user)), [user]);

  if (!canAccessArchiveHub(user)) {
    return (
      <div className="gov-empty-state">
        <Archive size={48} />
        <h3>Accès réservé</h3>
        <p>Vous n'avez pas les permissions nécessaires pour consulter le coffre-fort des archives.</p>
      </div>
    );
  }

  return (
    <div className="gov-page-container">
      <ImsPageHeader
        title="Centre d'Archivage"
        subtitle="Historique des données et référentiels retirés de la production active."
      />

      <nav className="gov-archive-nav" style={{ 
        display: 'flex', 
        gap: '8px', 
        marginBottom: '24px', 
        background: 'var(--gov-surface-50)', 
        padding: '6px', 
        borderRadius: '14px',
        border: '1px solid var(--gov-border-light)',
        overflowX: 'auto',
        whiteSpace: 'nowrap'
      }}>
        {visibleLinks.map(({ path, label, icon }) => (
          <NavLink
            key={path}
            to={`/ims/archive/${path}`}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '10px', 
              padding: '10px 18px', 
              borderRadius: '10px', 
              fontSize: '0.88rem', 
              fontWeight: 700, 
              color: 'var(--gov-text-600)',
              textDecoration: 'none',
              transition: 'all 0.2s'
            }}
            className={({ isActive }) => isActive ? "gov-archive-nav-active" : ""}
          >
            {icon}
            {label}
          </NavLink>
        ))}
      </nav>

      <div style={{ position: 'relative', minHeight: '400px' }}>
        <Outlet />
      </div>

      <style>{`
        .gov-archive-nav-active {
          background: #fff !important;
          color: var(--gov-navy-800) !important;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }
      `}</style>
    </div>
  );
}
