import { useEffect, useMemo, useState } from "react";
import FlexibleChart from "../FlexibleChart";

/** Un graphique régional avec liste déroulante des indicateurs de la région. */
export default function RegionalIndicatorSlot({ indicators = [], chartReady, emptyMessage = null }) {
  const list = useMemo(
    () => (Array.isArray(indicators) ? indicators.filter((x) => x?.labels?.length) : []),
    [indicators],
  );
  const [sel, setSel] = useState(0);

  useEffect(() => {
    setSel(0);
  }, [list]);

  const ind = list[sel] || list[0];
  if (!ind) {
    if (!emptyMessage) return null;
    return (
      <p className="rp-section-empty" role="status">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className="rp-chart-card" style={{ marginTop: 12 }}>
      <div className="rp-chart-card-hdr" style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
        <div>
          <div className="rp-chart-card-title">{ind.title || "Indicateur régional"}</div>
          <div className="rp-chart-card-sub">{ind.description || ""}</div>
        </div>
        {list.length > 1 ? (
          <select
            className="chart-indicator-select"
            value={sel}
            onChange={(e) => setSel(Number(e.target.value))}
          >
            {list.map((item, i) => (
              <option key={item.id || i} value={i}>
                {item.title || `Indicateur ${i + 1}`}
              </option>
            ))}
          </select>
        ) : null}
      </div>
      <div className="rp-chart-card-body">
        <FlexibleChart indicator={ind} chartReady={chartReady} />
      </div>
    </div>
  );
}
