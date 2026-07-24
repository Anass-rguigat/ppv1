import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../ims/AuthContext";
import { can, imsHomePath } from "../../ims/access";

/** Redirige les chemins IMS inconnus (évite le renvoi systématique vers CNCPP). */
export default function ImsUnknownRouteRedirect() {
  const { pathname } = useLocation();
  const { user } = useAuth();

  if (pathname.startsWith("/ims/observatoire/risques")) {
    return <Navigate to="/ims/cncpp/phase1/risques/list" replace />;
  }
  if (pathname.startsWith("/ims/observatoire/interdependances")) {
    return <Navigate to="/ims/cncpp/phase1/interdependances/list" replace />;
  }
  if (pathname.startsWith("/ims/observatoire/parties-prenantes")) {
    return <Navigate to="/ims/cncpp/phase1/parties-prenantes/list" replace />;
  }
  if (pathname.startsWith("/ims/observatoire/cartographie")) {
    return <Navigate to="/ims/observatoire/cartographie/domaines" replace />;
  }
  if (pathname.startsWith("/ims/observatoire")) {
    return <Navigate to="/ims/observatoire/politiques" replace />;
  }

  return <Navigate to={can(user, "dashboard:read") ? imsHomePath(user) : "/ims/cncpp"} replace />;
}
