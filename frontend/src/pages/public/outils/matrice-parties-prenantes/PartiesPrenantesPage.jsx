import React, { useState, useEffect, useRef, useCallback, useLayoutEffect, useMemo } from "react";
import {
  useObsStakeholderMatrix,
  useObsStakeholdersNavigation,
} from "./useObsStakeholders";
import {
  Users,
  ChevronDown,
  Target,
  Info,
  BookOpen,
  Layers,
  Shield,
  Globe,
  ArrowRight,
  MousePointer2,
  Zap,
  Activity,
  ChevronRight,
  X
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// DATA
// ─────────────────────────────────────────────────────────────────────────────

const ACTOR_DESCRIPTIONS = {
  SCG: "Secrétariat Général du Gouvernement",
  MICEPP: "Ministère de l'Investissement, de la Convergence et de l'Évaluation des Politiques Publiques",
  MI: "Ministère de l'Intérieur",
  CRI: "Centres Régionaux d'Investissement",
  AMDIE: "Agence Marocaine de Développement des Investissements et des Exportations",
  MEF: "Ministère de l'Économie et des Finances",
  MIC: "Ministère de l'Industrie et du Commerce",
  MTAESS: "Ministère du Tourisme, de l'Artisanat et de l'Économie Sociale et Solidaire",
  MTEDD: "Ministère de la Transition Énergétique et du Développement Durable",
  MASEN: "Moroccan Agency for Sustainable Energy",
  ONEE: "Office National de l'Électricité et de l'Eau Potable",
  BM: "Banque Mondiale",
  MTL: "Ministère du Transport et de la Logistique",
  MIEPEEC: "Ministère de l'Inclusion Économique, de la Petite Entreprise, de l'Emploi et des Compétences",
  Tamwilcom: "Société Nationale de Garantie et du Financement de l'Entreprise",
  FM6I: "Fonds Mohammed VI pour l'Investissement",
  BAM: "Bank Al-Maghrib",
  MEE: "Ministère de l'Équipement et de l'Eau",
  MTNRA: "Ministère de la Transition Numérique et de la Réforme de l'Administration",
  MAPMDREF: "Ministère de l'Agriculture, de la Pêche Maritime, du Développement Rural et des Eaux et Forêts",
  DGSSI: "Direction Générale de la Sécurité des Systèmes d'Information",
  AMDL: "Agence Marocaine de Développement de la Logistique",
  PortNet: "Guichet Unique National des Procédures du Commerce Extérieur",
  MATUHLPV: "Ministère de l'Aménagement du Territoire National, de l'Urbanisme, de l'Habitat et de la Politique de la Ville",
  CGEM: "Confédération Générale des Entreprises du Maroc",
  OCDE: "Organisation de Coopération et de Développement Économiques",
  "Maroc PME": "Agence Nationale pour la Promotion de la Petite et Moyenne Entreprise",
  ONCF: "Office National des Chemins de Fer",
  ONDA: "Office National Des Aéroports",
  OFPPT: "Office de la Formation Professionnelle et de la Promotion du Travail",
  ANAPEC: "Agence Nationale de Promotion de l'Emploi et des Compétences",
  MESRSI: "Ministère de l'Enseignement Supérieur, de la Recherche Scientifique et de l'Innovation",
  ADD: "Agence de Développement du Digital",
  ANRT: "Agence Nationale de Réglementation des Télécommunications",
  APEBI: "Fédération des Technologies de l'Information, des Télécommunications et de l'Offshoring",
  AMEE: "Agence Marocaine pour l'Efficacité Énergétique",
  ABH: "Agence de Bassin Hydrologique",
  ONCA: "Office National du Conseil Agricole",
  ADA: "Agence de Développement Agricole",
  INRA: "Institut National de la Recherche Agronomique",
  ONSSA: "Office National de Sécurité Sanitaire des Produits Alimentaires",
  ORMVA: "Office Régional de Mise en Valeur Agricole",
  ONE: "Office National de l'Électricité",
};

const CHART_GUIDE = {
  title: "Comment interpréter cette visualisation",
  steps: [
    { icon: Target, label: "Centre", desc: "La politique publique sélectionnée — cœur stratégique de l'analyse" },
    { icon: Shield, label: "Cocréer", desc: "Développer et mettre en œuvre conjointement avec la partie prenante." },
    { icon: Layers, label: "Concerter", desc: "Obtenir l’appui, la validation ou la participation ou l’engagement de la partie à faire quelque chose pour réaliser les objectifs de la politique." },
    { icon: Users, label: "Consulter", desc: "Demander ou confirmer des informations, collecter les perspectives de la partie." },
    { icon: Globe, label: "Informer", desc: "Partager des informations sur les choix effectués ou les activités, etc." },
  ]
};

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS & MATH
// ─────────────────────────────────────────────────────────────────────────────

const VIEWBOX_W = 800;
const VIEWBOX_H = 800;
const CX = VIEWBOX_W / 2;
const CY = VIEWBOX_H / 2;

const R0 = 80;   // central core
const R1 = 165;  // ring 1
const R2 = 245;  // ring 2
const R3 = 325;  // ring 3
const R4 = 390;  // ring 4
const GAP_DEG = 1.5;

const RING_COLORS = {
  center: "#0f172a",
  ring1: "#1e40af",
  ring2: "#3b82f6",
  ring3: "#93c5fd",
  ring4: "#f1f5f9",
};

const RING_META = {
  1: { label: "Cocréer", desc: "Développer et mettre en œuvre conjointement.", color: "#1e40af" },
  2: { label: "Concerter", desc: "Obtenir l’appui / la validation / la participation.", color: "#3b82f6" },
  3: { label: "Consulter", desc: "Demander / confirmer, collecter les perspectives.", color: "#93c5fd" },
  4: { label: "Informer", desc: "Partager des informations sur les choix / activités.", color: "#cbd5e1" },
};

function toCart(r, deg) {
  const a = (deg - 90) * (Math.PI / 180);
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)];
}

