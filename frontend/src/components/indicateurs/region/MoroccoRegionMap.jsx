import { useEffect, useMemo, useState } from "react";
import * as topojson from "topojson-client";
import { geoCentroid } from "d3-geo";
import { REGIONS, MA_ID_TO_SLUG, SLUG_TO_KEY } from "../../../data/indicateurRegiondata";

const TOPOJSON_URL = "https://cdn.jsdelivr.net/npm/morocco-map@1.0.0/data/regions.json";
const GEOJSON_FALLBACK_URL = "/maroc.geojson";

const REGION_NAME_TO_SLUG = {
  "Tanger-Tetouan-Hoceima": "tanger-tetouan-al-hoceima",
  Oriental: "oriental",
  "Fes-Meknes": "fes-meknes",
  "Rabat-Sale-Kenitra": "rabat-sale-kenitra",
  "Beni Mellal-Khenifra": "beni-mellal-khenifra",
  "Casablanca-Settat": "casablanca-settat",
  "Marrakech-Safi": "marrakech-safi",
  "Daraa-Tafilelt": "draa-tafilalet",
  "Souss Massa": "souss-massa",
  "Guelmim-Oued Noun": "guelmim-oued-noun",
  "Laayoune-Saguia Hamra": "laayoune-sakia-el-hamra",
  "Dakhla-Oued Eddahab": "dakhla-oued-ed-dahab",
};

const MAP_REGION_ORDER = [
  "dakhla-oued-ed-dahab",
  "laayoune-sakia-el-hamra",
  "guelmim-oued-noun",
  "souss-massa",
  "draa-tafilalet",
  "oriental",
  "tanger-tetouan-al-hoceima",
  "fes-meknes",
  "rabat-sale-kenitra",
  "beni-mellal-khenifra",
  "casablanca-settat",
  "marrakech-safi",
];

const MOROCCO_BBOX = { minLon: -15.5, maxLon: -0.5, minLat: 21, maxLat: 36.5 };

function normalizeRegionSlug(value) {
  return (value || "").toLowerCase().trim().replace(/\s+/g, "-");
}

function regionKeyToSlug(regionKey) {
  return REGIONS[regionKey]?.slug || "";
}

function projectToSvg(lon, lat, width, height) {
  const { minLon, maxLon, minLat, maxLat } = MOROCCO_BBOX;
  const x = ((lon - minLon) / (maxLon - minLon)) * width;
  const y = ((maxLat - lat) / (maxLat - minLat)) * height;
  return { x, y };
}

function ringToPathD(ring, width, height) {
  if (!ring || ring.length < 2) return "";
  const [first, ...rest] = ring;
  const start = projectToSvg(first[0], first[1], width, height);
  let d = `M ${start.x} ${start.y}`;
  for (const pt of rest) {
    const p = projectToSvg(pt[0], pt[1], width, height);
    d += ` L ${p.x} ${p.y}`;
  }
  d += " Z";
  return d;
}

function geometryToPathD(geometry, width, height) {
  if (!geometry?.coordinates) return "";
  const coords = geometry.coordinates;
  if (geometry.type === "Polygon") return ringToPathD(coords[0], width, height);
  if (geometry.type === "MultiPolygon") {
    return coords
      .map((polygon) => ringToPathD(polygon?.[0], width, height))
      .filter(Boolean)
      .join(" ");
  }
  return "";
}

function centroidOfRing(ring) {
  if (!ring || ring.length === 0) return null;
  let sumLon = 0;
  let sumLat = 0;
  let n = 0;
  for (const pt of ring) {
    sumLon += pt[0];
    sumLat += pt[1];
    n += 1;
  }
  return n ? [sumLon / n, sumLat / n] : null;
}

function ringArea(ring) {
  if (!ring || ring.length < 3) return 0;
  let area = 0;
  const n = ring.length;
  for (let i = 0; i < n; i += 1) {
    const j = (i + 1) % n;
    area += ring[i][0] * ring[j][1];
    area -= ring[j][0] * ring[i][1];
  }
  return Math.abs(area) / 2;
}

