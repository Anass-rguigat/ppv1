import { Component } from "react";

export default class PublicRouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    const { error } = this.state;
    if (error) {
      return (
        <div
          style={{
            padding: 48,
            maxWidth: 560,
            margin: "0 auto",
            fontFamily: "'DM Sans', system-ui, sans-serif",
            color: "#b91c1c",
            lineHeight: 1.5,
          }}
        >
          <h1 style={{ fontSize: "1.25rem", margin: "0 0 12px" }}>Erreur d&apos;affichage</h1>
          <p style={{ margin: "0 0 16px", color: "#64748b" }}>
            La page n&apos;a pas pu se charger. Vérifiez que l&apos;API backend tourne sur le port 5000, puis
            rechargez.
          </p>
          <pre
            style={{
              fontSize: 12,
              background: "#f8fafc",
              padding: 12,
              borderRadius: 8,
              overflow: "auto",
              color: "#334155",
            }}
          >
            {error.message}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}
