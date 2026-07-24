import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { can, canAll, canAny, canAccessCncppGuidedTour, canWriteCncppSubmission } from "./access";

/**
 * Gère l'accès aux routes IMS (authentification + permissions / prédicat).
 *
 * @param {object} props
 * @param {import("react").ReactNode} props.children
 * @param {string} [props.requiredPermission]
 * @param {string[]} [props.requireAny]
 * @param {string[]} [props.requireAll]
 * @param {(user: object) => boolean} [props.check]
 * @param {boolean} [props.requireCncppWrite] — création / modification saisies CNCPP (admin + créateur)
 * @param {boolean} [props.requireCncppGuidedTour] — parcours guidés phases 1–3 (admin + créateur)
 */
export default function ProtectedRoute({
  children,
  requiredPermission,
  requireAny,
  requireAll,
  check,
  requireCncppWrite,
  requireCncppGuidedTour,
}) {
  const { user, sessionReady } = useAuth();
  const location = useLocation();

  if (!sessionReady) {
    return (
      <div className="gov-loading-full">
        <div className="gov-loading-spinner" />
        <p>Vérification de la session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/ims/login" state={{ from: location }} replace />;
  }

  let allowed = true;
  if (requireCncppWrite) {
    allowed = canWriteCncppSubmission(user);
  } else if (requireCncppGuidedTour) {
    allowed = canAccessCncppGuidedTour(user);
  } else if (typeof check === "function") {
    allowed = check(user);
  } else if (requireAll?.length) {
    allowed = canAll(user, requireAll);
  } else if (requireAny?.length) {
    allowed = canAny(user, requireAny);
  } else if (requiredPermission) {
    allowed = can(user, requiredPermission);
  }

  if (!allowed) {
    return <Navigate to="/ims/access-denied" state={{ from: location }} replace />;
  }

  return children;
}
