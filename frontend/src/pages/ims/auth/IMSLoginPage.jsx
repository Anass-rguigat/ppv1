import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../ims/AuthContext";
import { imsHomePath } from "../../../ims/access";
import { imsError, imsSuccess } from "../../../ims/notify";
import { getUserFacingErrorMessage } from "../../../ims/userFacingErrors";
import "../../../styles/login-exact.css";

export default function IMSLoginPage() {
  const { login, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showLogoutToast, setShowLogoutToast] = useState(false);

  // Déjà connecté → accueil selon le rôle (admin: tableau de bord, créateur/validateur: CNCPP)
  useEffect(() => {
    if (!authLoading && user) {
      navigate(imsHomePath(user), { replace: true });
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    const saved = localStorage.getItem("ims_username");
    if (saved) {
      setUsername(saved);
      setRememberMe(true);
    }
  }, []);

  useEffect(() => {
    if (rememberMe && username) localStorage.setItem("ims_username", username);
    if (!rememberMe) localStorage.removeItem("ims_username");
  }, [rememberMe, username]);

  useEffect(() => {
    const flag = sessionStorage.getItem("ims_logout_success");
    if (flag === "1") {
      sessionStorage.removeItem("ims_logout_success");
      setShowLogoutToast(true);
      const timer = setTimeout(() => setShowLogoutToast(false), 2500);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const loggedIn = await login(username, password);
      imsSuccess("Connexion réussie.");
      navigate(imsHomePath(loggedIn), { replace: true });
    } catch (err) {
      imsError(err, "Connexion impossible pour le moment.");
      setError(getUserFacingErrorMessage(err, "Connexion impossible pour le moment."));
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="lp-page-wrapper">
        <div className="lp-login-container lp-session-check">
          <p>Vérification de la session sécurisée…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="lp-page-wrapper">
      <div className="lp-login-container">
        <div className="lp-login-header">
          <h2>Connexion IMS sécurisée</h2>
          {showLogoutToast ? (
            <p className="lp-logout-toast" role="status">
              Vous avez été déconnecté.
            </p>
          ) : null}
        </div>
        <form className="lp-login-form" onSubmit={onSubmit}>
          {error && (
            <div className="lp-error-message">
              <span className="material-symbols-outlined">error_outline</span>
              <span>{error}</span>
            </div>
          )}
          <div className="lp-form-group">
            <label className="lp-form-label" htmlFor="username">Identifiant</label>
            <div className="lp-input-wrapper">
              <span className="material-symbols-outlined lp-input-icon">person</span>
              <input id="username" className="lp-form-input" value={username} onChange={(e) => setUsername(e.target.value)} required />
            </div>
          </div>
          <div className="lp-form-group">
            <label className="lp-form-label" htmlFor="password">Mot de passe</label>
            <div className="lp-input-wrapper">
              <span className="material-symbols-outlined lp-input-icon">lock</span>
              <input id="password" type={showPassword ? "text" : "password"} className="lp-form-input" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <button type="button" className="lp-password-toggle" onClick={() => setShowPassword((v) => !v)} aria-label="Afficher ou masquer le mot de passe">
                <span className="material-symbols-outlined">{showPassword ? "visibility" : "visibility_off"}</span>
              </button>
            </div>
          </div>
          <div className="lp-form-options">
            <label className="lp-checkbox-wrapper">
              <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
              <span>Se souvenir de moi</span>
            </label>
          </div>
          <button type="submit" className={`lp-login-btn${loading ? " loading" : ""}`} disabled={loading}>
            {!loading && (
              <>
                <span>Se connecter</span>
                <span className="material-symbols-outlined lp-btn-arrow">arrow_forward</span>
              </>
            )}
          </button>
        </form>
        <div className="lp-login-footer" />
      </div>
    </div>
  );
}
