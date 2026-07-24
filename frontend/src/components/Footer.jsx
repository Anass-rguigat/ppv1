import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <Link className="site-footer-brand-link" to="/">
            <span className="site-footer-brand-title">Data for Public Policy</span>
            <span className="site-footer-brand-sub">Strategic Public Policy Intelligence Platform</span>
          </Link>
          <p className="site-footer-tagline">
            Pilotage et analyse des politiques publiques à partir de données structurées.
          </p>
        </div>
        <nav className="site-footer-nav" aria-label="Pied de page">
          <div className="site-footer-col">
            <span className="site-footer-col-title">Politiques publiques</span>
            <Link to="/politiques/domaines">Domaines</Link>
            <Link to="/politiques/ministeres">Ministères</Link>
          </div>
          <div className="site-footer-col">
            <span className="site-footer-col-title">Outils</span>
            <Link to="/outils/cartographie">Cartographie</Link>
            <Link to="/outils/interdependences">Interdépendances</Link>
            <Link to="/outils/matrice">Parties prenantes</Link>
            <Link to="/outils/matrice-risques">Analyse des risques</Link>
          </div>
          <div className="site-footer-col">
            <span className="site-footer-col-title">Ressources</span>
            <Link to="/e-learning">E-learning</Link>
            <Link to="/ims/login">Connexion</Link>
          </div>
        </nav>
      </div>
      <div className="site-footer-bar">
        <span>© {new Date().getFullYear()} Data for Public Policy</span>
      </div>
    </footer>
  );
}
