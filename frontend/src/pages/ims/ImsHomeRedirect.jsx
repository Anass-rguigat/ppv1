import { Navigate } from "react-router-dom";
import { useAuth } from "../../ims/AuthContext";
import { imsHomePath } from "../../ims/access";

export default function ImsHomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="gov-loading-full">
        <div className="gov-loading-spinner" />
        <p>Chargement…</p>
      </div>
    );
  }
  return <Navigate to={imsHomePath(user)} replace />;
}
