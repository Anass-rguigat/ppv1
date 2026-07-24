import React from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export default function CncppPhase4Page() {
  return (
    <div style={{ padding: "40px", background: "#ffffff", minHeight: "100%", fontFamily: "Inter, sans-serif" }}>
      <Link to="/ims/cncpp" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "#475569", textDecoration: "none", marginBottom: "24px", fontWeight: "500" }}>
        <ArrowLeft size={16} /> Retour aux phases
      </Link>
      <h1 style={{ color: "#00402f", fontSize: "28px", fontWeight: "bold", marginBottom: "16px" }}>Phase 4 : Mise en œuvre</h1>
      <p style={{ color: "#475569", fontSize: "15px", lineHeight: "1.6", maxWidth: "800px" }}>
        Déploiement qui s'attache à mettre en action l'ensemble des parties prenantes, qui utilise des modes de faire itératifs et qui capitalise sur les expérimentations en les évaluant.
      </p>
      <div style={{ marginTop: "40px", padding: "32px", border: "1px dashed #cbd5e1", borderRadius: "12px", textAlign: "center", color: "#64748b" }}>
        Contenu et composants de la Phase 4 à venir...
      </div>
    </div>
  );
}
