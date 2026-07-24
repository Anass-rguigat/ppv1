import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  ExternalLink,
  GitBranch,
  Map,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../ims/AuthContext";
import { can } from "../../../ims/access";
import { imsError, imsSuccess } from "../../../ims/notify";
import { obsAdminFetch } from "../../../ims/obsApi";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  buildPreviewDomainNode,
  countLabeledNodes,
  resolveFocusMindMapId,
} from "../../public/outils/cartographie/cartographyPreviewUtils";
import { CARTOGRAPHY_PUBLIC_CONFIG } from "../../public/outils/cartographie/cartographyConstants";

const CartographyMindMap = lazy(() => import("../../public/outils/cartographie/CartographyMindMap"));

import { IMS_CADRAGE_DETAIL_STYLES } from "../administration/_shared/imsCadrageDetailStyles";
import { useObsDeleteModal } from "./useObsDeleteModal";
import "./obsPolicyEditPage.css";

const CARTO_EDIT_CSS = `
.obs-carto-edit__domain-select {
  width: 100%;
  border: 1px solid var(--ope-border, #e2e8f0);
  border-radius: 10px;
  background: #fff;
  font-family: "Sora", "Inter", system-ui, sans-serif;
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--ope-accent, #00402f);
  padding: 10px 14px;
  margin: 0 0 10px;
  outline: none;
}
.obs-carto-edit__domain-select:focus {
  border-color: var(--ope-accent-mid, #006c52);
  box-shadow: 0 0 0 3px rgba(0, 108, 82, 0.12);
}
.obs-carto-edit__title-display {
  cursor: default;
  user-select: text;
}
`;

const PREVIEW_CSS = `
.carto-edit-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  margin-top: 24px;
}
@media (min-width: 1100px) {
  .carto-edit-layout {
    grid-template-columns: 1fr 1fr;
    align-items: start;
  }
  .carto-edit-preview-sticky {
    position: sticky;
    top: 16px;
  }
}
.carto-preview-panel {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
  background: #fff;
  display: flex;
  flex-direction: column;
  min-height: 420px;
}
.carto-preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid #e2e8f0;
  background: linear-gradient(180deg, #f8fafc 0%, #fff 100%);
}
.carto-preview-header-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
}
.carto-preview-live {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 700;
  color: #065f46;
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  border-radius: 999px;
  padding: 4px 10px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.carto-preview-live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.25);
  animation: cartoPreviewPulse 1.8s ease-in-out infinite;
}
@keyframes cartoPreviewPulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.45; }
}
.carto-preview-map {
  position: relative;
  flex: 1 1 auto;
  min-height: 420px;
  height: 480px;
  overflow: hidden;
  background: #fafafa;
}
.carto-preview-map > * {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.carto-preview-loading {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  font-size: 14px;
}
`;
const MAX_VISUAL_INDENT = 5;
const INDENT_PX = 18;