function geometryToCentroid(geometry) {
  if (!geometry?.coordinates) return null;
  const c = geometry.coordinates;
  if (geometry.type === "Polygon" && c[0]) return centroidOfRing(c[0]);
  if (geometry.type === "MultiPolygon" && c.length) {
    let best = { area: 0, centroid: null };
    for (const polygon of c) {
      const ring = polygon?.[0];
      if (!ring) continue;
      const area = ringArea(ring);
      if (area > best.area) best = { area, centroid: centroidOfRing(ring) };
    }
    return best.centroid;
  }
  return null;
}

function getGeoCentroid(geometry) {
  if (!geometry) return null;
  try {
    const [lon, lat] = geoCentroid({ type: "Feature", geometry });
    return [lon, lat];
  } catch {
    return geometryToCentroid(geometry);
  }
}

function parseTopoJson(topology) {
  if (!topology?.objects?.regions) return null;
  try {
    return topojson.feature(topology, topology.objects.regions);
  } catch {
    return null;
  }
}

function featuresFromGeoJson(geo, viewBoxWidth, viewBoxHeight) {
  if (!geo?.features) return [];
  const bySlug = {};
  geo.features.forEach((f) => {
    const name = f.properties?.region;
    const slug = name ? REGION_NAME_TO_SLUG[name] || normalizeRegionSlug(name) : null;
    if (!slug) return;
    const pathD = geometryToPathD(f.geometry, viewBoxWidth, viewBoxHeight);
    const cent = getGeoCentroid(f.geometry);
    const labelPos = cent ? projectToSvg(cent[0], cent[1], viewBoxWidth, viewBoxHeight) : null;
    bySlug[slug] = { slug, pathD, labelPos };
  });
  return MAP_REGION_ORDER.map((slug, index) => {
    const f = bySlug[slug];
    return f ? { ...f, number: index + 1 } : null;
  }).filter(Boolean);
}

function featuresFromTopoJson(geo, viewBoxWidth, viewBoxHeight) {
  if (!geo?.features) return [];
  const bySlug = {};
  geo.features.forEach((f) => {
    const slug = f.id ? MA_ID_TO_SLUG[f.id] : null;
    if (!slug) return;
    const pathD = geometryToPathD(f.geometry, viewBoxWidth, viewBoxHeight);
    const cent = getGeoCentroid(f.geometry);
    const labelPos = cent ? projectToSvg(cent[0], cent[1], viewBoxWidth, viewBoxHeight) : null;
    bySlug[slug] = { slug, pathD, labelPos };
  });
  return MAP_REGION_ORDER.map((slug, index) => {
    const f = bySlug[slug];
    return f ? { ...f, number: index + 1 } : null;
  }).filter(Boolean);
}

/**
 * Carte des régions du Maroc (sélection, états actifs / désactivés).
 * @param {string[] | null | undefined} enabledRegionKeys — si défini, seules ces clés (ex. casablanca) sont cliquables ; les autres sont grisées.
 * @param {string} [svgId] — id du SVG (éviter les doublons si plusieurs cartes sur la page).
 * @param {"default"|"contain"} [mapFit] — `contain` : marges + zone de dessin bornée (évite tout rognage).
 */
