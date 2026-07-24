import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import {
  Globe,
  Leaf,
  Factory,
  Zap,
  Monitor,
  Building2,
  ChevronDown,
  Target,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Plus,
  Minus,
  RotateCcw,
  Info
} from "lucide-react";
import { useObsCartography } from "./useObsCartography";

function CustomSelect({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const selectedLabel = useMemo(() => {
    return options.find((o) => o.value === value)?.label || "";
  }, [options, value]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!wrapRef.current) return;
      if (!wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, []);

  return (
    <div style={styles.selectContainer} ref={wrapRef}>
      <div style={styles.selectLabel}>{label}</div>
      <button
        type="button"
        style={{ ...styles.selectButton, ...(open ? styles.selectButtonOpen : null) }}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span style={styles.selectButtonText}>{selectedLabel || "— Sélectionner —"}</span>
        <ChevronDown size={14} style={{ ...styles.selectChevron, transform: open ? "rotate(180deg)" : "rotate(0deg)" }} />
      </button>

      {open && (
        <div style={styles.dropdown} role="listbox" tabIndex={-1}>
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                type="button"
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                style={{ ...styles.dropdownItem, ...(isSelected ? styles.dropdownItemSelected : null) }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ZOOMABLE MIND MAP COMPONENT
// Replaces the old MindMapSVG completely
// Features: Pan, Zoom, Hover details, Future-proof data structure
// ═══════════════════════════════════════════════════════════════════════════════

const DEFAULT_ZOOM = 0.7;
const MAP_CENTER_X = 1000;
const MAP_CENTER_Y = 1000;

/** Courbe en S : départ horizontal depuis chaque enfant, convergence au centre vertical du parent. */
function buildMindMapLinkPath(parent, child) {
  const isLeft = child.side === "left";
  const startX = child.x + (isLeft ? child.width / 2 : -child.width / 2);
  const endX = parent.x + (isLeft ? -parent.width / 2 : parent.width / 2);
  const startY = child.y;
  const endY = parent.y;
  const midX = (startX + endX) / 2;
  return `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`;
}

function ZoomableMindMap({ domainNode, rootColor = "#18181b" }) {
  const svgRef = useRef(null);
  const containerRef = useRef(null);

  const [transform, setTransform] = useState({
    x: MAP_CENTER_X - 600,
    y: MAP_CENTER_Y - 425,
    k: DEFAULT_ZOOM,
  });
  const [hoveredNode, setHoveredNode] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0, initialX: 0, initialY: 0 });
  const [dimensions, setDimensions] = useState({ width: 1200, height: 850 });

  // Update dimensions on resize
  useEffect(() => {
    const updateDims = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setDimensions({ width: rect.width, height: Math.max(rect.height, 850) });

      }
    };
    updateDims();
    window.addEventListener('resize', updateDims);
    return () => window.removeEventListener('resize', updateDims);
  }, []);

  const centerOnDomain = useCallback((zoom = DEFAULT_ZOOM) => {
    const w = containerRef.current?.getBoundingClientRect().width || dimensions.width;
    const h = containerRef.current?.getBoundingClientRect().height || dimensions.height;
    setTransform({
      x: MAP_CENTER_X - (w / 2) / zoom,
      y: MAP_CENTER_Y - (h / 2) / zoom,
      k: zoom,
    });
  }, [dimensions.height, dimensions.width]);

  // Zoom controls
  const zoomIn = useCallback(() => setTransform(prev => ({ ...prev, k: Math.min(prev.k * 1.25, 4) })), []);
  const zoomOut = useCallback(() => setTransform(prev => ({ ...prev, k: Math.max(prev.k / 1.25, 0.2) })), []);
  const resetView = useCallback(() => centerOnDomain(DEFAULT_ZOOM), [centerOnDomain]);

  // Natural Panning logic (dragging moves the map with the mouse)
  const handleMouseDown = (e) => {
    setIsDragging(true);
    setDragStart({
      x: e.clientX,
      y: e.clientY,
      initialX: transform.x,
      initialY: transform.y
    });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const dx = (e.clientX - dragStart.x) / transform.k;
    const dy = (e.clientY - dragStart.y) / transform.k;
    setTransform(prev => ({
      ...prev,
      x: dragStart.initialX - dx,
      y: dragStart.initialY - dy
    }));
  };

  const handleMouseUp = () => setIsDragging(false);

  const textMeasureCtx = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    return canvas.getContext("2d");
  }, []);

  const measureTextWidth = useCallback((text, { fontSize, fontWeight }) => {
    if (!textMeasureCtx) return text.length * (fontSize * 0.6);
    textMeasureCtx.font = `${fontWeight} ${fontSize}px "Bricolage Grotesque", sans-serif`;
    return textMeasureCtx.measureText(text).width;
  }, [textMeasureCtx]);

  const wrapText = useCallback((text, maxLineWidth, font) => {
    const clean = String(text ?? "").trim();
    if (!clean) return [""];
    if (measureTextWidth(clean, font) <= maxLineWidth) return [clean];

    const words = clean.split(/\s+/).filter(Boolean);
    const lines = [];
    let current = "";

    const pushCurrent = () => {
      if (current) lines.push(current);
      current = "";
    };

    const breakLongWord = (word) => {
      // Greedy character wrapping for very long unbroken words
      let chunk = "";
      for (let i = 0; i < word.length; i++) {
        const next = chunk + word[i];
        if (measureTextWidth(next, font) <= maxLineWidth) chunk = next;
        else {
          if (chunk) lines.push(chunk);
          chunk = word[i];
        }
      }
      if (chunk) lines.push(chunk);
    };

    for (const w of words) {
      const candidate = current ? `${current} ${w}` : w;
      if (measureTextWidth(candidate, font) <= maxLineWidth) {
        current = candidate;
        continue;
      }

      if (current) pushCurrent();

      if (measureTextWidth(w, font) <= maxLineWidth) {
        current = w;
      } else {
        breakLongWord(w);
      }
    }

    if (current) lines.push(current);
    return lines.length ? lines : [clean];
  }, [measureTextWidth]);

  const getNodeTextLayout = useCallback((label, depth) => {
    const isRoot = depth <= 0;
    const display = String(label ?? "").trim() || "—";

    const font = {
      fontSize: isRoot ? 14 : 11,
      fontWeight: depth <= 1 ? 700 : 500,
    };

    if (isRoot) {
      const paddingX = 64;
      const paddingY = 28;
      const textW = measureTextWidth(display, font);
      const width = Math.max(220, Math.min(textW + paddingX, 460));
      return {
        lines: [display],
        width,
        height: Math.max(56, paddingY + font.fontSize),
        font,
        lineH: Math.round(font.fontSize + 6),
      };
    }

    const paddingX = 68;
    const paddingY = 26;
    const maxWidth = depth >= 3 ? 320 : depth === 2 ? 360 : depth === 1 ? 400 : 900;
    const minWidth = depth >= 2 ? 190 : 230;
    const maxLineWidth = maxWidth - paddingX;

    const lines = wrapText(display, maxLineWidth, font);
    const maxLine = Math.max(...lines.map((l) => measureTextWidth(l, font)), 0);
    const width = Math.max(minWidth, Math.min(maxLine + paddingX, maxWidth));

    const lineH = Math.round(font.fontSize + 6);
    const height = Math.max(48, paddingY + lines.length * lineH);

    return { lines, width, height, font, lineH };
  }, [measureTextWidth, wrapText]);

  const flatNodes = useMemo(() => {
    const results = [];
    const SIBLING_GAP = 32;
    const SUBTREE_PAD = 44;
    const SUBTREE_BLOCK_GAP = 64;
    const TOPIC_GAP = 110;
    const BRANCH_GAP = 96;
    const THEME_COLOR = rootColor;

    if (!domainNode) return results;

    const policyChildren = domainNode.children || [];

    const selected = { ...domainNode, children: policyChildren };

    const rootLayout = getNodeTextLayout(selected.label, 0);
    const rootId = selected.id;
    const rootNode = {
      ...selected,
      depth: 0,
      x: MAP_CENTER_X,
      y: MAP_CENTER_Y,
      width: rootLayout.width,
      side: "center",
      color: THEME_COLOR,
      textLayout: rootLayout,
      parentId: null,
    };
    results.push(rootNode);

    const sideFactor = (side) => (side === "left" ? -1 : 1);

    const nodeX = (depth, side, width, anchor) => {
      const sf = sideFactor(side);
      if (depth === 1) {
        return MAP_CENTER_X + sf * (rootLayout.width / 2 + TOPIC_GAP + width / 2);
      }
      return anchor.x + sf * (anchor.width / 2 + BRANCH_GAP + width / 2);
    };

    const measureSubtreeHeight = (node, depth) => {
      const textLayout = getNodeTextLayout(node.label, depth);
      const nodeH = textLayout.height || 45;
      if (!node.children?.length) return nodeH + SUBTREE_PAD;
      let childrenH = 0;
      node.children.forEach((child, index) => {
        if (index > 0) childrenH += SIBLING_GAP;
        childrenH += measureSubtreeHeight(child, depth + 1);
      });
      return Math.max(nodeH, childrenH) + SUBTREE_PAD;
    };

    const layoutSubtree = (node, depth, side, topY, parentId, anchor) => {
      const textLayout = getNodeTextLayout(node.label, depth);
      const width = textLayout.width;
      const nodeH = textLayout.height || 45;
      const x = nodeX(depth, side, width, anchor);

      if (!node.children?.length) {
        return {
          nodes: [{
            ...node,
            depth,
            x,
            y: topY + nodeH / 2,
            width,
            side,
            color: THEME_COLOR,
            textLayout,
            parentId,
          }],
          blockHeight: nodeH + SUBTREE_PAD,
        };
      }

      const parentAnchor = { x, width };
      const subtreeNodes = [];
      let childTop = topY;
      node.children.forEach((child, index) => {
        if (index > 0) childTop += SIBLING_GAP;
        const laid = layoutSubtree(child, depth + 1, side, childTop, node.id, parentAnchor);
        subtreeNodes.push(...laid.nodes);
        childTop += laid.blockHeight;
      });

      const contentHeight = childTop - topY;
      const blockHeight = Math.max(nodeH, contentHeight);
      const parentNode = {
        ...node,
        depth,
        x,
        y: topY + blockHeight / 2,
        width,
        side,
        color: THEME_COLOR,
        textLayout,
        parentId,
      };

      return {
        nodes: [parentNode, ...subtreeNodes],
        blockHeight: blockHeight + SUBTREE_PAD,
      };
    };

    const layoutSideColumn = (children, side) => {
      if (!children.length) return;
      const totalHeight = children.reduce(
        (sum, child, index) =>
          sum + measureSubtreeHeight(child, 1) + (index > 0 ? SUBTREE_BLOCK_GAP : 0),
        0,
      );
      let cursor = MAP_CENTER_Y - totalHeight / 2;
      children.forEach((child, index) => {
        if (index > 0) cursor += SUBTREE_BLOCK_GAP;
        const laid = layoutSubtree(child, 1, side, cursor, rootId, rootNode);
        results.push(...laid.nodes);
        cursor += laid.blockHeight;
      });
    };

    const leftChildren = [];
    const rightChildren = [];
    (selected.children || []).forEach((child, index) => {
      if (index % 2 === 0) leftChildren.push(child);
      else rightChildren.push(child);
    });

    layoutSideColumn(leftChildren, "left");
    layoutSideColumn(rightChildren, "right");

    return results;
  }, [domainNode, getNodeTextLayout, rootColor]);

  const treeLinks = useMemo(() => {
    const byId = Object.fromEntries(flatNodes.map((n) => [n.id, n]));
    return flatNodes
      .filter((n) => n.parentId && byId[n.parentId])
      .map((n) => ({
        id: n.id,
        depth: n.depth,
        d: buildMindMapLinkPath(byId[n.parentId], n),
      }))
      .sort((a, b) => b.depth - a.depth);
  }, [flatNodes]);

  useEffect(() => {
    centerOnDomain(DEFAULT_ZOOM);
  }, [domainNode, centerOnDomain]);

  return (
    <div ref={containerRef} style={styles.mapContainer}>
      <div style={styles.controls}>
        <button onClick={zoomIn} style={styles.controlBtn}><ZoomIn size={18} /></button>
        <button onClick={zoomOut} style={styles.controlBtn}><ZoomOut size={18} /></button>
        <button onClick={resetView} style={styles.controlBtn}><RotateCcw size={18} /></button>
        <div style={styles.zoomLevel}>{Math.round(transform.k * 100)}%</div>
      </div>

      <div
        style={{ ...styles.svgWrapper, cursor: isDragging ? 'grabbing' : 'grab' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <svg
          ref={svgRef}
          width="100%"
          height="100%"
          viewBox={`${transform.x} ${transform.y} ${dimensions.width / transform.k} ${dimensions.height / transform.k}`}
          style={styles.svgCanvas}
        >
          <g>
            <defs>
              <pattern id="dotGrid" x="0" y="0" width="50" height="50" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" fill="#e2e8f0" />
              </pattern>
            </defs>
            <rect x="-5000" y="-5000" width="10000" height="10000" fill="url(#dotGrid)" />

            {treeLinks.map((link) => (
              <path
                key={`link-${link.id}`}
                d={link.d}
                fill="none"
                stroke="#18181b"
                strokeWidth={link.depth === 1 ? 2.25 : link.depth === 2 ? 1.75 : 1.35}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={link.depth === 1 ? 0.85 : 0.65}
              />
            ))}

            {/* NODES (Pill Capsules) */}
            {flatNodes.map(node => {
              const isHovered = hoveredNode?.id === node.id;
              const width = node.width;
              const color = "#18181b";
              const isCenter = node.depth === 0;
              const height = node.textLayout?.height ?? (node.depth === 0 ? 55 : 45);
              const lines = node.textLayout?.lines ?? [node.label];
              const fontSize = node.textLayout?.font?.fontSize ?? (node.depth === 0 ? 14 : 11);
              const fontWeight = node.textLayout?.font?.fontWeight ?? (node.depth <= 1 ? 700 : 500);
              const clipId = `clip-${node.id}`;
              const lineH = node.textLayout?.lineH ?? Math.round(fontSize + 6);
              const startDy = lines.length > 1 ? -((lines.length - 1) * lineH) / 2 : 0;

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onMouseEnter={() => setHoveredNode(node)}
                  onMouseLeave={() => setHoveredNode(null)}
                  style={{ cursor: 'pointer' }}
                >
                  <defs>
                    <clipPath id={clipId}>
                      <rect
                        x={-width / 2}
                        y={-height / 2}
                        width={width}
                        height={height}
                        rx={height / 2}
                        ry={height / 2}
                      />
                    </clipPath>
                  </defs>
                  <rect
                    x={-width / 2}
                    y={-height / 2}
                    width={width}
                    height={height}
                    rx={height / 2}
                    ry={height / 2}
                    fill={isCenter ? "#18181b" : "#ffffff"}
                    stroke={isCenter ? "#18181b" : color}
                    strokeWidth={isCenter ? 3 : isHovered ? 2.5 : 1.5}
                    style={{ transition: 'all 0.2s' }}
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={isCenter ? "#ffffff" : "#18181b"}
                    clipPath={`url(#${clipId})`}
                    style={{
                      fontSize: `${fontSize}px`,
                      fontWeight,
                      fontFamily: "'Bricolage Grotesque', sans-serif",
                      pointerEvents: 'none'
                    }}
                  >
                    {lines.map((line, idx) => (
                      <tspan
                        key={`${node.id}-line-${idx}`}
                        x="0"
                        dy={idx === 0 ? startDy : lineH}
                      >
                        {line}
                      </tspan>
                    ))}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Hover Info Panel */}
      {hoveredNode && hoveredNode.depth > 0 && (
        <div style={styles.hoverPanel}>
          <div style={{ fontSize: 11, fontWeight: 800, color: hoveredNode.color || "#065f46", textTransform: 'uppercase', marginBottom: 6, letterSpacing: '0.05em' }}>
            {hoveredNode.depth === 0
              ? "Domaine"
              : hoveredNode.depth === 1
                ? "Sous-domaine"
                : "Programme"}
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 8, fontFamily: "'Bricolage Grotesque', sans-serif", lineHeight: 1.3 }}>
            {hoveredNode.label}
          </div>
          {hoveredNode.description && (
            <div style={{ fontSize: 12, color: '#64748b', lineHeight: 1.6 }}>
              {hoveredNode.description}
            </div>
          )}
          {hoveredNode.children && hoveredNode.children.length > 0 && (
            <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 6 }}>
                {hoveredNode.children.length} sous-programme{hoveredNode.children.length > 1 ? 's' : ''}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

export default function InvestissementMindMapPage() {
  const { data, loading, error } = useObsCartography();
  const [selectedDomainId, setSelectedDomainId] = useState(null);

  useEffect(() => {
    if (!data?.domainOptions?.length) {
      setSelectedDomainId(null);
      return;
    }
    const ids = data.domainOptions.map((d) => d.id);
    if (!selectedDomainId || !ids.includes(selectedDomainId)) {
      setSelectedDomainId(data.defaultDomainId || ids[0]);
    }
  }, [data?.domainOptions, data?.defaultDomainId, selectedDomainId]);

  const domainOptions = data?.domainOptions || [];

  const selectedDomainNode = useMemo(() => {
    if (!data?.tree?.children || !selectedDomainId) return null;
    return data.tree.children.find((d) => d.id === selectedDomainId || d.slug === selectedDomainId) || null;
  }, [data?.tree?.children, selectedDomainId]);

  const config = data?.config || {};

  if (loading) {
    return (
      <div style={{ ...styles.page, minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "#64748b" }}>Chargement de la cartographie…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ ...styles.page, minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "#b91c1c" }}>Impossible de charger la cartographie.</p>
      </div>
    );
  }

  if (!domainOptions.length) {
    return (
      <div style={{ ...styles.page, minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <p style={{ color: "#64748b", textAlign: "center" }}>
          Cartographie en cours de configuration. Aucun domaine avec contenu cartographie n&apos;est disponible.
        </p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <style>{CSS}</style>

      {/* HERO */}
      <div style={styles.hero}>
        <div style={styles.heroGlow} />
        <div style={styles.heroInner}>
          <h1 style={styles.heroTitle}>
            {(config.heroTitle || "Cartographie des politiques publiques").split("\n").map((line, i, arr) => (
              <React.Fragment key={i}>
                {line}
                {i < arr.length - 1 && <br />}
              </React.Fragment>
            ))}
          </h1>
          <p style={styles.heroDesc}>
            {config.heroDescription || "Découvrez l'architecture des politiques publiques au Maroc."}
          </p>
        </div>
      </div>

      {/* BODY */}
      <div style={styles.body}>
        {/* Map Card */}
        <div style={styles.mapCard}>
          <div style={styles.mapCardBg} />
          <div style={styles.mapCardHeader}>
            <div style={styles.headerTitleGroup}>
              <div style={{ ...styles.infoIcon, background: "#ecfdf5", color: "#065f46" }}>
                <Target size={20} />
              </div>
              <div>
                <h2 style={styles.mapCardTitle}>{config.mapTitle || "Cartographie Stratégique"}</h2>
                <p style={styles.mapCardDesc}>
                  {config.mapDescription || "Explorez les interdépendances entre les domaines et les politiques publiques."}
                </p>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
              <CustomSelect
                label="Filtrer par domaine"
                value={selectedDomainId}
                options={domainOptions.map((d) => ({ value: d.id, label: d.label }))}
                onChange={(id) => setSelectedDomainId(id)}
              />
            </div>
          </div>

          <div style={styles.mapWrapper}>
            <ZoomableMindMap
              domainNode={selectedDomainNode}
              rootColor={config.rootColor || "#18181b"}
            />
          </div>
        </div>

        {/* Guide */}
        <div style={styles.guideCard}>
          <h3 style={styles.sectionTitle}>{config.guide?.title || "Guide d'Utilisation"}</h3>
          <div style={styles.guideRow} className="guide-row">
            {(config.guide?.items || []).map((item, index) => (
              <div key={item.number || index} style={styles.guideItem} className="guide-item">
                <div
                  style={{
                    ...styles.guideNum,
                    ...(index === 1 ? { background: "#dbeafe", color: "#1e3a8a" } : null),
                    ...(index === 2 ? { background: "#ecfdf5", color: "#065f46" } : null),
                  }}
                >
                  {item.number || String(index + 1).padStart(2, "0")}
                </div>
                <div>
                  <div style={styles.guideTitle}>{item.title}</div>
                  <p style={styles.guideBody}>{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════════════════════════════════════════

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f8fafc",
    fontFamily: "'Instrument Sans', sans-serif",
    display: "flex",
    flexDirection: "column",
  },
  hero: {
    background:
      "radial-gradient(ellipse 80% 60% at 20% 30%, rgba(0, 163, 129, 0.18) 0%, transparent 55%), " +
      "radial-gradient(ellipse 50% 40% at 85% 75%, rgba(66, 149, 126, 0.12) 0%, transparent 50%), " +
      "linear-gradient(165deg, #041814 0%, #052920 30%, #083529 70%, #0a3d2e 100%)",
    padding: "80px 48px 72px",
    position: "relative",
    overflow: "hidden",
    borderBottom: "1px solid rgba(255,255,255,0.05)",
  },
  heroGlow: {
    position: "absolute",
    top: "-50%",
    right: "-20%",
    width: 600,
    height: 600,
    background: "radial-gradient(circle, rgba(74, 222, 128, 0.06) 0%, transparent 70%)",
    pointerEvents: "none",
  },
  heroInner: {
    position: "relative",
    zIndex: 1,
    maxWidth: 760,
    margin: "0 auto",
    textAlign: "center",
    animation: "heroFadeIn 0.8s ease-out",
  },
  heroBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "6px 14px",
    background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)",
    border: "1px solid #bbf7d0",
    borderRadius: 8,
    fontSize: 12,
    fontWeight: 600,
    color: "#15803d",
    marginBottom: 20,
  },
  heroTitle: {
    fontFamily: "'Sora', sans-serif",
    fontSize: 48,
    fontWeight: 800,
    color: "#f8fafc",
    lineHeight: 1.1,
    letterSpacing: "-0.03em",
    margin: "0 0 20px",
  },
  heroDesc: {
    fontSize: 17,
    color: "rgba(248,250,252,0.55)",
    lineHeight: 1.7,
    maxWidth: 580,
    margin: "0 auto",
    fontWeight: 400,
  },
  body: {
    maxWidth: 1400,
    margin: "0 auto",
    padding: "48px 56px 80px",
    width: "100%",
  },
  mapCard: {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: 24,
    padding: 40,
    position: "relative",
    overflow: "hidden",
    boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
    marginBottom: 32,
  },
  mapCardBg: {
    position: "absolute",
    inset: 0,
    background: "radial-gradient(circle at 20% 30%, rgba(6, 95, 70, 0.03) 0%, transparent 70%)",
    pointerEvents: "none",
    zIndex: 0,
  },
  mapCardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 32,
    position: "relative",
    zIndex: 40,
    flexWrap: "wrap",
    gap: 20,
  },
  headerTitleGroup: {
    display: "flex",
    gap: 16,
    alignItems: "center",
    flex: 1,
    minWidth: 300,
  },
  mapCardTitle: {
    fontFamily: "'Bricolage Grotesque', sans-serif",
    fontSize: 22,
    fontWeight: 800,
    color: "#0f172a",
    margin: "0 0 4px",
    letterSpacing: "-0.02em",
  },
  mapCardDesc: {
    fontSize: 13,
    color: "#64748b",
    margin: 0,
    lineHeight: 1.5,
    maxWidth: 600,
  },
  mapWrapper: {
    position: "relative",
    zIndex: 1,
    height: 850,
    borderRadius: 16,
    border: "1px solid #e2e8f0",
    background: "#fafafa",
    overflow: "hidden",
  },
  mapContainer: {
    position: "relative",
    width: "100%",
    height: "100%",
  },
  svgWrapper: {
    width: "100%",
    height: "100%",
    overflow: "hidden",
    background: "radial-gradient(circle at center, #ffffff 0%, #f8fafc 100%)",
  },
  svg: {
    display: "block",
    width: "100%",
    height: "100%",
  },
  controls: {
    position: "absolute",
    top: 16,
    right: 16,
    display: "flex",
    flexDirection: "column",
    gap: 8,
    zIndex: 20,
    background: "rgba(255,255,255,0.9)",
    backdropFilter: "blur(8px)",
    padding: 8,
    borderRadius: 12,
    border: "1px solid #e2e8f0",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  },
  selectContainer: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    background: "rgba(255,255,255,0.8)",
    backdropFilter: "blur(8px)",
    padding: "6px 16px",
    borderRadius: 14,
    border: "1px solid #e2e8f0",
    boxShadow: "0 2px 10px rgba(0,0,0,0.03)",
    position: "relative",
    zIndex: 60,
  },
  selectLabel: {
    fontSize: 11,
    fontWeight: 700,
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  selectButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    minWidth: 240,
    background: "rgba(255,255,255,0.92)",
    border: "1px solid #cbd5e1",
    borderRadius: 10,
    padding: "8px 12px",
    cursor: "pointer",
    textAlign: "left",
    transition: "border-color 0.15s ease, box-shadow 0.15s ease",
  },
  selectButtonOpen: {
    borderColor: "#86efac",
    boxShadow: "0 0 0 3px rgba(34,197,94,0.12)",
  },
  selectButtonText: {
    fontSize: 13,
    fontWeight: 650,
    color: "#0f172a",
    fontFamily: "'Instrument Sans', sans-serif",
    overflow: "hidden",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
  },
  selectChevron: { color: "#64748b", flexShrink: 0, transition: "transform 0.15s ease" },
  dropdown: {
    position: "absolute",
    top: "calc(100% + 8px)",
    right: 16,
    width: 340,
    zIndex: 200,
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: 14,
    boxShadow: "0 18px 50px rgba(15,23,42,0.14)",
    overflow: "hidden",
    maxHeight: 320,
    overflowY: "auto",
    padding: 6,
  },
  dropdownItem: {
    width: "100%",
    padding: "10px 12px",
    border: "none",
    background: "transparent",
    borderRadius: 10,
    cursor: "pointer",
    textAlign: "left",
    fontSize: 13,
    fontWeight: 650,
    color: "#0f172a",
    fontFamily: "'Instrument Sans', sans-serif",
    lineHeight: 1.3,
  },
  dropdownItemSelected: {
    background: "#ecfdf5",
    color: "#065f46",
  },
  controlBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    border: "1px solid #e2e8f0",
    background: "#fff",
    color: "#475569",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.2s",
    fontSize: 14,
  },
  zoomLevel: {
    fontSize: 10,
    fontWeight: 700,
    color: "#64748b",
    textAlign: "center",
    padding: "4px 0",
    borderTop: "1px solid #e2e8f0",
    marginTop: 4,
  },
  legend: {
    position: "absolute",
    bottom: 16,
    left: 16,
    display: "flex",
    flexDirection: "column",
    gap: 8,
    zIndex: 20,
    background: "rgba(255,255,255,0.9)",
    backdropFilter: "blur(8px)",
    padding: 16,
    borderRadius: 12,
    border: "1px solid #e2e8f0",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: "50%",
    flexShrink: 0,
  },
  legendText: {
    fontSize: 11,
    fontWeight: 600,
    color: "#475569",
  },
  hoverPanel: {
    position: "absolute",
    top: 16,
    left: 16,
    width: 280,
    background: "rgba(255,255,255,0.97)",
    backdropFilter: "blur(12px)",
    border: "1px solid #e2e8f0",
    borderRadius: 16,
    padding: 20,
    boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
    zIndex: 30,
    animation: "heroFadeIn 0.2s ease-out",
    pointerEvents: "none",
  },
  sectionTitle: {
    fontFamily: "'Bricolage Grotesque', sans-serif",
    fontSize: 14,
    fontWeight: 700,
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: "0.1em",
    marginBottom: 20,
  },
  infoIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  },
  guideCard: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  guideRow: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: 16,
    alignItems: "stretch",
  },
  guideItem: {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: 20,
    padding: 24,
    display: "flex",
    flexDirection: "column",
    gap: 16,
    alignItems: "flex-start",
    height: "100%",
    transition: "all 0.2s",
    boxShadow: "0 2px 10px rgba(0,0,0,0.01)",
  },
  guideNum: {
    width: 36,
    height: 36,
    borderRadius: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'Bricolage Grotesque', sans-serif",
    fontSize: 16,
    fontWeight: 800,
    background: "#fef3c7",
    color: "#92400e",
    flexShrink: 0,
  },
  guideTitle: {
    fontFamily: "'Bricolage Grotesque', sans-serif",
    fontSize: 15,
    fontWeight: 700,
    color: "#0f172a",
    marginBottom: 6,
  },
  guideBody: {
    fontSize: 12,
    color: "#64748b",
    lineHeight: 1.7,
    margin: 0,
  },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,700;12..96,800&family=Instrument+Sans:wght@400;500;600&display=swap');

  * { box-sizing: border-box; }

  @keyframes heroFadeIn {
    from { opacity: 0; transform: translateY(12px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .control-btn:hover {
    background: #f1f5f9 !important;
    border-color: #cbd5e1 !important;
    color: #0f172a !important;
  }

  .guide-item:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 20px rgba(0,0,0,0.04);
  }

  @media (max-width: 768px) {
    .guide-row {
      grid-template-columns: 1fr !important;
    }
    .hero-title {
      font-size: 36px !important;
    }
    .map-wrapper {
      height: 500px !important;
    }
  }
`;
