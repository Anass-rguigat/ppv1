import { useCallback, useEffect, useId, useState } from "react";
import { Link } from "react-router-dom";

const GREEN = "#006233";
const GOLD = "#C9A03D";
const GOLD_MID = "#E8C46A";

/** Outils disponibles (alignés sur la navigation / pied de page). */
const TOOLBOX_LINKS = [
  { to: "/outils/cartographie", label: "Cartographie des politiques publiques", icon: "map" },
  { to: "/outils/interdependences", label: "Analyse des interdépendances", icon: "device_hub" },
  { to: "/outils/matrice", label: "Matrice des parties prenantes", icon: "groups" },
  { to: "/outils/matrice-risques", label: "Matrice d'analyse des risques", icon: "crisis_alert" },
];

export default function ResourcesSection() {
  const [toolboxOpen, setToolboxOpen] = useState(false);
  const toolboxTitleId = useId();

  const closeToolbox = useCallback(() => setToolboxOpen(false), []);

  useEffect(() => {
    if (!toolboxOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") closeToolbox();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [toolboxOpen, closeToolbox]);

  return (
    <section
      className="resources-section-root"
      style={{
        padding: "clamp(2.2rem, 6vw, 5rem) clamp(1rem, 4vw, 3rem)",
        background: "#fff",
        borderTop: "1px solid #DFE8E5",
      }}
    >
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: "2.5rem" }}>
          <div
            style={{
              fontFamily: "'Sora', sans-serif",
              fontSize: "0.58rem",
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#9A7828",
              marginBottom: 8,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span style={{ width: 24, height: 2, background: "linear-gradient(90deg,#C9A03D,transparent)", borderRadius: 2, display: "inline-block" }} />
            Ressources & Formation
          </div>
          <h2
            style={{
              fontFamily: "'Sora', sans-serif",
              fontSize: "clamp(1.6rem, 2.5vw, 2.2rem)",
              fontWeight: 800,
              color: "#0D1F1A",
              letterSpacing: "-0.03em",
              lineHeight: 1.2,
              margin: 0,
            }}
          >
            Outils &{" "}
            <span style={{ color: GREEN }}>Académie</span>
          </h2>
          <p
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: "0.88rem",
              color: "#2e4a42",
              marginTop: 6,
              maxWidth: 500,
              lineHeight: 1.7,
            }}
          >
            Méthodologies, guides pratiques et modules de formation en ligne
            pour maîtriser l'évaluation des politiques publiques.
          </p>
        </div>

        <div
          className="resources-cards-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 20,
            marginTop: "2.5rem",
          }}
        >
          <div
            className="resources-card resources-card-dark"
            style={{
              borderRadius: 24,
              padding: "clamp(1.2rem, 4vw, 3rem)",
              position: "relative",
              overflow: "hidden",
              background: "#002A1E",
              backgroundImage:
                "radial-gradient(ellipse 70% 80% at 100% 0%, rgba(201,160,61,0.08) 0%,transparent 50%), radial-gradient(ellipse 60% 60% at 0% 100%, rgba(0,108,82,0.15) 0%,transparent 50%)",
              transition: "transform 0.25s",
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; }}
          >
            <div
              style={{
                position: "absolute",
                top: "2rem",
                right: "2rem",
                opacity: 0.07,
                color: "#fff",
                pointerEvents: "none",
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 90 }}>
                construction
              </span>
            </div>

            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                borderRadius: 100,
                padding: "4px 12px",
                fontSize: "0.58rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                marginBottom: "1.5rem",
                background: "rgba(201,160,61,0.15)",
                border: "1px solid rgba(201,160,61,0.25)",
                color: GOLD_MID,
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 12 }}>
                build
              </span>
              Boîte à outils
            </div>

            <h3
              style={{
                fontFamily: "'Sora', sans-serif",
                fontSize: "1.6rem",
                fontWeight: 800,
                lineHeight: 1.2,
                letterSpacing: "-0.03em",
                marginBottom: 12,
                color: "#fff",
              }}
            >
              Outils d'Évaluation &
              <br />
              Frameworks Méthodologiques
            </h3>

            <p
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "0.88rem",
                lineHeight: 1.75,
                maxWidth: 400,
                marginBottom: "2rem",
                color: "rgba(255,255,255,0.82)",
              }}
            >
              Téléchargez nos guides pratiques, fiches méthodologiques et
              utilisez nos frameworks open-source pour vos propres analyses
              de politiques publiques.
            </p>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button
                type="button"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "0 22px",
                  height: 44,
                  borderRadius: 100,
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: "0.82rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "all 0.2s",
                  border: "none",
                  background: "#fff",
                  color: "#00402F",
                  whiteSpace: "nowrap",
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = "#EBF8F4";
                  e.currentTarget.style.boxShadow = "0 6px 20px rgba(255,255,255,0.15)";
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = "#fff";
                  e.currentTarget.style.boxShadow = "none";
                }}
                onClick={() => setToolboxOpen(true)}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 17 }}>
                  download
                </span>
                Accéder à la boîte à outils
              </button>
            </div>
          </div>

          <div
            className="resources-card resources-card-light"
            style={{
              borderRadius: 24,
              padding: "clamp(1.2rem, 4vw, 3rem)",
              position: "relative",
              overflow: "hidden",
              background: "#EBF8F4",
              border: "1px solid #DFE8E5",
              transition: "transform 0.25s",
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; }}
          >
            <div
              style={{
                position: "absolute",
                top: "2rem",
                right: "2rem",
                opacity: 0.07,
                color: GREEN,
                pointerEvents: "none",
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 90 }}>
                school
              </span>
            </div>

            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                borderRadius: 100,
                padding: "4px 12px",
                fontSize: "0.58rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                marginBottom: "1.5rem",
                background: "#fff",
                border: "1px solid #DFE8E5",
                color: GREEN,
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 12 }}>
                play_circle
              </span>
              E-Learning
            </div>

            <h3
              style={{
                fontFamily: "'Sora', sans-serif",
                fontSize: "1.6rem",
                fontWeight: 800,
                lineHeight: 1.2,
                letterSpacing: "-0.03em",
                marginBottom: 12,
                color: "#0D1F1A",
              }}
            >
              Académie de
              <br />
              l'Observatoire
            </h3>

            <p
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "0.88rem",
                lineHeight: 1.75,
                maxWidth: 400,
                marginBottom: "2rem",
                color: "#2e4a42",
              }}
            >
              Formez-vous gratuitement aux techniques d'évaluation d'impact et
              de data-visualisation grâce à nos modules de e-learning
              certifiants.
            </p>

            <Link
              to="/e-learning"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "0 22px",
                height: 44,
                borderRadius: 100,
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "0.82rem",
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.2s",
                border: "none",
                background: "#002A1E",
                color: "#fff",
                whiteSpace: "nowrap",
                textDecoration: "none",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = "#006C52";
                e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,64,47,0.25)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = "#002A1E";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 17 }}>
                auto_stories
              </span>
              S'inscrire aux cours
            </Link>
          </div>
        </div>
        <style>{`
          @media (max-width: 900px) {
            .resources-cards-grid { gap: 14px !important; margin-top: 1.6rem !important; }
          }
          @media (max-width: 640px) {
            .resources-card h3 { font-size: 1.25rem !important; }
            .resources-card p { font-size: 0.74rem !important; line-height: 1.65 !important; }
            .resources-card button,
            .resources-card a[href="/e-learning"] { width: 100%; justify-content: center; }
          }
          .resources-toolbox-modal {
            position: fixed;
            inset: 0;
            z-index: 2000;
            display: flex;
            align-items: flex-start;
            justify-content: center;
            padding: 1.25rem;
            overflow-y: auto;
          }
          .resources-toolbox-backdrop {
            position: absolute;
            inset: 0;
            background: rgba(13, 31, 26, 0.55);
            border: none;
            cursor: pointer;
          }
          .resources-toolbox-panel {
            position: relative;
            z-index: 1;
            margin-top: min(8vh, 4rem);
            width: 100%;
            max-width: 440px;
            background: #fff;
            border-radius: 20px;
            box-shadow: 0 24px 80px rgba(0, 0, 0, 0.22);
            border: 1px solid #dfe8e5;
            padding: 1.35rem 1.25rem 1.25rem;
          }
          .resources-toolbox-panel h3 {
            margin: 0 0 0.35rem;
            font-family: 'Sora', sans-serif;
            font-size: 1.15rem;
            font-weight: 800;
            color: #0d1f1a;
            letter-spacing: -0.02em;
          }
          .resources-toolbox-panel p {
            margin: 0 0 1rem;
            font-family: 'DM Sans', sans-serif;
            font-size: 0.82rem;
            color: #2e4a42;
            line-height: 1.55;
          }
          .resources-toolbox-close {
            position: absolute;
            top: 0.65rem;
            right: 0.65rem;
            width: 36px;
            height: 36px;
            border-radius: 10px;
            border: none;
            background: #f0f5f3;
            color: #0d1f1a;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: background 0.15s;
          }
          .resources-toolbox-close:hover { background: #e2ebe8; }
          .resources-toolbox-list { display: flex; flex-direction: column; gap: 6px; }
          .resources-toolbox-link {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 12px 12px;
            border-radius: 12px;
            text-decoration: none;
            color: #0d1f1a;
            font-family: 'DM Sans', sans-serif;
            font-size: 0.86rem;
            font-weight: 600;
            border: 1px solid #e8f0ed;
            background: #fafcfb;
            transition: background 0.15s, border-color 0.15s;
          }
          .resources-toolbox-link:hover {
            background: #ebf8f4;
            border-color: #c9e5da;
          }
          .resources-toolbox-link .mat { font-size: 20px; color: #006c52; flex-shrink: 0; }
        `}</style>

        {toolboxOpen ? (
          <div className="resources-toolbox-modal" role="presentation">
            <button
              type="button"
              className="resources-toolbox-backdrop"
              aria-label="Fermer la boîte à outils"
              onClick={closeToolbox}
            />
            <div
              className="resources-toolbox-panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby={toolboxTitleId}
            >
              <button
                type="button"
                className="resources-toolbox-close"
                aria-label="Fermer"
                onClick={closeToolbox}
              >
                <span className="material-symbols-outlined mat" style={{ fontSize: 20 }}>
                  close
                </span>
              </button>
              <h3 id={toolboxTitleId}>Boîte à outils</h3>
              <p>Choisissez un outil pour ouvrir la page correspondante.</p>
              <div className="resources-toolbox-list">
                {TOOLBOX_LINKS.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="resources-toolbox-link"
                    onClick={closeToolbox}
                  >
                    <span className="material-symbols-outlined mat">{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