export function MoroccoMap({
  selectedKey,
  onSelectRegion,
  enabledRegionKeys = null,
  svgId = "rp-moroccoMapSVG",
  /** `contain` : marges + boîte de mise à l’échelle (TDB domaines) pour ne jamais rogner la carte */
  mapFit = "default",
}) {
  const [geo, setGeo] = useState(null);
  const [isTopo, setIsTopo] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hoveredSlug, setHoveredSlug] = useState(null);
  const viewBoxWidth = 440;
  const viewBoxHeight = 560;

  const enabledSet = useMemo(() => {
    if (enabledRegionKeys == null) return null;
    return new Set(enabledRegionKeys);
  }, [enabledRegionKeys]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch(TOPOJSON_URL)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("TopoJSON failed"))))
      .then((topology) => {
        if (cancelled) return;
        const geojson = parseTopoJson(topology);
        if (geojson) {
          setGeo(geojson);
          setIsTopo(true);
        } else {
          throw new Error("TopoJSON parse failed");
        }
      })
      .catch(() => {
        if (cancelled) return null;
        return fetch(GEOJSON_FALLBACK_URL)
          .then((r) => (r.ok ? r.json() : Promise.reject(new Error("Map data failed"))))
          .then((data) => {
            if (cancelled) return;
            setGeo(data);
            setIsTopo(false);
          });
      })
      .catch((err) => {
        if (!cancelled) setError(err?.message || "Map unavailable");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const features = useMemo(() => {
    if (!geo) return [];
    return isTopo
      ? featuresFromTopoJson(geo, viewBoxWidth, viewBoxHeight)
      : featuresFromGeoJson(geo, viewBoxWidth, viewBoxHeight);
  }, [geo, isTopo]);

  const selectedSlug = regionKeyToSlug(selectedKey);
  const activeSlug = normalizeRegionSlug(selectedSlug || "");

  const wrapClassName =
    mapFit === "contain" ? "rp-map-svg-wrap rp-map-svg-wrap--contain" : "rp-map-svg-wrap";

  const wrapContent = (node) =>
    mapFit === "contain" ? <div className="rp-map-fit-box">{node}</div> : node;

  if (loading) {
    return (
      <div className={wrapClassName}>
        {wrapContent(
          <div className="rp-map-loading">
            <div className="rp-map-loading-spin" />
            <p>Chargement de la carte…</p>
          </div>,
        )}
      </div>
    );
  }

  if (error || features.length === 0) {
    return (
      <div className={wrapClassName}>
        {wrapContent(
          <div className="rp-map-loading">
            <p>Carte indisponible. Vérifiez la connexion ou ajoutez `maroc.geojson` dans `public`.</p>
          </div>,
        )}
      </div>
    );
  }

  return (
    <div className={wrapClassName}>
      {wrapContent(
        <svg
          id={svgId}
          className="rp-morocco-map-svg"
          viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
          preserveAspectRatio="xMidYMid meet"
          xmlns="http://www.w3.org/2000/svg"
        >
          {features.map(({ slug, pathD, number, labelPos }) => {
            const regionKey = SLUG_TO_KEY[slug];
            const isAllowed = !enabledSet || (regionKey && enabledSet.has(regionKey));
            const isHighlighted = isAllowed && (activeSlug === slug || hoveredSlug === slug);
            return (
              <g
                key={slug}
                style={{ opacity: isAllowed ? 1 : 0.38 }}
                onMouseEnter={() => isAllowed && setHoveredSlug(slug)}
                onMouseLeave={() => setHoveredSlug(null)}
              >
                <path
                  d={pathD}
                  className={`rp-map-region${!isAllowed ? " rp-map-region--disabled" : ""}${isHighlighted ? " selected" : ""}`}
                  data-key={regionKey}
                  data-slug={slug}
                  role={isAllowed ? "button" : "presentation"}
                  tabIndex={isAllowed ? 0 : -1}
                  aria-disabled={!isAllowed}
                  aria-label={`Région ${number}: ${slug.replace(/-/g, " ")}${!isAllowed ? " (aucun KPI ni graphique régional pour cette politique)" : ""}`}
                  aria-pressed={isAllowed && activeSlug === slug}
                  onClick={() => {
                    if (!isAllowed || !regionKey) return;
                    onSelectRegion(regionKey);
                  }}
                  onKeyDown={(e) => {
                    if (!isAllowed || !regionKey) return;
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectRegion(regionKey);
                    }
                  }}
                />
                {labelPos && (
                  <text x={labelPos.x} y={labelPos.y} className="rp-map-label">
                    {number}
                  </text>
                )}
              </g>
            );
          })}
        </svg>,
      )}
    </div>
  );
}
