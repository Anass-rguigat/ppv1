import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react";

const MAP_CENTER_X = 1000;
const MAP_CENTER_Y = 1000;

const mapStyles = {
  root: { position: "relative", width: "100%", height: "100%", minHeight: 0, overflow: "hidden" },
  svgWrapper: {
    position: "absolute",
    inset: 0,
    overflow: "hidden",
    touchAction: "none",
    background: "radial-gradient(circle at center, #ffffff 0%, #f8fafc 100%)",
  },
  svgCanvas: { display: "block", width: "100%", height: "100%", touchAction: "none" },
  controls: {
    position: "absolute",
    top: 12,
    right: 12,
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
  hoverPanel: {
    position: "absolute",
    top: 12,
    left: 12,
    width: 260,
    background: "rgba(255,255,255,0.97)",
    border: "1px solid #e2e8f0",
    borderRadius: 16,
    padding: 16,
    boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
    zIndex: 30,
    pointerEvents: "none",
  },
};

function buildMindMapLinkPath(parent, child) {
  const isLeft = child.side === "left";
  const startX = child.x + (isLeft ? child.width / 2 : -child.width / 2);
  const endX = parent.x + (isLeft ? -parent.width / 2 : parent.width / 2);
  const midX = (startX + endX) / 2;
  return `M ${startX} ${child.y} C ${midX} ${child.y}, ${midX} ${parent.y}, ${endX} ${parent.y}`;
}

function contentBounds(flatNodes) {
  if (!flatNodes?.length) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const n of flatNodes) {
    const h = n.textLayout?.height ?? 45;
    const w = n.width ?? 200;
    minX = Math.min(minX, n.x - w / 2);
    maxX = Math.max(maxX, n.x + w / 2);
    minY = Math.min(minY, n.y - h / 2);
    maxY = Math.max(maxY, n.y + h / 2);
  }
  return {
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
    width: maxX - minX,
    height: maxY - minY,
  };
}

