import { useMemo, useState } from "react";
import FlexibleChart from "./FlexibleChart";

/** Deux emplacements visibles ; liste déroulante pour changer d'indicateur national. */
export default function NationalIndicatorsRow({ indicators = [], chartReady }) {
  const list = useMemo(
    () => (Array.isArray(indicators) ? indicators.filter((x) => x?.labels?.length) : []),
    [indicators],
  );
  const [sel0, setSel0] = useState(0);
  const [sel1, setSel1] = useState(list.length > 1 ? 1 : 0);

  if (!list.length) return null;

  const ind0 = list[sel0] || list[0];
  const ind1 = list[sel1] || list[0];

  const select = (value, onChange) => (
    <select
      className="chart-indicator-select"
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      aria-label="Choisir un indicateur"
    >
      {list.map((ind, i) => (
        <option key={ind.id || i} value={i}>
          {ind.title || `Indicateur ${i + 1}`}
        </option>
      ))}
    </select>
  );

  return (
    <div className="charts-row national-indicators-row">
      <div className="chart-card">
        <div className="chart-header">
          <div>
            <div className="chart-title">{ind0.title || "Indicateur national"}</div>
            <div className="chart-sub">{ind0.description || ""}</div>
          </div>
          {select(sel0, setSel0)}
        </div>
        <div className="chart-body">
          <FlexibleChart indicator={ind0} chartReady={chartReady} />
        </div>
      </div>
      {list.length > 1 ? (
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">{ind1.title || "Indicateur national"}</div>
              <div className="chart-sub">{ind1.description || ""}</div>
            </div>
            {select(sel1, setSel1)}
          </div>
          <div className="chart-body">
            <FlexibleChart indicator={ind1} chartReady={chartReady} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
