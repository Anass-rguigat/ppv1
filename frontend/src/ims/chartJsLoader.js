import { useEffect, useState } from "react";

const CHART_JS_URL = "https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js";

/** Charge Chart.js une seule fois (même CDN que les indicateurs politique). */
export function useChartJsReady() {
  const [ready, setReady] = useState(
    () => typeof window !== "undefined" && Boolean(window.Chart),
  );

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    if (window.Chart) {
      setReady(true);
      return undefined;
    }

    const existing = document.querySelector('script[data-chartjs="true"]');
    if (existing) {
      const onLoad = () => setReady(true);
      existing.addEventListener("load", onLoad);
      return () => existing.removeEventListener("load", onLoad);
    }

    const script = document.createElement("script");
    script.src = CHART_JS_URL;
    script.dataset.chartjs = "true";
    script.onload = () => setReady(true);
    document.head.appendChild(script);
    return undefined;
  }, []);

  return ready;
}