export default function CartographyMindMap({
  domainNode,
  rootColor = "#18181b",
  defaultZoom = 0.95,
  focusNodeId = null,
  gridPatternId = "dotGrid",
}) {
  const svgWrapperRef = useRef(null);
  const transformRef = useRef({ x: 0, y: 0, k: defaultZoom });
  const panSessionRef = useRef(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, k: defaultZoom });
  const [hoveredNode, setHoveredNode] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [viewport, setViewport] = useState({ width: 600, height: 400 });

  const detailNode = selectedNode ?? hoveredNode;

  const toggleNodeDetail = useCallback((node, e) => {
    e.stopPropagation();
    if (node.depth === 0) return;
    setSelectedNode((prev) => (prev?.id === node.id ? null : node));
  }, []);

  transformRef.current = transform;

  const startPan = useCallback((clientX, clientY) => {
    panSessionRef.current = {
      x: clientX,
      y: clientY,
      initialX: transformRef.current.x,
      initialY: transformRef.current.y,
    };
    setIsDragging(true);
  }, []);

  const movePan = useCallback((clientX, clientY) => {
    const session = panSessionRef.current;
    if (!session) return;
    const k = transformRef.current.k;
    setTransform({
      ...transformRef.current,
      x: session.initialX - (clientX - session.x) / k,
      y: session.initialY - (clientY - session.y) / k,
    });
  }, []);

  const endPan = useCallback(() => {
    panSessionRef.current = null;
    setIsDragging(false);
  }, []);

  const textMeasureCtx = useMemo(() => {
    if (typeof document === "undefined") return null;
    return document.createElement("canvas").getContext("2d");
  }, []);

  const measureTextWidth = useCallback(
    (text, { fontSize, fontWeight }) => {
      if (!textMeasureCtx) return text.length * (fontSize * 0.6);
      textMeasureCtx.font = `${fontWeight} ${fontSize}px "Bricolage Grotesque", sans-serif`;
      return textMeasureCtx.measureText(text).width;
    },
    [textMeasureCtx],
  );

  const wrapText = useCallback(
    (text, maxLineWidth, font) => {
      const clean = String(text ?? "").trim();
      if (!clean) return [""];
      if (measureTextWidth(clean, font) <= maxLineWidth) return [clean];
      const words = clean.split(/\s+/).filter(Boolean);
      const lines = [];
      let current = "";
      for (const w of words) {
        const candidate = current ? `${current} ${w}` : w;
        if (measureTextWidth(candidate, font) <= maxLineWidth) current = candidate;
        else {
          if (current) lines.push(current);
          current = measureTextWidth(w, font) <= maxLineWidth ? w : w.slice(0, 20);
        }
      }
      if (current) lines.push(current);
      return lines.length ? lines : [clean];
    },
    [measureTextWidth],
  );

  const getNodeTextLayout = useCallback(
    (label, depth) => {
      const isRoot = depth <= 0;
      const font = { fontSize: isRoot ? 14 : 11, fontWeight: depth <= 1 ? 700 : 500 };
      const raw = String(label ?? "").trim() || "—";

      // Padding horizontal généreux : les bouts arrondis du pill mangent de la place
      if (isRoot) {
        const paddingX = 64;
        const paddingY = 28;
        const textW = measureTextWidth(raw, font);
        const width = Math.max(220, Math.min(textW + paddingX, 460));
        return {
          lines: [raw],
          width,
          height: Math.max(56, paddingY + font.fontSize),
          font,
          lineH: Math.round(font.fontSize + 6),
        };
      }

      const paddingX = 68;
      const paddingY = 26;
      const maxWidth = depth >= 3 ? 320 : depth === 2 ? 360 : 400;
      const lines = wrapText(raw, maxWidth - paddingX, font);
      const maxLine = Math.max(...lines.map((l) => measureTextWidth(l, font)), 0);
      const width = Math.max(depth >= 2 ? 190 : 230, Math.min(maxLine + paddingX, maxWidth));
      const lineH = Math.round(font.fontSize + 6);
      return {
        lines,
        width,
        height: Math.max(48, paddingY + lines.length * lineH),
        font,
        lineH,
      };
    },
    [measureTextWidth, wrapText],
  );

  const flatNodes = useMemo(() => {
    const results = [];
    if (!domainNode) return results;
    const rootLayout = getNodeTextLayout(domainNode.label, 0);
    const rootNode = {
      ...domainNode,
      depth: 0,
      x: MAP_CENTER_X,
      y: MAP_CENTER_Y,
      width: rootLayout.width,
      side: "center",
      id: domainNode.id,
      textLayout: rootLayout,
      parentId: null,
    };
    results.push(rootNode);

    const layoutSubtree = (node, depth, side, topY, parentId, anchor) => {
      const textLayout = getNodeTextLayout(node.label, depth);
      const width = textLayout.width;
      const nodeH = textLayout.height || 45;
      const sf = side === "left" ? -1 : 1;
      const x =
        depth === 1
          ? MAP_CENTER_X + sf * (rootLayout.width / 2 + 110 + width / 2)
          : anchor.x + sf * (anchor.width / 2 + 96 + width / 2);

      if (!node.children?.length) {
        results.push({
          ...node,
          depth,
          x,
          y: topY + nodeH / 2,
          width,
          side,
          textLayout,
          parentId,
        });
        return nodeH + 44;
      }

      let childTop = topY;
      node.children.forEach((child, index) => {
        if (index > 0) childTop += 32;
        const h = layoutSubtree(child, depth + 1, side, childTop, node.id, { x, width });
        childTop += h;
      });
      const blockHeight = Math.max(nodeH, childTop - topY);
      results.push({
        ...node,
        depth,
        x,
        y: topY + blockHeight / 2,
        width,
        side,
        textLayout,
        parentId,
      });
      return blockHeight + 44;
    };

    const left = [];
    const right = [];
    (domainNode.children || []).forEach((c, i) => (i % 2 === 0 ? left : right).push(c));

    const layoutColumn = (children, side) => {
      if (!children.length) return;
      const measureCol = (list, depth) => {
        if (!list.length) return 0;
        let total = 0;
        list.forEach((node, index) => {
          if (index > 0) total += depth === 1 ? 64 : 32;
          const tl = getNodeTextLayout(node.label, depth);
          const nodeH = tl.height || 45;
          if (!node.children?.length) total += nodeH + 44;
          else {
            let childTop = 0;
            node.children.forEach((child, ci) => {
              if (ci > 0) childTop += 32;
              childTop += measureCol([child], depth + 1);
            });
            total += Math.max(nodeH, childTop) + 44;
          }
        });
        return total;
      };
      const totalH = measureCol(children, 1);
      let cursor = MAP_CENTER_Y - totalH / 2;
      children.forEach((child, index) => {
        if (index > 0) cursor += 64;
        cursor += layoutSubtree(child, 1, side, cursor, rootNode.id, rootNode);
      });
    };

    layoutColumn(left, "left");
    layoutColumn(right, "right");
    return results;
  }, [domainNode, getNodeTextLayout]);

  const treeLinks = useMemo(() => {
    const byId = Object.fromEntries(flatNodes.map((n) => [n.id, n]));
    return flatNodes
      .filter((n) => n.parentId && byId[n.parentId])
      .map((n) => ({ id: n.id, depth: n.depth, d: buildMindMapLinkPath(byId[n.parentId], n) }));
  }, [flatNodes]);

  const centerView = useCallback(
    (zoom = defaultZoom) => {
      const el = svgWrapperRef.current;
      if (!el) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w <= 0 || h <= 0) return;

      const bounds = contentBounds(flatNodes);
      const cx = bounds?.cx ?? MAP_CENTER_X;
      const cy = bounds?.cy ?? MAP_CENTER_Y;

      setViewport({ width: w, height: h });
      setTransform({
        x: cx - w / (2 * zoom),
        y: cy - h / (2 * zoom),
        k: zoom,
      });
    },
    [defaultZoom, flatNodes],
  );

  const focusOnNode = useCallback(
    (nodeId, zoom = defaultZoom) => {
      const el = svgWrapperRef.current;
      if (!el) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w <= 0 || h <= 0) return;

      const target = flatNodes.find((n) => n.id === nodeId);
      const bounds = contentBounds(flatNodes);
      const cx = target?.x ?? bounds?.cx ?? MAP_CENTER_X;
      const cy = target?.y ?? bounds?.cy ?? MAP_CENTER_Y;

      setViewport({ width: w, height: h });
      setTransform({
        x: cx - w / (2 * zoom),
        y: cy - h / (2 * zoom),
        k: zoom,
      });
    },
    [defaultZoom, flatNodes],
  );

  const applyView = useCallback(
    (zoom = defaultZoom) => {
      if (focusNodeId) focusOnNode(focusNodeId, zoom);
      else centerView(zoom);
    },
    [centerView, defaultZoom, focusNodeId, focusOnNode],
  );

  useEffect(() => {
    applyView(defaultZoom);
  }, [applyView, defaultZoom, flatNodes, focusNodeId]);

  useEffect(() => {
    const el = svgWrapperRef.current;
    if (!el) return undefined;

    const ro = new ResizeObserver(() => applyView(defaultZoom));
    ro.observe(el);
    return () => ro.disconnect();
  }, [applyView, defaultZoom]);

  if (!domainNode) {
    return (
      <div
        style={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#64748b",
          padding: 24,
          textAlign: "center",
        }}
      >
        Ajoutez au moins un libellé pour voir l&apos;aperçu.
      </div>
    );
  }

  return (
    <div style={mapStyles.root}>
      <div
        ref={svgWrapperRef}
        style={{ ...mapStyles.svgWrapper, cursor: isDragging ? "grabbing" : "grab" }}
        onMouseDown={(e) => {
          if (e.button !== 0) return;
          startPan(e.clientX, e.clientY);
        }}
        onMouseMove={(e) => movePan(e.clientX, e.clientY)}
        onMouseUp={endPan}
        onMouseLeave={endPan}
        onTouchStart={(e) => {
          if (e.touches.length !== 1) return;
          startPan(e.touches[0].clientX, e.touches[0].clientY);
        }}
        onTouchMove={(e) => {
          if (e.touches.length !== 1 || !panSessionRef.current) return;
          movePan(e.touches[0].clientX, e.touches[0].clientY);
        }}
        onTouchEnd={endPan}
        onTouchCancel={endPan}
        onClick={() => setSelectedNode(null)}
      >
        <svg
          width="100%"
          height="100%"
          viewBox={`${transform.x} ${transform.y} ${viewport.width / transform.k} ${viewport.height / transform.k}`}
          style={mapStyles.svgCanvas}
        >
          <defs>
            <pattern id={gridPatternId} width="50" height="50" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#e2e8f0" />
            </pattern>
          </defs>
          <rect x="-5000" y="-5000" width="10000" height="10000" fill={`url(#${gridPatternId})`} />
          {treeLinks.map((link) => (
            <path
              key={link.id}
              d={link.d}
              fill="none"
              stroke="#18181b"
              strokeWidth={link.depth === 1 ? 2.25 : 1.5}
              opacity={0.75}
            />
          ))}
          {flatNodes.map((node) => {
            const height = node.textLayout?.height ?? 45;
            const width = node.width;
            const lines = node.textLayout?.lines ?? [node.label];
            const isCenter = node.depth === 0;
            const isFocused = Boolean(focusNodeId && node.id === focusNodeId);
            const fontSize = node.textLayout?.font?.fontSize ?? 11;
            const fontWeight = node.textLayout?.font?.fontWeight ?? 600;
            const lineH = node.textLayout?.lineH ?? Math.round(fontSize + 6);
            const startDy = lines.length > 1 ? -((lines.length - 1) * lineH) / 2 : 0;

            const isSelected = selectedNode?.id === node.id;

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                style={{ cursor: node.depth > 0 ? "pointer" : undefined }}
                onMouseDown={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
                onClick={(e) => toggleNodeDetail(node, e)}
                onMouseEnter={() => setHoveredNode(node)}
                onMouseLeave={() => setHoveredNode(null)}
              >
                {isFocused && (
                  <rect
                    x={-width / 2 - 6}
                    y={-height / 2 - 6}
                    width={width + 12}
                    height={height + 12}
                    rx={(height + 12) / 2}
                    fill="none"
                    stroke="#0f766e"
                    strokeWidth={2.5}
                    opacity={0.85}
                  />
                )}
                <rect
                  x={-width / 2}
                  y={-height / 2}
                  width={width}
                  height={height}
                  rx={height / 2}
                  fill={isCenter ? rootColor : "#fff"}
                  stroke={isFocused || isSelected ? "#0f766e" : "#18181b"}
                  strokeWidth={isCenter ? 3 : isFocused || isSelected ? 2.5 : 1.5}
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={isCenter ? "#fff" : "#18181b"}
                  style={{
                    fontSize: `${fontSize}px`,
                    fontWeight,
                    fontFamily: "'Bricolage Grotesque', sans-serif",
                    pointerEvents: "none",
                  }}
                >
                  {lines.map((line, idx) => (
                    <tspan key={idx} x="0" dy={idx === 0 ? startDy : lineH}>
                      {line}
                    </tspan>
                  ))}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div style={mapStyles.controls}>
        <button
          type="button"
          onClick={() => setTransform((p) => ({ ...p, k: Math.min(p.k * 1.25, 4) }))}
          style={mapStyles.controlBtn}
          aria-label="Zoom avant"
        >
          <ZoomIn size={18} />
        </button>
        <button
          type="button"
          onClick={() => setTransform((p) => ({ ...p, k: Math.max(p.k / 1.25, 0.2) }))}
          style={mapStyles.controlBtn}
          aria-label="Zoom arrière"
        >
          <ZoomOut size={18} />
        </button>
        <button type="button" onClick={() => applyView(defaultZoom)} style={mapStyles.controlBtn} aria-label="Recentrer">
          <RotateCcw size={18} />
        </button>
        <div style={mapStyles.zoomLevel}>{Math.round(transform.k * 100)}%</div>
      </div>

      {detailNode && detailNode.depth > 0 && (
        <div style={mapStyles.hoverPanel}>
          <div style={{ fontSize: 11, fontWeight: 800, color: "#065f46", marginBottom: 6 }}>
            Niveau {detailNode.depth}
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>{detailNode.label}</div>
        </div>
      )}
    </div>
  );
}