function arcPath(rInner, rOuter, startDeg, endDeg) {
  const [x1s, y1s] = toCart(rInner, startDeg);
  const [x1e, y1e] = toCart(rInner, endDeg);
  const [x2s, y2s] = toCart(rOuter, startDeg);
  const [x2e, y2e] = toCart(rOuter, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${x1s},${y1s} A ${rInner},${rInner} 0 ${large},1 ${x1e},${y1e} L ${x2e},${y2e} A ${rOuter},${rOuter} 0 ${large},0 ${x2s},${y2s} Z`;
}

function textArcPath(r, startDeg, endDeg) {
  const [xs, ys] = toCart(r, startDeg);
  const [xe, ye] = toCart(r, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  // If the arc is too long (approaching 360), textPath might behave weirdly.
  // But for stakeholder segments, it's usually small.
  return `M ${xs},${ys} A ${r},${r} 0 ${large},1 ${xe},${ye}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

function Tooltip({ visible, x, y, title, subtitle, description }) {
  if (!visible) return null;

  return (
    <div
      className="actor-tooltip"
      style={{
        left: x + 15,
        top: y - 10,
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(8px)'
      }}
    >
      <div className="tooltip-header">
        <span className="tooltip-title">{title}</span>
        <span className="tooltip-subtitle">{subtitle}</span>
      </div>
      {description && (
        <p className="tooltip-desc">{description}</p>
      )}
    </div>
  );
}

function StakeholderRing({ items, rInner, rOuter, fill, textFill, fontSize, ringIndex, hoveredRing, setHoveredRing, onActorHover }) {
  if (!items || items.length === 0) return null;
  const segSize = 360 / items.length;
  const isHovered = hoveredRing === ringIndex;
  const isDimmed = hoveredRing !== null && hoveredRing !== ringIndex;

  return (
    <g
      onMouseEnter={() => setHoveredRing(ringIndex)}
      onMouseLeave={() => setHoveredRing(null)}
      style={{ cursor: "pointer" }}
    >
      {items.map((name, i) => {
        const start = i * segSize + GAP_DEG / 2;
        const end = (i + 1) * segSize - GAP_DEG / 2;
        const midR = (rInner + rOuter) / 2;
        const pathId = `tpath-${ringIndex}-${i}`;

        return (
          <g key={i}>
            <path
              d={arcPath(rInner, rOuter, start, end)}
              fill={fill}
              stroke="#fff"
              strokeWidth={isHovered ? 2.5 : 1.5}
              className="arc-segment"
              style={{
                filter: isHovered ? "brightness(1.08) drop-shadow(0 4px 12px rgba(0,0,0,0.15))" : "none",
                opacity: isDimmed ? 0.35 : 1,
                transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)"
              }}
              onMouseEnter={(e) => onActorHover && onActorHover(e, name, ringIndex)}
              onMouseMove={(e) => onActorHover && onActorHover(e, name, ringIndex)}
              onMouseLeave={() => onActorHover && onActorHover(null)}
            />
            <path
              id={pathId}
              d={textArcPath(midR, start, end)}
              fill="none"
              stroke="none"
            />
            <text
              fontSize={fontSize}
              fontWeight="600"
              fill={textFill}
              pointerEvents="none"
              style={{
                opacity: isDimmed ? 0.2 : (isHovered || hoveredRing === null ? 1 : 0.4),
                transition: "opacity 0.4s ease"
              }}
            >
              <textPath
                href={`#${pathId}`}
                startOffset="50%"
                textAnchor="middle"
                dominantBaseline="middle"
              >
                {name}
              </textPath>
            </text>
          </g>
        );
      })}
    </g>
  );
}

function LegendItem({ color, label, sublabel, count, isActive, onClick, index }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100 + index * 80);
    return () => clearTimeout(timer);
  }, [index]);

  return (
    <button
      className={`legend-item ${isActive ? 'legend-item--active' : ''} ${isVisible ? 'legend-item--visible' : ''}`}
      onClick={onClick}
      style={{ border: 'none', background: 'none', cursor: 'pointer', width: '100%', textAlign: 'left' }}
    >
      <div className="legend-row-flex">
        <div className="legend-box-wrapper">
          <div className="legend-box" style={{ background: color }} />
          {isActive && <div className="legend-pulse" style={{ background: color }} />}
        </div>
        <div className="legend-text">
          <span className="legend-label">{label}</span>
          <span className="legend-sublabel">{sublabel}</span>
        </div>
        {count !== undefined && (
          <span className="legend-count" style={{
            background: isActive ? color : '#f1f5f9',
            color: isActive ? '#fff' : '#64748b'
          }}>
            {count}
          </span>
        )}
      </div>
    </button>
  );
}

