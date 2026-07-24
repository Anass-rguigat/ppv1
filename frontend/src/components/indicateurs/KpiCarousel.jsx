import { useEffect, useState } from "react";
import ObsCarouselShell from "./ObsCarouselShell";

const PAGE = 4;

export default function KpiCarousel({ kpis, className = "", regionKey = "" }) {
  const items = Array.isArray(kpis) ? kpis.filter((k) => k && (k.value || k.value_display)) : [];
  const [page, setPage] = useState(0);

  useEffect(() => {
    setPage(0);
  }, [kpis, regionKey]);

  if (!items.length) return null;

  const pages = Math.max(1, Math.ceil(items.length / PAGE));
  const slice = items.slice(page * PAGE, page * PAGE + PAGE);

  return (
    <ObsCarouselShell
      className={`kpi-carousel ${className}`.trim()}
      page={page}
      pages={pages}
      onPageChange={setPage}
      ariaLabel="Navigation des indicateurs clés"
    >
      <div
        className="kpi-row"
        style={{ gridTemplateColumns: `repeat(${Math.min(slice.length, PAGE)}, 1fr)` }}
      >
        {slice.map((cell, i) => (
          <div key={cell.id ?? `${regionKey || "kpi"}-${page}-${cell.label || i}`} className="kpi-cell">
            <div className="kpi-label">
              {cell.icon ? <span className="mat">{cell.icon}</span> : null}
              {cell.label || "—"}
            </div>
            <div className="kpi-value up">{cell.value || cell.value_display}</div>
            {cell.sub ? <div className="kpi-sub">{cell.sub}</div> : null}
          </div>
        ))}
      </div>
    </ObsCarouselShell>
  );
}
