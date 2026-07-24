/** Affiché brièvement pendant le chargement d’une route (code splitting). */
export default function PageLoader() {
  return (
    <div
      style={{
        minHeight: "40vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#64748b",
        fontFamily: "'DM Sans', system-ui, sans-serif",
        fontSize: 15,
      }}
      aria-live="polite"
      aria-busy="true"
    >
      Chargement…
    </div>
  );
}
