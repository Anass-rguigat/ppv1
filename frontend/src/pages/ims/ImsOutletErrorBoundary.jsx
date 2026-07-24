import { Component } from "react";
import { Link } from "react-router-dom";

export default class ImsOutletErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("[IMS]", error, info);
  }

  render() {
    const { error } = this.state;
    if (error) {
      return (
        <div
          style={{
            padding: 32,
            maxWidth: 560,
            margin: "24px auto",
            fontFamily: "Inter, system-ui, sans-serif",
            color: "#0f172a",
          }}
        >
          <h2 style={{ margin: "0 0 8px", fontSize: 20 }}>Cette page ne peut pas s&apos;afficher</h2>
          <p style={{ color: "#64748b", lineHeight: 1.5 }}>
            {error.message || "Erreur inattendue"}
          </p>
          <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
            <Link
              to="/ims/dashboard"
              style={{
                padding: "10px 16px",
                background: "#00402f",
                color: "#fff",
                borderRadius: 8,
                textDecoration: "none",
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              Tableau de bord
            </Link>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                padding: "10px 16px",
                border: "1px solid #e2e8f0",
                borderRadius: 8,
                background: "#fff",
                cursor: "pointer",
                fontSize: 13,
              }}
            >
              Recharger
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
