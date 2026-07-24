import { useCallback, useRef, useState } from "react";

const VIEWBOX = 800;
const CX = VIEWBOX / 2;
const CY = VIEWBOX / 2;
const R0 = 80;
const R1 = 165;
const R2 = 245;
const R3 = 325;
const R4 = 390;
const GAP_DEG = 1.5;

const RING_COLORS = {
  center: "#0f172a",
  ring1: "#1e40af",
  ring2: "#3b82f6",
  ring3: "#93c5fd",
  ring4: "#f1f5f9",
};

const RING_META = {
  1: { label: "Cocréer" },
  2: { label: "Concerter" },
  3: { label: "Consulter" },
  4: { label: "Informer" },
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
  return `M ${xs},${ys} A ${r},${r} 0 ${large},1 ${xe},${ye}`;
}

function StakeholderRing({
  items,
  rInner,
  rOuter,
  fill,
  textFill,
  fontSize,
  ringIndex,
  hoveredRing,
  setHoveredRing,
  onActorHover,
  onActorSelect,
  selectedActor,
}) {
  if (!items?.length) return null;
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
        const pathId = `stake-preview-${ringIndex}-${i}`;
        const isSelected = selectedActor?.name === name && selectedActor?.ring === ringIndex;

        return (
          <g key={`${ringIndex}-${name}-${i}`}>
            <path
              d={arcPath(rInner, rOuter, start, end)}
              fill={fill}
              stroke={isSelected ? "#0f766e" : "#fff"}
              strokeWidth={isSelected ? 2.5 : isHovered ? 2.5 : 1.5}
              style={{
                opacity: isDimmed ? 0.35 : 1,
                transition: "opacity 0.25s ease",
              }}
              onMouseEnter={(e) => onActorHover?.(e, name, ringIndex)}
              onMouseMove={(e) => onActorHover?.(e, name, ringIndex)}
              onMouseLeave={() => onActorHover?.(null)}
              onClick={(e) => onActorSelect?.(e, name, ringIndex)}
            />
            <path id={pathId} d={textArcPath(midR, start, end)} fill="none" stroke="none" />
            <text
              fontSize={fontSize}
              fontWeight="600"
              fill={textFill}
              pointerEvents="none"
              style={{ opacity: isDimmed ? 0.2 : 1, transition: "opacity 0.25s ease" }}
            >
              <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle" dominantBaseline="middle">
                {name}
              </textPath>
            </text>
          </g>
        );
      })}
    </g>
  );
}

function CenterLabel({ label }) {
  const words = String(label || "").split(" ").filter(Boolean);
  if (words.length >= 3) {
    const line1 = words.slice(0, Math.ceil(words.length / 2)).join(" ");
    const line2 = words.slice(Math.ceil(words.length / 2)).join(" ");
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
      {label}
    </text>
  );
}

export default function StakeholderRadialChart({ data }) {
  const svgRef = useRef(null);
  const [hoveredRing, setHoveredRing] = useState(null);
  const [selectedActor, setSelectedActor] = useState(null);
  const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, name: "", ring: null, description: null });

  const handleActorHover = useCallback(
    (e, name, ringIndex) => {
      if (!e) {
        setTooltip((prev) => ({ ...prev, visible: false }));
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
        description: data?.actorDescriptions?.[name] || null,
      });
    },
    [data?.actorDescriptions],
  );

  const handleActorSelect = useCallback((e, name, ringIndex) => {
    e.stopPropagation();
    setSelectedActor((prev) => {
      const next = prev?.name === name && prev?.ring === ringIndex ? null : { name, ring: ringIndex };
      setHoveredRing(next ? ringIndex : null);
      return next;
    });
  }, []);

  const detailActor = selectedActor
    ? {
        name: selectedActor.name,
        ring: selectedActor.ring,
        description: data?.actorDescriptions?.[selectedActor.name] || null,
        pinned: true,
      }
    : tooltip.visible
      ? {
          name: tooltip.name,
          ring: tooltip.ring,
          description: tooltip.description,
          x: tooltip.x,
          y: tooltip.y,
          pinned: false,
        }
      : null;

  if (!data) return null;

  return (
    <div className="stake-radial-chart" onClick={() => setSelectedActor(null)}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}
        className="stake-radial-chart__svg"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`Cartographie des parties prenantes pour ${data.policyTitle}`}
      >
        <StakeholderRing
          items={data.outer}
          rInner={R3}
          rOuter={R4}
          fill={RING_COLORS.ring4}
          textFill="#475569"
          fontSize={9}
          ringIndex={4}
          hoveredRing={hoveredRing}
          setHoveredRing={setHoveredRing}
          onActorHover={handleActorHover}
          onActorSelect={handleActorSelect}
          selectedActor={selectedActor}
        />
        <StakeholderRing
          items={data.tertiaire}
          rInner={R2}
          rOuter={R3}
          fill={RING_COLORS.ring3}
          textFill="#1e3a8a"
          fontSize={10}
          ringIndex={3}
          hoveredRing={hoveredRing}
          setHoveredRing={setHoveredRing}
          onActorHover={handleActorHover}
          onActorSelect={handleActorSelect}
          selectedActor={selectedActor}
        />
        <StakeholderRing
          items={data.secondaire}
          rInner={R1}
          rOuter={R2}
          fill={RING_COLORS.ring2}
          textFill="#fff"
          fontSize={10}
          ringIndex={2}
          hoveredRing={hoveredRing}
          setHoveredRing={setHoveredRing}
          onActorHover={handleActorHover}
          onActorSelect={handleActorSelect}
          selectedActor={selectedActor}
        />
        <StakeholderRing
          items={data.primarie}
          rInner={R0}
          rOuter={R1}
          fill={RING_COLORS.ring1}
          textFill="#fff"
          fontSize={11}
          ringIndex={1}
          hoveredRing={hoveredRing}
          setHoveredRing={setHoveredRing}
          onActorHover={handleActorHover}
          onActorSelect={handleActorSelect}
          selectedActor={selectedActor}
        />
        <g>
          <circle cx={CX} cy={CY} r={R0} fill={RING_COLORS.center} />
          <CenterLabel label={data.policyTitle} />
        </g>
        {[R1, R2, R3, R4].map((r) => (
          <circle key={r} cx={CX} cy={CY} r={r} fill="none" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4 4" opacity="0.3" />
        ))}
      </svg>
      {detailActor ? (
        <div
          className={`stake-radial-chart__tooltip${detailActor.pinned ? " stake-radial-chart__tooltip--pinned" : ""}`}
          style={
            detailActor.pinned
              ? undefined
              : { left: detailActor.x + 12, top: detailActor.y - 8 }
          }
        >
          <strong>{detailActor.name}</strong>
          {detailActor.ring ? <span>{RING_META[detailActor.ring]?.label}</span> : null}
          {detailActor.description ? <p>{detailActor.description}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