const TREE_EDITOR_CSS = `
.carto-tree-panel {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
  background: #fafbfc;
}
.carto-tree-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  background: #fff;
  border-bottom: 1px solid #e2e8f0;
}
.carto-tree-toolbar-title {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.carto-tree-toolbar-title strong {
  font-size: 15px;
  color: #0f172a;
}
.carto-tree-toolbar-title span {
  font-size: 12px;
  color: #64748b;
}
.carto-tree-toolbar-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.carto-tree-list {
  padding: 8px 0;
  max-height: min(70vh, 720px);
  overflow-y: auto;
  overflow-x: hidden;
}
.carto-tree-row {
  display: grid;
  grid-template-columns: auto auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  margin: 0 8px 4px;
  border-radius: 8px;
  background: #fff;
  border: 1px solid #e8edf2;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.carto-tree-row:hover {
  border-color: #cbd5e1;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
}
.carto-tree-row:focus-within {
  border-color: #0f766e;
  box-shadow: 0 0 0 2px rgba(15, 118, 110, 0.12);
}
.carto-tree-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #64748b;
  cursor: pointer;
  flex-shrink: 0;
}
.carto-tree-toggle:hover:not(:disabled) {
  background: #f1f5f9;
  color: #0f172a;
}
.carto-tree-toggle:disabled {
  opacity: 0.25;
  cursor: default;
}
.carto-tree-level {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  height: 24px;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.02em;
  flex-shrink: 0;
  white-space: nowrap;
}
.carto-tree-input {
  width: 100%;
  min-width: 0;
  padding: 8px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.4;
  background: #fff;
  color: #0f172a;
}
.carto-tree-input:focus {
  outline: none;
  border-color: #0f766e;
  box-shadow: 0 0 0 2px rgba(15, 118, 110, 0.15);
}
.carto-tree-input::placeholder {
  color: #94a3b8;
}
.carto-tree-row-actions {
  display: flex;
  gap: 4px;
  flex-shrink: 0;
}
.carto-tree-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 32px;
  padding: 0 10px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #fff;
  color: #475569;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
}
.carto-tree-icon-btn:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
  color: #0f172a;
}
.carto-tree-icon-btn--danger:hover {
  background: #fef2f2;
  border-color: #fecaca;
  color: #b91c1c;
}
.carto-tree-icon-btn--icononly {
  padding: 0;
  width: 32px;
}
.carto-tree-empty {
  padding: 48px 24px;
  text-align: center;
  color: #64748b;
}
.carto-tree-empty svg {
  opacity: 0.4;
  margin-bottom: 12px;
}
@media (max-width: 768px) {
  .carto-tree-row {
    grid-template-columns: auto auto minmax(0, 1fr);
    grid-template-rows: auto auto;
  }
  .carto-tree-row-actions {
    grid-column: 1 / -1;
    justify-content: flex-end;
    padding-top: 4px;
  }
  .carto-tree-icon-btn span.carto-tree-btn-label {
    display: none;
  }
}
`;

const LEVEL_COLORS = [
  { bg: "#ecfdf5", text: "#065f46", border: "#a7f3d0" },
  { bg: "#eff6ff", text: "#1e40af", border: "#bfdbfe" },
  { bg: "#f5f3ff", text: "#5b21b6", border: "#ddd6fe" },
  { bg: "#fff7ed", text: "#9a3412", border: "#fed7aa" },
  { bg: "#fdf2f8", text: "#9d174d", border: "#fbcfe8" },
  { bg: "#f1f5f9", text: "#334155", border: "#cbd5e1" },
];

function emptyNode() {
  return { label: "", children: [] };
}

function pathKey(path) {
  return path.join(".");
}

function treeStats(nodes) {
  let count = 0;
  let maxDepth = 0;

  function walk(list, depth) {
    for (const n of list || []) {
      count += 1;
      maxDepth = Math.max(maxDepth, depth + 1);
      walk(n.children, depth + 1);
    }
  }

  walk(nodes, 0);
  return { count, maxDepth };
}

function updateAtPath(tree, path, updater) {
  if (path.length === 1) {
    const idx = path[0];
    return tree.map((node, i) => (i === idx ? updater(node) : node));
  }
  const [idx, ...rest] = path;
  return tree.map((node, i) =>
    i === idx ? { ...node, children: updateAtPath(node.children || [], rest, updater) } : node,
  );
}

function flattenVisible(nodes, depth, path, collapsed) {
  const rows = [];
  (nodes || []).forEach((node, index) => {
    const currentPath = [...path, index];
    const key = pathKey(currentPath);
    const hasChildren = (node.children || []).length > 0;
    const isCollapsed = collapsed.has(key);
    rows.push({ node, depth, path: currentPath, key, hasChildren, isCollapsed });
    if (hasChildren && !isCollapsed) {
      rows.push(...flattenVisible(node.children, depth + 1, currentPath, collapsed));
    }
  });
  return rows;
}

function collectAllPaths(nodes, path = []) {
  const keys = [];
  (nodes || []).forEach((node, index) => {
    const currentPath = [...path, index];
    const key = pathKey(currentPath);
    if ((node.children || []).length > 0) {
      keys.push(key);
      keys.push(...collectAllPaths(node.children, currentPath));
    }
  });
  return keys;
}

function getNodeAtPath(tree, path) {
  let current = tree;
  let node = null;
  for (const idx of path) {
    node = current?.[idx];
    if (!node) return null;
    current = node.children || [];
  }
  return node;
}

