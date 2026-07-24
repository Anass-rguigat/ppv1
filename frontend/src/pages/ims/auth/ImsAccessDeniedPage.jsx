import { ShieldAlert } from "lucide-react";

/**
 * Affichée lorsqu'une route IMS exige des permissions que l'utilisateur n'a pas.
 */
export default function ImsAccessDeniedPage() {
  return (
    <div className="gov-page-container">
      <div className="gov-empty-state" style={{ maxWidth: 520, margin: "48px auto", textAlign: "center" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 72,
            height: 72,
            borderRadius: "50%",
            background: "var(--gov-surface-100, #f1f5f9)",
            color: "var(--gov-navy-600, #334155)",
            marginBottom: 20,
          }}
        >
          <ShieldAlert size={36} strokeWidth={1.75} />
        </div>
        <h1 style={{ fontSize: "1.5rem", margin: "0 0 12px", color: "var(--gov-navy-800, #0f172a)" }}>
          Accès refusé
        </h1>
        <p style={{ margin: 0, color: "var(--gov-text-600, #475569)", lineHeight: 1.55 }}>
          Vous n&apos;avez pas les droits nécessaires pour ouvrir cette page. Si vous pensez qu&apos;il s&apos;agit
          d&apos;une erreur, contactez un administrateur pour ajuster votre rôle.
        </p>
      </div>
    </div>
  );
}