function ChartGuide({ data }) {
  return (
    <div className="chart-guide chart-guide--static">
      <div className="chart-guide__header">
        <div className="chart-guide__icon">
          <BookOpen size={18} />
        </div>
        <h3 className="chart-guide__title">{data.title}</h3>
      </div>

      <div className="chart-guide__content">
        {data.intro ? (
          <div className="chart-guide__intro">
            <p>{data.intro}</p>
          </div>
        ) : null}

        <div className="guide-steps">
          {data.steps.map((step, i) => (
            <div key={step.label || i} className="guide-step">
              <div className="guide-step__icon">
                {step.icon ? <step.icon size={14} /> : <Target size={14} />}
              </div>
              <div className="guide-step__text">
                <strong>{step.label}</strong>
                <span>{step.desc || step.description}</span>
              </div>
            </div>
          ))}
        </div>
        {data.tip ? (
          <div className="chart-guide__tip">
            <MousePointer2 size={14} />
            <span>{data.tip}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

const EMPTY_POLICY = {
  label: "—",
  primarie: [],
  secondaire: [],
  tertiaire: [],
  outer: [],
};

export default function PartiesPrenantesPage() {
  const { data: navData, loading: navLoading, error: navError } = useObsStakeholdersNavigation();

  const domainOptions = useMemo(() => navData?.domains || [], [navData]);
  const [selectedDomainId, setSelectedDomainId] = useState("");
  const selectedDomain = useMemo(
    () => domainOptions.find((d) => String(d.id) === String(selectedDomainId)) || null,
    [domainOptions, selectedDomainId],
  );
  const policyOptions = useMemo(() => selectedDomain?.policies || [], [selectedDomain]);

  const [selectedPolicyId, setSelectedPolicyId] = useState("");
  const { matrix, loading: matrixLoading, error: matrixError } = useObsStakeholderMatrix(
    selectedPolicyId || null,
  );

  const actorDescriptions = useMemo(
    () => ({ ...ACTOR_DESCRIPTIONS, ...(matrix?.actorDescriptions || {}) }),
    [matrix?.actorDescriptions],
  );

  const policy = useMemo(() => {
    if (!matrix) return EMPTY_POLICY;
    return {
      label: matrix.policyTitle || "—",
      primarie: matrix.primarie || [],
      secondaire: matrix.secondaire || [],
      tertiaire: matrix.tertiaire || [],
      outer: matrix.outer || [],
    };
  }, [matrix]);

  const [hoveredRing, setHoveredRing] = useState(null);
  const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, name: '', ring: null });
  const svgRef = useRef(null);
  /** Incrémenté une fois que le conteneur du SVG a une taille réelle (corrige affichage tronqué après navigation SPA). */
  const [chartMountKey, setChartMountKey] = useState(0);
  const chartSizedRef = useRef(false);

  const config = navData?.config || {};
  const interventionLevels = config.interventionLevels?.levels || [];
  const legendTitle = config.interventionLevels?.title || "Niveaux d'intervention";
  const chartGuideData = {
    title: config.interpretation?.title || CHART_GUIDE.title,
    intro: config.interpretation?.intro,
    tip: config.interpretation?.tip,
    steps:
      config.interpretation?.steps?.map((step, index) => ({
        ...CHART_GUIDE.steps[index],
        label: step.label,
        desc: step.description,
        description: step.description,
      })) || CHART_GUIDE.steps,
  };
  const legendRingColors = [RING_COLORS.center, RING_COLORS.ring1, RING_COLORS.ring2, RING_COLORS.ring3, RING_COLORS.ring4];
  const pageLoading = navLoading && !navData;
  const showEmptyNav = !navLoading && !navError && domainOptions.length === 0;
  const chartLoading = Boolean(selectedPolicyId) && matrixLoading && !matrix;

  useEffect(() => {
    if (!navData) return;
    const fallbackDomain = navData.defaultDomainId || domainOptions[0]?.id || "";
    setSelectedDomainId((prev) =>
      prev && domainOptions.some((d) => String(d.id) === String(prev))
        ? String(prev)
        : fallbackDomain
          ? String(fallbackDomain)
          : "",
    );
  }, [navData, domainOptions]);

  useEffect(() => {
    const first = policyOptions[0]?.id;
    const preferred =
      navData?.defaultPolicyId != null &&
      policyOptions.some((p) => String(p.id) === String(navData.defaultPolicyId))
        ? navData.defaultPolicyId
        : first;
    setSelectedPolicyId((prev) => {
      if (prev && policyOptions.some((p) => String(p.id) === String(prev))) return String(prev);
      return preferred != null && preferred !== "" ? String(preferred) : "";
    });
  }, [policyOptions, navData?.defaultPolicyId]);

  useEffect(() => {
    setHoveredRing(null);
    setTooltip((prev) => ({ ...prev, visible: false }));
  }, [selectedPolicyId, selectedDomainId]);

  useLayoutEffect(() => {
    chartSizedRef.current = false;
    const el = svgRef.current;
    if (!el) return undefined;

    const tryMarkSized = () => {
      if (chartSizedRef.current) return;
      const r = el.getBoundingClientRect();
      if (r.width >= 48 && r.height >= 48) {
        chartSizedRef.current = true;
        setChartMountKey((k) => k + 1);
      }
    };

    tryMarkSized();
    const raf = requestAnimationFrame(() => {
      tryMarkSized();
      requestAnimationFrame(tryMarkSized);
    });

    let ro;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        tryMarkSized();
      });
      ro.observe(el);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [selectedPolicyId]);

  const handleDomainChange = (e) => {
    setSelectedDomainId(e.target.value);
  };

  const handlePolicyChange = (e) => {
    setSelectedPolicyId(e.target.value);
  };

  const handleActorHover = useCallback((e, name, ringIndex) => {
    if (!e) {
      setTooltip(prev => ({ ...prev, visible: false }));
      return;
    }

    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;

    setTooltip({
      visible: true,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      name,
      ring: ringIndex,
      description: actorDescriptions[name] || null
    });
  }, [actorDescriptions]);

  const ringCounts = {
    1: policy.primarie.length,
    2: policy.secondaire.length,
    3: policy.tertiaire.length,
    4: policy.outer.length,
  };

  return (
    <div className="pp-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');
        
        * { box-sizing: border-box; margin: 0; padding: 0; }
        
        .pp-page {
          background: #f8fafc;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          min-height: 100vh;
          color: #0f172a;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        /* ── HERO ── */
        .pp-hero {
          background: 
            radial-gradient(ellipse 80% 60% at 20% 30%, rgba(0, 163, 129, 0.18) 0%, transparent 55%),
            radial-gradient(ellipse 50% 40% at 85% 75%, rgba(66, 149, 126, 0.12) 0%, transparent 50%),
            linear-gradient(165deg, #041814 0%, #052920 30%, #083529 70%, #0a3d2e 100%);
          padding: 80px 48px 72px;
          position: relative;
          overflow: hidden;
          border-bottom: 1px solid rgba(255,255,255,0.05);
        }
        

        
        .pp-hero-glow {
          position: absolute;
          top: -50%;
          right: -20%;
          width: 600px;
          height: 600px;
          background: radial-gradient(circle, rgba(74, 222, 128, 0.06) 0%, transparent 70%);
          pointer-events: none;
        }

        .hero-inner { 
          position: relative; 
          z-index: 1; 
          max-width: 760px; 
          margin: 0 auto;
          text-align: center;
          animation: heroFadeIn 0.8s ease-out;
        }
        
        @keyframes heroFadeIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .hero-title {
          font-family: 'Sora', sans-serif;
          font-size: 48px; 
          font-weight: 800;
          color: #f8fafc; 
          line-height: 1.1; 
          letter-spacing: -0.03em;
          margin: 0 0 20px;
        }
        
        .hero-desc {
          font-size: 17px; 
          color: rgba(248,250,252,0.55);
          line-height: 1.7; 
          max-width: 580px; 
          margin: 0 auto;
          font-weight: 400;
        }

        /* ── PAGE BODY ── */
        .page-body { 
          max-width: 1320px; 
          margin: 0 auto; 
          padding: 40px 32px 80px; 
        }

        /* ── BREADCRUMB ── */
        .breadcrumb {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 32px;
          font-size: 12px;
          color: #94a3b8;
          animation: slideUp 0.5s ease-out 0.5s both;
        }
        .breadcrumb span { color: #94a3b8; transition: color 0.2s; }
        .breadcrumb span:hover { color: #64748b; cursor: pointer; }
        .breadcrumb strong { 
          color: #0f172a; 
          font-weight: 600; 
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .breadcrumb-separator {
          color: #cbd5e1;
          display: flex;
          align-items: center;
        }

        /* ── MAIN GRID ── */
        .main-grid {
          display: grid;
          grid-template-columns: 1fr 340px;
          gap: 28px;
          align-items: stretch;
          animation: ppMainFade 0.45s ease-out 0.2s both;
        }

        @keyframes ppMainFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        /* Colonne principale : carte diagramme */
        .pp-left-col {
          display: block;
          min-width: 0;
          min-height: 100%;
        }

        .sidebar {
          display: flex;
          flex-direction: column;
          gap: 16px;
          min-height: 100%;
        }

        /* ── CHART CARD ── */
        .chart-card {
          background: #fff; 
          border-radius: 24px; 
          border: 1px solid #e2e8f0;
          box-shadow: 
            0 1px 3px rgba(0,0,0,0.03),
            0 4px 24px rgba(0,0,0,0.02),
            0 16px 48px rgba(0,0,0,0.02);
          overflow: hidden;
          min-height: min-content;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          transition: box-shadow 0.4s ease, transform 0.4s ease;
        }
        .chart-card:hover {
          box-shadow: 
            0 1px 3px rgba(0,0,0,0.03),
            0 8px 32px rgba(0,0,0,0.04),
            0 24px 64px rgba(0,0,0,0.03);
        }
        
        .card-header {
          display: flex;
          flex-direction: column;
          align-items: stretch;
          gap: 18px;
          padding: 28px 32px 24px;
          border-bottom: 1px solid #f1f5f9;
          flex-shrink: 0;
        }
        
        .selects-toolbar {
          display: flex;
          flex-direction: row;
          align-items: flex-end;
          flex-wrap: wrap;
          gap: 12px;
          align-self: flex-end;
          margin-left: auto;
        }
        .select-field {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        .select-field-label {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: #94a3b8;
          line-height: 1;
          padding-left: 2px;
          white-space: nowrap;
        }
        .select-field--domain .select-wrapper { width: 180px; }
        .select-field--policy .select-wrapper { width: min(300px, 28vw); min-width: 220px; }
        .select-field .select-wrapper { flex-shrink: 0; }
        .select-wrapper { 
          position: relative; 
        }
        .policy-select {
          width: 100%; 
          appearance: none;
          background: #fff; 
          border: 1.5px solid #e2e8f0; 
          border-radius: 12px;
          padding: 12px 44px 12px 18px; 
          font-size: 13px; 
          color: #0f172a; 
          font-weight: 500;
          cursor: pointer; 
          outline: none; 
          font-family: 'Inter', sans-serif;
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 1px 2px rgba(0,0,0,0.02);
        }
        .policy-select:hover { 
          border-color: #cbd5e1; 
          box-shadow: 0 2px 8px rgba(0,0,0,0.04);
        }
        .policy-select:focus { 
          border-color: #3b82f6; 
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.08), 0 2px 8px rgba(59, 130, 246, 0.08);
        }
        .select-chevron { 
          position: absolute; 
          right: 14px; 
          top: 50%; 
          transform: translateY(-50%); 
          color: #94a3b8; 
          pointer-events: none;
          transition: transform 0.3s ease;
        }
        .select-wrapper:focus-within .select-chevron {
          transform: translateY(-50%) rotate(180deg);
          color: #3b82f6;
        }
        
        .card-title-group { display: flex; align-items: center; gap: 16px; min-width: 0; }
        
        .card-icon-box {
          width: 48px;
          height: 48px;
          background: linear-gradient(135deg, #dbeafe 0%, #eff6ff 100%);
          border: 1px solid #bfdbfe;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 2px 8px rgba(59, 130, 246, 0.08);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        
        .card-icon-box:hover {
          transform: scale(1.05) rotate(-3deg);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
        }
        
        .card-title-group h2 { 
          font-family: 'Sora', sans-serif; 
          font-size: 19px; 
          font-weight: 700; 
          margin: 0;
          color: #0f172a;
          letter-spacing: -0.02em;
        }
        .card-title-group p { 
          font-size: 13px; 
          color: #94a3b8; 
          margin: 5px 0 0; 
          font-weight: 400;
        }

        .policy-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 14px;
          background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
          border: 1px solid #bbf7d0;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 600;
          color: #15803d;
          transition: all 0.2s ease;
        }
        
        .policy-badge:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(21, 128, 61, 0.1);
        }


        .chart-body {
          padding: 32px 32px 40px;
          position: relative;
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
          min-height: min-content;
        }

        /*
          Le <svg> reste dans le flux (pas position:absolute) pour que la hauteur suive
          le viewBox 1:1 — sinon le conteneur peut rester trop bas et rogner le disque.
        */
        .svg-container {
          position: relative;
          width: 100%;
          max-width: 760px;
          margin: 0 auto;
          flex-shrink: 0;
        }
        .chart-svg {
          width: 100%;
          height: auto;
          display: block;
          overflow: visible;
        }

        .arc-segment { 
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1); 
          cursor: pointer; 
        }
        .arc-segment:hover { 
          fill-opacity: 0.92; 
        }

        /* ── TOOLTIP ── */
        .actor-tooltip {
          position: absolute;
          z-index: 100;
          background: rgba(15, 23, 42, 0.95);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          padding: 14px 18px;
          max-width: 280px;
          pointer-events: none;
          box-shadow: 0 20px 40px rgba(0,0,0,0.2);
          transition: opacity 0.2s ease, transform 0.2s ease;
        }
        
        .tooltip-header {
          display: flex;
          flex-direction: column;
          gap: 4px;
          margin-bottom: 8px;
        }
        
        .tooltip-title {
          font-family: 'Sora', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #f8fafc;
        }
        
        .tooltip-subtitle {
          font-size: 11px;
          font-weight: 500;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        
        .tooltip-desc {
          font-size: 12px;
          color: #cbd5e1;
          line-height: 1.6;
          margin: 0;
          padding-top: 8px;
          border-top: 1px solid rgba(255,255,255,0.08);
        }

        /* ── LEGEND PANEL ── */
        .legend-panel {
          background: #fff;
          border-radius: 20px;
          border: 1px solid #e2e8f0;
          padding: 24px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.03), 0 4px 20px rgba(0,0,0,0.02);
          transition: box-shadow 0.3s ease;
        }
        
        .legend-panel:hover {
          box-shadow: 0 1px 3px rgba(0,0,0,0.03), 0 8px 30px rgba(0,0,0,0.04);
        }
        
        .legend-panel__title {
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .legend-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        
        .legend-item {
          padding: 12px 14px;
          border-radius: 12px;
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          opacity: 0;
          transform: translateX(-8px);
          position: relative;
          overflow: hidden;
        }
        
        .legend-item--visible {
          opacity: 1;
          transform: translateX(0);
        }
        
        .legend-item:hover {
          background: #f8fafc;
          transform: translateX(4px);
        }
        
        .legend-item--active {
          background: #f0f9ff !important;
          border: 1.5px solid #7dd3fc;
          box-shadow: 0 2px 8px rgba(125, 211, 252, 0.15);
        }
        
        .legend-item--active:hover {
          transform: translateX(2px);
        }
        
        .legend-row-flex {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        
        .legend-box-wrapper {
          position: relative;
          width: 14px;
          height: 14px;
        }
        
        .legend-box { 
          width: 14px; 
          height: 14px; 
          border-radius: 5px; 
          flex-shrink: 0;
          box-shadow: inset 0 0 0 1px rgba(0,0,0,0.06);
          position: relative;
          z-index: 1;
        }
        
        .legend-pulse {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 14px;
          height: 14px;
          border-radius: 5px;
          animation: pulse 2s ease-in-out infinite;
          z-index: 0;
        }
        
        @keyframes pulse {
          0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.4; }
          50% { transform: translate(-50%, -50%) scale(1.8); opacity: 0; }
        }
        
        .legend-text {
          display: flex;
          flex-direction: column;
          gap: 2px;
          flex: 1;
        }
        
        .legend-label {
          font-size: 13px;
          font-weight: 600;
          color: #0f172a;
          transition: color 0.2s;
        }
        
        .legend-sublabel {
          font-size: 11px;
          color: #94a3b8;
          font-weight: 400;
        }
        
        .legend-count {
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 700;
          padding: 3px 10px;
          border-radius: 6px;
          transition: all 0.3s ease;
          min-width: 28px;
          text-align: center;
        }

        /* ── CHART GUIDE (STATIC PREMIUM) ── */
        .chart-guide--static {
          background: linear-gradient(180deg, #fff 0%, #f8fafc 100%);
          border: 1px solid #e2e8f0;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 4px 15px -1px rgba(0, 0, 0, 0.05);
          margin-top: 24px;
        }
        .chart-guide__header {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 24px 28px;
          border-bottom: 1px solid rgba(226, 232, 240, 0.6);
        }
        .chart-guide__icon {
          flex-shrink: 0;
          width: 42px;
          height: 42px;
          border-radius: 12px;
          background: #eff6ff;
          color: #3b82f6;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: inset 0 2px 4px rgba(59, 130, 246, 0.06);
        }
        .chart-guide__title {
          font-family: 'Sora', sans-serif;
          font-size: 16px;
          font-weight: 800;
          line-height: 1.3;
          color: #0f172a;
          margin: 0;
          letter-spacing: -0.01em;
        }
        .chart-guide__content {
          padding: 28px;
        }
        .chart-guide__intro {
          font-size: 13px;
          color: #64748b;
          line-height: 1.6;
          margin-bottom: 24px;
        }
        .guide-steps {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .guide-step {
          display: flex;
          gap: 14px;
          padding: 10px;
          border-radius: 12px;
          transition: all 0.2s ease;
        }
        .guide-step:hover {
          background: rgba(59, 130, 246, 0.03);
          transform: translateX(4px);
        }
        .guide-step__icon {
          flex-shrink: 0;
          width: 28px;
          height: 28px;
          border-radius: 8px;
          background: #fff;
          border: 1px solid #e2e8f0;
          color: #64748b;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .guide-step__text {
          display: flex;
          flex-direction: column;
          gap: 1px;
        }
        .guide-step__text strong {
          font-size: 13px;
          color: #0f172a;
          font-weight: 700;
        }
        .guide-step__text span {
          font-size: 12px;
          color: #94a3b8;
          line-height: 1.4;
        }
        
        .chart-guide__tip {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 24px;
          padding: 16px;
          background: linear-gradient(135deg, #fefce8 0%, #fef9c3 100%);
          border: 1px solid #fef08a;
          border-radius: 12px;
          font-size: 11px;
          color: #854d0e;
          line-height: 1.4;
          font-weight: 500;
        }
        .chart-guide__tip svg { flex-shrink: 0; }

        /* ── TRANSITION ── */
        .fade-transition {
          opacity: ${chartLoading ? 0.45 : 1};
          transform: ${chartLoading ? 'scale(0.98) translateY(4px)' : 'scale(1) translateY(0)'};
          transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
          min-height: min-content;
        }

        /* ── RESPONSIVE ── */
        @media (max-width: 1024px) {
          .main-grid { grid-template-columns: 1fr; }
          .legend-panel { order: -1; }
        }
        
        @media (max-width: 768px) {
          .pp-hero { padding: 48px 24px; }
          .hero-title { font-size: 36px; }
          .hero-desc { font-size: 15px; }
          .page-body { padding: 24px 16px 60px; }
          .selects-toolbar {
            align-self: stretch;
            margin-left: 0;
            width: 100%;
          }
          .select-field--domain,
          .select-field--policy { flex: 1 1 160px; }
          .select-field--domain .select-wrapper,
          .select-field--policy .select-wrapper { width: 100% !important; min-width: 0; }
          .chart-body { padding: 20px; }
        }
      `}</style>

      {/* ── HERO ── */}
      <div className="pp-hero">
        <div className="pp-hero-glow" aria-hidden />
        <div className="hero-inner">

          <h1 className="hero-title">
            {(() => {
              const title = config.heroTitle || "Matrice des parties prenantes";
              if (!title.includes("\n")) return title;
              return title.split("\n").map((line, i, arr) => (
                <React.Fragment key={`${line}-${i}`}>
                  {line}
                  {i < arr.length - 1 ? <br /> : null}
                </React.Fragment>
              ));
            })()}
          </h1>
          <p className="hero-desc">
            {config.heroDescription ||
              "Visualisez l'écosystème institutionnel et le degré d'implication des acteurs clés dans la mise en œuvre des politiques publiques nationales."}
          </p>
        </div>
      </div>

      <div className="page-body">
        {pageLoading && (
          <p style={{ textAlign: "center", color: "#64748b", padding: "24px 0" }}>Chargement…</p>
        )}
        {navError && (
          <p style={{ textAlign: "center", color: "#b91c1c", padding: "24px 0" }}>
            Impossible de charger les domaines et politiques.
          </p>
        )}
        {showEmptyNav && (
          <p style={{ textAlign: "center", color: "#64748b", padding: "24px 0" }}>
            Aucune matrice parties prenantes publiée pour le moment.
          </p>
        )}

        {!pageLoading && !showEmptyNav && (
        <>
        {/* ── BREADCRUMB ── */}
        <nav className="breadcrumb" aria-label="Fil d'Ariane">
          <span>Accueil</span>
          <span className="breadcrumb-separator"><ChevronRight size={14} /></span>
          <span>Cartographie</span>
          <span className="breadcrumb-separator"><ChevronRight size={14} /></span>
          <strong>{policy.label}</strong>
        </nav>

        <div className="main-grid">
          {/* ── LEFT COLUMN ── */}
          <div className="pp-left-col">
            {/* ── CHART CARD ── */}
            <div className="chart-card">
            <div className="card-header">
              <div className="card-title-group">
                <div className="card-icon-box">
                  <Users size={22} color="#3b82f6" />
                </div>
                <div>
                  <h2>{config.chartTitle || "Cartographie des acteurs"}</h2>
                  <p>{config.chartDescription || "Analyse de l'écosystème institutionnel et engagement des acteurs"}</p>
                </div>
              </div>

              <div className="selects-toolbar">
                <div className="select-field select-field--domain">
                  <span className="select-field-label" id="pp-domain-label">Domaine</span>
                  <div className="select-wrapper">
                    <select
                      className="policy-select"
                      value={selectedDomainId}
                      onChange={handleDomainChange}
                      aria-labelledby="pp-domain-label"
                    >
                      {domainOptions.map((d) => (
                        <option key={String(d.id)} value={String(d.id)}>{d.label}</option>
                      ))}
                    </select>
                    <ChevronDown className="select-chevron" size={16} />
                  </div>
                </div>
                <div className="select-field select-field--policy">
                  <span className="select-field-label" id="pp-policy-label">Politique publique</span>
                  <div className="select-wrapper">
                    <select
                      className="policy-select"
                      value={selectedPolicyId}
                      onChange={handlePolicyChange}
                      disabled={!selectedDomainId || policyOptions.length === 0}
                      aria-labelledby="pp-policy-label"
                    >
                      <option value="">
                        {!selectedDomainId
                          ? "— Choisir un domaine d'abord —"
                          : policyOptions.length
                            ? "— Choisir une politique —"
                            : "— Aucune politique —"}
                      </option>
                      {policyOptions.map((p) => (
                        <option key={String(p.id)} value={String(p.id)}>{p.title}</option>
                      ))}
                    </select>
                    <ChevronDown className="select-chevron" size={16} />
                  </div>
                </div>
              </div>
            </div>

            <div className="chart-body">
              {matrixError && (
                <p style={{ textAlign: "center", color: "#b91c1c", marginBottom: 16 }}>
                  Impossible de charger la cartographie pour cette politique.
                </p>
              )}
              {chartLoading && (
                <p style={{ textAlign: "center", color: "#64748b", marginBottom: 16 }}>Chargement de la cartographie…</p>
              )}
              <div className={`fade-transition`}>
                <div className="svg-container" ref={svgRef} style={{ position: 'relative' }}>
                  <svg
                    key={chartMountKey}
                    viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
                    className="chart-svg"
                    preserveAspectRatio="xMidYMid meet"
                    role="img"
                    aria-label={`Cartographie des parties prenantes pour ${policy.label}`}
                  >
                    <title>Cartographie des parties prenantes - {policy.label}</title>

                    {/* Outer Ring — Part 4 */}
                    <StakeholderRing
                      items={policy.outer}
                      rInner={R3} rOuter={R4}
                      fill={RING_COLORS.ring4}
                      textFill="#475569"
                      fontSize={9}
                      ringIndex={4}
                      hoveredRing={hoveredRing}
                      setHoveredRing={setHoveredRing}
                      onActorHover={handleActorHover}
                    />

                    {/* Ring 3 — Part 3 */}
                    <StakeholderRing
                      items={policy.tertiaire}
                      rInner={R2} rOuter={R3}
                      fill={RING_COLORS.ring3}
                      textFill="#1e3a8a"
                      fontSize={10}
                      ringIndex={3}
                      hoveredRing={hoveredRing}
                      setHoveredRing={setHoveredRing}
                      onActorHover={handleActorHover}
                    />

                    {/* Ring 2 — Part 2 */}
                    <StakeholderRing
                      items={policy.secondaire}
                      rInner={R1} rOuter={R2}
                      fill={RING_COLORS.ring2}
                      textFill="#fff"
                      fontSize={10}
                      ringIndex={2}
                      hoveredRing={hoveredRing}
                      setHoveredRing={setHoveredRing}
                      onActorHover={handleActorHover}
                    />

                    {/* Ring 1 — Part 1 */}
                    <StakeholderRing
                      items={policy.primarie}
                      rInner={R0} rOuter={R1}
                      fill={RING_COLORS.ring1}
                      textFill="#fff"
                      fontSize={11}
                      ringIndex={1}
                      hoveredRing={hoveredRing}
                      setHoveredRing={setHoveredRing}
                      onActorHover={handleActorHover}
                    />

                    {/* Center Circle */}
                    <g style={{ cursor: 'default' }}>
                      <circle
                        cx={CX}
                        cy={CY}
                        r={R0}
                        fill={RING_COLORS.center}
                        className="center-core"
                        style={{ filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.2))' }}
                      />
                      {/* Improved Center Text Wrapping Logic */}
                      {(() => {
                        const words = policy.label.split(' ');
                        if (words.length >= 3) {
                          // For 3+ words, always use 2 or 3 lines
                          const line1 = words.slice(0, Math.ceil(words.length / 2)).join(' ');
                          const line2 = words.slice(Math.ceil(words.length / 2)).join(' ');
                          return (
                            <>
                              <text x={CX} y={CY - 10} textAnchor="middle" dominantBaseline="middle" fontSize={12} fontWeight="800" fill="#fff">
                                {line1}
                              </text>
                              <text x={CX} y={CY + 10} textAnchor="middle" dominantBaseline="middle" fontSize={12} fontWeight="800" fill="#fff">
                                {line2}
                              </text>
                            </>
                          );
                        }
                        return (
                          <text x={CX} y={CY} textAnchor="middle" dominantBaseline="middle" fontSize={14} fontWeight="800" fill="#fff">
                            {policy.label}
                          </text>
                        );
                      })()}
                    </g>

                    <circle cx={CX} cy={CY} r={R4} fill="none" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4 4" opacity="0.3" />
                    <circle cx={CX} cy={CY} r={R3} fill="none" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4 4" opacity="0.3" />
                    <circle cx={CX} cy={CY} r={R2} fill="none" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4 4" opacity="0.3" />
                    <circle cx={CX} cy={CY} r={R1} fill="none" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4 4" opacity="0.3" />
                  </svg>
                  <Tooltip
                    visible={tooltip.visible}
                    x={tooltip.x}
                    y={tooltip.y}
                    title={tooltip.name}
                    subtitle={tooltip.ring ? RING_META[tooltip.ring]?.label : ''}
                    description={tooltip.description}
                  />
                </div>
              </div>
            </div>
          </div>
          </div>

          {/* ── SIDEBAR ── */}
          <div className="sidebar">
            {/* Legend Panel */}
            <div className="legend-panel">
              <div className="legend-panel__title">
                <Info size={18} color="#3b82f6" />
                {legendTitle}
              </div>
              <div className="legend-list">
                {(interventionLevels.length ? interventionLevels : [
                  { id: "center", label: "Politique publique", sublabel: "Objet d'analyse" },
                  { id: "1", label: "Cocréer", sublabel: "Partenariat direct" },
                  { id: "2", label: "Concerter", sublabel: "Consultation active" },
                  { id: "3", label: "Consulter", sublabel: "Collecte d'informations" },
                  { id: "4", label: "Informer", sublabel: "Information unilatérale" },
                ]).map((level, index) => {
                  const ringIndex = level.id === "center" ? null : Number(level.id);
                  const color = legendRingColors[index] || RING_COLORS.ring4;
                  return (
                    <LegendItem
                      key={level.id || index}
                      color={color}
                      label={level.label}
                      sublabel={level.sublabel}
                      count={ringIndex ? ringCounts[ringIndex] : undefined}
                      isActive={ringIndex ? hoveredRing === ringIndex : hoveredRing === null}
                      onClick={() => setHoveredRing(ringIndex)}
                      index={index}
                    />
                  );
                })}
              </div>
            </div>

            {/* Chart Guide */}
            <ChartGuide data={chartGuideData} />
          </div>
        </div>
        </>
        )}

      </div>
    </div>
  );
}