function CartographyTreeEditor({ nodes, onChange, onFocusNode }) {
  const [collapsed, setCollapsed] = useState(new Set());

  const stats = useMemo(() => treeStats(nodes), [nodes]);
  const rows = useMemo(() => flattenVisible(nodes, 0, [], collapsed), [nodes, collapsed]);

  const toggleCollapse = (key) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const expandAll = () => setCollapsed(new Set());
  const collapseAll = () => setCollapsed(new Set(collectAllPaths(nodes)));

  const updateNodeLabel = (path, label) => {
    onFocusNode?.(path);
    onChange(updateAtPath(nodes, path, (node) => ({ ...node, label })));
  };

  const removeNode = (path) => {
    if (path.length === 1) {
      onChange(nodes.filter((_, i) => i !== path[0]));
      return;
    }
    const parentPath = path.slice(0, -1);
    const idx = path[path.length - 1];
    onChange(
      updateAtPath(nodes, parentPath, (node) => ({
        ...node,
        children: (node.children || []).filter((_, i) => i !== idx),
      })),
    );
  };

  const addChild = (path) => {
    const parent = getNodeAtPath(nodes, path);
    const newPath = [...path, (parent?.children || []).length];
    onChange(
      updateAtPath(nodes, path, (node) => ({
        ...node,
        children: [...(node.children || []), emptyNode()],
      })),
    );
    onFocusNode?.(newPath);
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.delete(pathKey(path));
      return next;
    });
  };

  const addRoot = () => {
    onFocusNode?.([nodes.length]);
    onChange([...nodes, emptyNode()]);
  };

  const levelStyle = (depth) => {
    const c = LEVEL_COLORS[Math.min(depth, LEVEL_COLORS.length - 1)];
    return { background: c.bg, color: c.text, border: `1px solid ${c.border}` };
  };

  const visualIndent = (depth) => Math.min(depth, MAX_VISUAL_INDENT) * INDENT_PX;

  return (
    <div className="carto-tree-panel">
      <div className="carto-tree-toolbar">
        <div className="carto-tree-toolbar-title">
          <strong>Arbre cartographie</strong>
          <span>
            {stats.count === 0
              ? "Aucun nœud — ajoutez un niveau 1 pour commencer"
              : `${stats.count} nœud${stats.count > 1 ? "s" : ""} · profondeur max ${stats.maxDepth}`}
          </span>
        </div>
        <div className="carto-tree-toolbar-actions">
          {stats.count > 0 && (
            <>
              <button type="button" className="ind-btn ind-btn-outline" onClick={expandAll}>
                <ChevronsUpDown size={14} /> Tout déplier
              </button>
              <button type="button" className="ind-btn ind-btn-outline" onClick={collapseAll}>
                <ChevronsDownUp size={14} /> Tout replier
              </button>
            </>
          )}
          <button type="button" className="ind-btn ind-btn-outline" onClick={addRoot}>
            <Plus size={14} /> Niveau 1
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="carto-tree-empty">
          <GitBranch size={40} strokeWidth={1.5} />
          <p style={{ margin: "0 0 8px", fontWeight: 600, color: "#334155" }}>Structure vide</p>
          <p style={{ margin: 0, fontSize: 14 }}>
            Ajoutez des nœuds niveau 1, puis des sous-niveaux sans limite de profondeur.
          </p>
        </div>
      ) : (
        <div className="carto-tree-list" role="tree" aria-label="Arbre cartographie">
          {rows.map(({ node, depth, path, key, hasChildren, isCollapsed }) => (
            <div
              key={key}
              className="carto-tree-row"
              role="treeitem"
              aria-level={depth + 1}
              aria-expanded={hasChildren ? !isCollapsed : undefined}
              style={{ marginLeft: visualIndent(depth) }}
            >
              <button
                type="button"
                className="carto-tree-toggle"
                onClick={() => hasChildren && toggleCollapse(key)}
                disabled={!hasChildren}
                aria-label={isCollapsed ? "Déplier" : "Replier"}
              >
                {hasChildren ? (
                  isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />
                ) : (
                  <span style={{ width: 16 }} />
                )}
              </button>

              <span className="carto-tree-level" style={levelStyle(depth)} title={`Niveau ${depth + 1}`}>
                N{depth + 1}
              </span>

              <input
                className="carto-tree-input"
                value={node.label || ""}
                onChange={(e) => updateNodeLabel(path, e.target.value)}
                onFocus={() => onFocusNode?.(path)}
                placeholder={`Libellé niveau ${depth + 1}`}
                aria-label={`Libellé niveau ${depth + 1}`}
              />

              <div className="carto-tree-row-actions">
                <button
                  type="button"
                  className="carto-tree-icon-btn"
                  onClick={() => addChild(path)}
                  title="Ajouter un sous-niveau"
                >
                  <Plus size={14} />
                  <span className="carto-tree-btn-label">Sous-niveau</span>
                </button>
                <button
                  type="button"
                  className="carto-tree-icon-btn carto-tree-icon-btn--danger carto-tree-icon-btn--icononly"
                  onClick={() => removeNode(path)}
                  aria-label="Supprimer ce nœud"
                  title="Supprimer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ObsCartographyDomainEditPage() {
  const { domainId } = useParams();
  const isNew = !domainId || domainId === "new";
  const navigate = useNavigate();
  const { user } = useAuth();
  const [obsDomainId, setObsDomainId] = useState("");
  const [domainLabel, setDomainLabel] = useState("");
  const [domainSlug, setDomainSlug] = useState("");
  const [availableDomains, setAvailableDomains] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [focusedPath, setFocusedPath] = useState(null);
  const [saving, setSaving] = useState(false);
  const rootColor = CARTOGRAPHY_PUBLIC_CONFIG.rootColor;
  const { runDelete, DeleteModal } = useObsDeleteModal();

  const previewDomainLabel = useMemo(() => {
    if (domainLabel) return domainLabel;
    const d = availableDomains.find((x) => String(x.id) === obsDomainId);
    return d?.label || "";
  }, [domainLabel, availableDomains, obsDomainId]);

  const previewDomainNode = useMemo(
    () => buildPreviewDomainNode(previewDomainLabel, nodes),
    [previewDomainLabel, nodes],
  );

  const labeledCount = useMemo(() => countLabeledNodes(nodes), [nodes]);

  const focusNodeId = useMemo(
    () => resolveFocusMindMapId(focusedPath, nodes),
    [focusedPath, nodes],
  );

  const selectedDomainMeta = useMemo(() => {
    if (!isNew) return { label: domainLabel, slug: domainSlug };
    const d = availableDomains.find((x) => String(x.id) === obsDomainId);
    return d ? { label: d.label, slug: d.slug } : { label: "", slug: "" };
  }, [isNew, domainLabel, domainSlug, availableDomains, obsDomainId]);

  const publicPreviewUrl = "/outils/cartographie";

  const loadAvailable = useCallback(async () => {
    const list = await obsAdminFetch("/cartography/domains/available");
    setAvailableDomains(Array.isArray(list) ? list : []);
  }, []);

  const load = useCallback(async () => {
    const d = await obsAdminFetch(`/cartography/domains/${domainId}`);
    setObsDomainId(String(d.obs_domain_id));
    setDomainLabel(d.label || "");
    setDomainSlug(d.slug || "");
    setNodes(Array.isArray(d.nodes) ? d.nodes : []);
  }, [domainId]);

  useEffect(() => {
    if (!can(user, "obs:manage")) return;
    if (isNew) loadAvailable().catch(imsError);
    else load().catch(imsError);
  }, [load, loadAvailable, user, isNew]);

  if (!can(user, "obs:manage")) return <p>Accès réservé.</p>;

  const selectableDomains = isNew ? availableDomains.filter((d) => !d.already_used) : availableDomains;

  const submit = async (e) => {
    e.preventDefault();
    if (isNew && !obsDomainId) {
      imsError(new Error("Sélectionnez un domaine d'action."));
      return;
    }
    setSaving(true);
    try {
      const payload = { nodes };
      if (isNew) {
        payload.obs_domain_id = Number(obsDomainId);
        await obsAdminFetch("/cartography/domains", { method: "POST", body: JSON.stringify(payload) });
        imsSuccess("Cartographie enregistrée pour le domaine d'action.");
      } else {
        await obsAdminFetch(`/cartography/domains/${domainId}`, { method: "PATCH", body: JSON.stringify(payload) });
        imsSuccess("Cartographie mise à jour.");
      }
      navigate("/ims/observatoire/cartographie/domaines");
    } catch (err) {
      imsError(err);
    } finally {
      setSaving(false);
    }
  };

  const removeCartography = async () => {
    if (isNew) return;
    setSaving(true);
    try {
      await runDelete({
        usageTotal: 0,
        confirmTitle: "Supprimer la cartographie",
        confirmLabelText: `la cartographie du domaine « ${domainLabel} »`,
        deleteRequest: () =>
          obsAdminFetch(`/cartography/domains/${domainId}`, { method: "DELETE" }),
        onSuccess: () => {
          imsSuccess("Cartographie supprimée pour ce domaine.");
          navigate("/ims/observatoire/cartographie/domaines");
        },
      });
    } catch (err) {
      imsError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <style>{IMS_CADRAGE_DETAIL_STYLES}</style>
      <style>{CARTO_EDIT_CSS}</style>
      <style>{TREE_EDITOR_CSS}</style>
      <style>{PREVIEW_CSS}</style>
      <div className="ind-detail obs-policy-edit">
        <nav className="obs-policy-edit__crumb" aria-label="Fil d'Ariane">
          <Link to="/ims/observatoire/cartographie/domaines">
            <ArrowLeft size={14} aria-hidden />
            Cartographie par domaine
          </Link>
          <span aria-hidden>›</span>
          <span>{isNew ? "Nouvelle cartographie" : "Modification"}</span>
          {selectedDomainMeta.slug ? (
            <>
              <span aria-hidden>›</span>
              <span>{selectedDomainMeta.slug}</span>
            </>
          ) : null}
        </nav>

        <header className="obs-policy-edit__hero">
          <div className="obs-policy-edit__hero-main">
            <div className="obs-policy-edit__eyebrow">Outil public · Cartographie</div>
            <div className="obs-policy-edit__slug">
              {isNew ? "Brouillon" : selectedDomainMeta.slug || `DOM-${obsDomainId || domainId}`}
            </div>
            {isNew ? (
              <select
                className="obs-carto-edit__domain-select"
                value={obsDomainId}
                onChange={(e) => setObsDomainId(e.target.value)}
                required
                aria-label="Domaine d'action"
              >
                <option value="">— Choisir un domaine d&apos;action —</option>
                {selectableDomains.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label} ({d.slug})
                  </option>
                ))}
              </select>
            ) : (
              <div className="obs-policy-edit__title-input obs-carto-edit__title-display" role="heading" aria-level={1}>
                {domainLabel}
              </div>
            )}
          </div>
          {!isNew && labeledCount > 0 ? (
            <div className="obs-policy-edit__hero-actions">
              <a
                href={publicPreviewUrl}
                target="_blank"
                rel="noreferrer"
                className="ind-btn ind-btn-ghost"
              >
                <ExternalLink size={15} /> Aperçu portail
              </a>
            </div>
          ) : null}
        </header>

        <form className="ind-card" onSubmit={submit}>
          <div className="carto-edit-layout">
            <CartographyTreeEditor
              nodes={nodes}
              onChange={setNodes}
              onFocusNode={setFocusedPath}
            />

            <div className="carto-edit-preview-sticky">
              <div className="carto-preview-panel">
                <div className="carto-preview-header">
                  <div className="carto-preview-header-title">
                    <Map size={18} />
                    Aperçu public
                  </div>
                  <span className="carto-preview-live">
                    <span className="carto-preview-live-dot" aria-hidden />
                    Live
                  </span>
                </div>
                <div className="carto-preview-map">
                  <Suspense
                    fallback={<div className="carto-preview-loading">Chargement de l&apos;aperçu…</div>}
                  >
                    <CartographyMindMap
                      domainNode={previewDomainNode}
                      rootColor={rootColor}
                      defaultZoom={0.95}
                      focusNodeId={focusNodeId}
                      gridPatternId="cartoAdminPreviewGrid"
                    />
                  </Suspense>
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: 24,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 8,
              flexWrap: "wrap",
            }}
          >
            {!isNew ? (
              <button
                type="button"
                className="ind-btn ind-btn-no"
                disabled={saving}
                onClick={removeCartography}
              >
                <Trash2 size={16} /> Supprimer la cartographie
              </button>
            ) : (
              <span />
            )}
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" className="ind-btn ind-btn-outline" onClick={() => navigate(-1)}>
                Annuler
              </button>
              <button type="submit" className="ind-btn ind-btn-ok" disabled={saving}>
                <Save size={16} /> {saving ? "Enregistrement…" : "Enregistrer"}
              </button>
            </div>
          </div>
        </form>
      </div>
      {DeleteModal}
    </>
  );
}
