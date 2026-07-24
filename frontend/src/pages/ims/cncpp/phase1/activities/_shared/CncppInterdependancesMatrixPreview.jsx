import React, { useMemo, useState } from "react";
import { cncppEntriesToInterdependanceRows } from "../../../../../../ims/cncppMatrixAdapters";

const LINK_META = {
  synergie: { label: "Synergie", bg: "#d1fae5", color: "#065f46", border: "#a7f3d0", bar: "#059669" },
  complementarite: { label: "Complémentarité", bg: "#d1fae5", color: "#065f46", border: "#a7f3d0", bar: "#059669" },
  neutralite: { label: "Neutralité", bg: "#e2e8f0", color: "#334155", border: "#cbd5e1", bar: "#64748b" },
  chevauchement: { label: "Chevauchement", bg: "#ffedd5", color: "#9a3412", border: "#fed7aa", bar: "#ea580c" },
};

/**
 * Aperçu type portail public — tableau coloré des interdépendances (données CNCPP).
 */
export default function CncppInterdependancesMatrixPreview({ entries }) {
  const rows = useMemo(() => cncppEntriesToInterdependanceRows(entries), [entries]);
  const [filter, setFilter] = useState("all");

  const stats = useMemo(() => {
    const c = { synergie: 0, complementarite: 0, neutralite: 0, chevauchement: 0 };
    rows.forEach((r) => {
      if (c[r.linkType] != null) c[r.linkType] += 1;
    });
    return c;
  }, [rows]);

  const filtered = useMemo(
    () => (filter === "all" ? rows : rows.filter((r) => r.linkType === filter)),
    [rows, filter]
  );

  if (!rows.length) return null;

  return (
    <div className="cncpp-mi-preview">
      <div className="cncpp-mi-stats">
        <div className="cncpp-mi-stat">
          <strong>{rows.length}</strong>
          <span>Total</span>
        </div>
        {Object.entries(LINK_META).map(([key, meta]) => (
          <div key={key} className="cncpp-mi-stat" style={{ borderColor: meta.border }}>
            <strong style={{ color: meta.bar }}>{stats[key]}</strong>
            <span>{meta.label}</span>
          </div>
        ))}
      </div>

      <div className="cncpp-mi-filters">
        <button
          type="button"
          className={`cncpp-mi-pill${filter === "all" ? " is-active" : ""}`}
          onClick={() => setFilter("all")}
        >
          Tous
        </button>
        {Object.entries(LINK_META).map(([key, meta]) => (
          <button
            key={key}
            type="button"
            className={`cncpp-mi-pill${filter === key ? " is-active" : ""}`}
            style={
              filter === key
                ? { background: meta.bg, color: meta.color, borderColor: meta.border }
                : undefined
            }
            onClick={() => setFilter(key)}
          >
            {meta.label}
          </button>
        ))}
      </div>

      <div className="cncpp-mi-table-wrap">
        <table className="cncpp-mi-table">
          <thead>
            <tr>
              <th>Politique liée</th>
              <th>Département</th>
              <th>Nature du lien</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => {
              const meta = LINK_META[row.linkType] || LINK_META.neutralite;
              return (
                <tr key={row.id} style={{ borderLeft: `4px solid ${meta.bar}` }}>
                  <td>
                    <strong>{row.label}</strong>
                  </td>
                  <td>{row.department || "—"}</td>
                  <td>
                    <span
                      className="cncpp-mi-badge"
                      style={{ background: meta.bg, color: meta.color, borderColor: meta.border }}
                    >
                      {row.natureLienLabel || meta.label}
                    </span>
                  </td>
                  <td>{row.description || "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <style>{`
        .cncpp-mi-preview {
          margin: 0 0 20px;
          padding: 16px;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          background: #f8fafc;
        }
        .cncpp-mi-stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(88px, 1fr));
          gap: 8px;
          margin-bottom: 12px;
        }
        .cncpp-mi-stat {
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 10px 12px;
          display: grid;
          gap: 2px;
        }
        .cncpp-mi-stat strong { font-size: 18px; color: #0f172a; }
        .cncpp-mi-stat span { font-size: 11px; color: #64748b; }
        .cncpp-mi-filters {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 12px;
        }
        .cncpp-mi-pill {
          border: 1px solid #cbd5e1;
          background: #fff;
          color: #475569;
          border-radius: 999px;
          padding: 6px 12px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }
        .cncpp-mi-pill.is-active { border-color: #00402f; color: #00402f; }
        .cncpp-mi-table-wrap { overflow: auto; border-radius: 10px; border: 1px solid #e2e8f0; background: #fff; }
        .cncpp-mi-table { width: 100%; border-collapse: collapse; font-size: 13px; }
        .cncpp-mi-table th {
          text-align: left;
          padding: 10px 12px;
          background: #f1f5f9;
          color: #475569;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        .cncpp-mi-table td {
          padding: 12px;
          border-top: 1px solid #f1f5f9;
          vertical-align: top;
          color: #334155;
        }
        .cncpp-mi-badge {
          display: inline-block;
          padding: 3px 8px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 700;
          border: 1px solid;
        }
      `}</style>
    </div>
  );
}
