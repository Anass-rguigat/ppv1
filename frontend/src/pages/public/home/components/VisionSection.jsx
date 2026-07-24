import { useEffect, useRef, useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useHomePortalPolicies } from "../useHomePortalPolicies";

const GREEN = "#006233";
const DARK = "#0f172a";

const CX = 240; const CY = 240; const R_OUT = 228; const R_IN = 92;

const KPI_PAGE = 4;

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderKpiCard(ind, color) {
  return `
    <div class="vis-kpi-card" style="border-color:${color}25">
      <div class="vis-kpi-val">${escapeHtml(ind.value)}</div>
      <div class="vis-kpi-label">${escapeHtml(ind.label)}</div>
      <div class="vis-kpi-row">
        <span class="vis-kpi-annee">${escapeHtml(ind.annee)}</span>
      </div>
    </div>`;
}

function buildKpiCarouselInnerHtml(indicateurs, color, page) {
  const pages = Math.max(1, Math.ceil(indicateurs.length / KPI_PAGE));
  const safePage = Math.max(0, Math.min(page, pages - 1));
  const slice = indicateurs.slice(safePage * KPI_PAGE, safePage * KPI_PAGE + KPI_PAGE);
  const cols = Math.min(slice.length, KPI_PAGE);

  const controls =
    pages > 1
      ? `<div class="vis-kpi-controls" role="group" aria-label="Navigation des indicateurs">
          <button type="button" class="vis-kpi-nav-btn" id="visKpiPrev" aria-label="Indicateurs précédents"${
            safePage === 0 ? " disabled" : ""
          }>&#8592;</button>
          <div class="vis-kpi-dots" role="tablist" aria-label="Pages d'indicateurs">
            ${Array.from(
              { length: pages },
              (_, i) => `
              <button
                type="button"
                class="vis-kpi-dot${i === safePage ? " is-active" : ""}"
                data-kpi-page="${i}"
                role="tab"
                aria-selected="${i === safePage}"
                aria-label="Page ${i + 1} sur ${pages}"
              ></button>`,
            ).join("")}
          </div>
          <span class="vis-kpi-counter" aria-hidden>${safePage + 1}/${pages}</span>
          <button type="button" class="vis-kpi-nav-btn" id="visKpiNext" aria-label="Indicateurs suivants"${
            safePage >= pages - 1 ? " disabled" : ""
          }>&#8594;</button>
        </div>`
      : "";

  return `<div class="vis-kpi-grid vis-kpi-grid--cols-${cols}">
      ${slice.map((ind) => renderKpiCard(ind, color)).join("")}
    </div>
    ${controls}`;
}

const CSS = `
.vis-section{position:relative;width:100%;background:#fff;overflow:hidden;padding:5rem 0 clamp(1rem,2vw,2rem)}
.vis-scene{width:100%;position:relative;display:flex;align-items:center;height:64vh;min-height:440px}
.vis-wheel-layer{position:absolute;left:0;top:0;width:100%;height:100%;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:5;transition:transform .75s cubic-bezier(.77,0,.175,1)}
.vis-wheel-layer.shifted{transform:translateX(-28%)}
.vis-wheel-wrap{position:relative;width:480px;height:480px;pointer-events:all;flex-shrink:0}
.vis-canvas{position:absolute;top:0;left:0;cursor:pointer;border-radius:50%}
.vis-hub{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:118px;height:118px;border-radius:50%;background:#fff;border:1.5px solid rgba(0,0,0,.1);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:20;pointer-events:none}
.vis-hub-label{font-family:'DM Sans',sans-serif;font-weight:700;font-size:13px;letter-spacing:1.6px;line-height:1;color:#006233;text-transform:uppercase}
.vis-hub-sub{font-family:'DM Sans',sans-serif;font-size:9px;letter-spacing:1.1px;color:#0f172a;text-transform:uppercase;margin-top:5px;opacity:.6}
.vis-beam-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:6;opacity:0;transition:opacity .6s ease}
.vis-beam-svg.visible{opacity:1}
.vis-info-panel{position:absolute;right:0;top:0;width:52%;height:100%;padding:0 clamp(16px,2.5vw,28px);display:flex;flex-direction:column;justify-content:center;z-index:3;opacity:0;transform:translateX(30px);pointer-events:none;transition:opacity .5s .2s,transform .5s .2s}
.vis-info-panel.visible{opacity:1;transform:translateX(0);pointer-events:all}
.vis-panel-glass{width:100%;max-height:82vh;border-radius:20px;border:1px solid rgba(0,0,0,.07);overflow:hidden;display:flex;flex-direction:column;position:relative;background:#fff}
.vis-top-bar{height:3px;flex-shrink:0}
.vis-p-header{padding:18px 24px 14px;border-bottom:1px solid rgba(0,0,0,.07);flex-shrink:0;position:relative;overflow:hidden}
.vis-header-glow{position:absolute;right:-60px;top:-60px;width:200px;height:200px;border-radius:50%;filter:blur(60px);opacity:.07;pointer-events:none}
.vis-p-tag{font-family:'DM Sans',sans-serif;font-size:9px;letter-spacing:.3em;text-transform:uppercase;margin-bottom:8px;display:flex;align-items:center;gap:8px;font-weight:700}
.vis-tag-line{width:18px;height:2px;flex-shrink:0;border-radius:2px}
.vis-p-title{font-family:'Sora',sans-serif;font-size:clamp(.95rem,1.6vw,1.3rem);font-weight:800;line-height:1.2;color:#0D1F1A;margin-bottom:6px;letter-spacing:-.02em}
.vis-p-ministere{font-family:'DM Sans',sans-serif;font-size:12px;line-height:1.6;color:#2e4a42;max-height:120px;overflow-y:auto;padding-right:4px;scrollbar-width:thin;scrollbar-color:rgba(0,98,51,0.3) transparent}
.vis-p-ministere::-webkit-scrollbar{width:4px}
.vis-p-ministere::-webkit-scrollbar-track{background:transparent}
.vis-p-ministere::-webkit-scrollbar-thumb{background:rgba(0,98,51,0.2);border-radius:4px}
.vis-p-body{flex:1;overflow-y:auto;padding:16px 20px 16px;max-height:calc(82vh - 220px);scrollbar-width:thin;scrollbar-color:rgba(0,98,51,0.25) transparent}
.vis-p-body::-webkit-scrollbar{width:5px}
.vis-p-body::-webkit-scrollbar-track{background:transparent;margin:8px 0}
.vis-p-body::-webkit-scrollbar-thumb{background:rgba(0,98,51,0.2);border-radius:10px}
.vis-p-body::-webkit-scrollbar-thumb:hover{background:rgba(0,98,51,0.35)}
.vis-p-footer{border-top:1px solid rgba(0,0,0,.07);padding:12px 18px;display:flex;flex-wrap:wrap;gap:8px;flex-shrink:0;background:rgba(0,0,0,.015)}
.vis-f-nav{display:flex;gap:6px}
.vis-f-nav-btn{width:32px;height:32px;border:1px solid rgba(0,0,0,.1);background:rgba(0,0,0,.02);border-radius:7px;color:#0f172a;font-size:14px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s}
.vis-f-nav-btn:hover{background:rgba(0,0,0,.06)}
.vis-f-btn{flex:1;height:44px;border-radius:10px;font-family:'DM Sans',sans-serif;font-size:12px;font-weight:700;letter-spacing:.1em;border:none;display:flex;align-items:center;justify-content:center;gap:6px;padding:0 16px;cursor:pointer;transition:all .2s}
.vis-f-btn-outline{background:transparent!important;border:1px solid rgba(0,98,51,.35)!important;color:#006233}
.vis-f-btn-outline:hover{background:rgba(0,98,51,.06)!important}
.vis-f-btn-fill{color:#fff}
.vis-kpi-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:4px}
.vis-kpi-grid--cols-1{grid-template-columns:1fr}
.vis-kpi-grid--cols-2{grid-template-columns:repeat(2,1fr)}
.vis-kpi-grid--cols-3{grid-template-columns:repeat(3,1fr)}
.vis-kpi-grid--cols-4{grid-template-columns:repeat(4,1fr)}
.vis-kpi-card{border-radius:12px;padding:10px 11px 8px;border:1px solid rgba(0,0,0,.07);background:#F9FCFB;display:flex;flex-direction:column;gap:4px;align-items:stretch}
.vis-kpi-val{font-family:'Sora',sans-serif;font-size:1.25rem;font-weight:800;letter-spacing:-.02em;line-height:1.1;color:#006233}
.vis-kpi-label{font-family:'DM Sans',sans-serif;font-size:10px;color:#3d5249;line-height:1.35}
.vis-kpi-row{display:flex;justify-content:flex-end;align-items:center;margin-top:2px;padding-top:6px;border-top:1px solid rgba(0,0,0,.06)}
.vis-kpi-annee{font-family:'DM Sans',sans-serif;font-size:10px;font-weight:700;letter-spacing:.08em;color:#006233}
.vis-kpi-carousel{display:flex;flex-direction:column;gap:10px}
.vis-kpi-controls{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;padding-top:2px}
.vis-kpi-nav-btn{width:30px;height:30px;border:1px solid rgba(0,0,0,.1);background:#fff;border-radius:8px;color:#006233;font-size:13px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s,border-color .15s}
.vis-kpi-nav-btn:hover:not(:disabled){background:rgba(0,98,51,.08);border-color:rgba(0,98,51,.25)}
.vis-kpi-nav-btn:disabled{opacity:.35;cursor:not-allowed}
.vis-kpi-dots{display:flex;align-items:center;gap:5px}
.vis-kpi-dot{width:7px;height:7px;padding:0;border:none;border-radius:100px;background:rgba(0,98,51,.22);cursor:pointer;transition:width .25s ease,background .2s ease}
.vis-kpi-dot.is-active{width:22px;background:linear-gradient(90deg,#00402f,#006233)}
.vis-kpi-counter{font-family:'DM Sans',sans-serif;font-size:10px;font-weight:700;letter-spacing:.06em;color:#4a6860;min-width:2.4rem;text-align:center}
.vis-horizon-badge{display:inline-flex;align-items:center;gap:5px;padding:4px 12px;border-radius:100px;font-family:'DM Sans',sans-serif;font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;margin-bottom:12px}
.vis-section-label{font-family:'DM Sans',sans-serif;font-size:9px;font-weight:700;letter-spacing:.28em;text-transform:uppercase;color:#4a6860;margin-bottom:8px}
.vis-mobile-hint{display:none;text-align:center;font-family:'DM Sans',sans-serif;font-size:12px;color:rgba(15,61,50,.72);letter-spacing:.06em;padding:6px 0 12px}
@media(max-width:1100px){
  .vis-section{padding:3.2rem 0 1.2rem}
  .vis-scene{height:auto;min-height:unset;align-items:flex-start;gap:14px}
  .vis-wheel-layer{position:relative;width:100%;height:auto;padding:12px 0 8px;transform:none!important}
  .vis-wheel-layer.shifted{transform:none!important}
  .vis-wheel-wrap{width:420px;height:420px}
  .vis-canvas{width:420px!important;height:420px!important}
  .vis-beam-svg{display:none!important}
  .vis-mobile-hint{display:block}
  .vis-info-panel{position:relative;width:100%;height:auto;padding:0 clamp(1rem,3vw,1.5rem) 1.3rem;transform:translateY(16px)}
  .vis-info-panel.visible{transform:translateY(0)}
  .vis-panel-glass{max-height:none}
  .vis-p-body{max-height:none}
}
@media(max-width:768px){
  .vis-section{padding:4rem 0 1.5rem}
  .vis-scene{flex-direction:column;height:auto;min-height:unset;align-items:stretch}
  .vis-wheel-layer{position:relative;width:100%;height:auto;padding:16px 0 8px;transform:none!important}
  .vis-wheel-layer.shifted{transform:none!important}
  .vis-wheel-wrap{width:360px;height:360px}
  .vis-canvas{width:360px!important;height:360px!important}
  .vis-beam-svg{display:none!important}
  .vis-mobile-hint{display:block}
  .vis-info-panel{position:relative;width:100%;height:auto;padding:0 clamp(1rem,4vw,1.5rem) 1.5rem;transform:translateY(16px);transition:opacity .4s,transform .4s}
  .vis-info-panel.visible{transform:translateY(0)}
  .vis-panel-glass{max-height:none;border-radius:16px}
  .vis-p-body{overflow-y:visible;max-height:none}
  .vis-kpi-grid{grid-template-columns:1fr 1fr}
  .vis-p-footer{flex-direction:column;padding:16px;gap:10px}
  .vis-f-btn{width:100%;height:52px;font-size:13px;border-radius:12px}
}
`;

function useInViewOnce(ref, rootMargin = "-60px") {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || inView) return;

    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setInView(true);
        observer.disconnect();
      },
      { rootMargin, threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [inView, rootMargin]);

  return inView;
}

export default function VisionSection({ content }) {
  const navigate = useNavigate();
  const { visionData, loading } = useHomePortalPolicies();
  const visionDataRef = useRef(visionData);
  visionDataRef.current = visionData;

  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const sceneRef = useRef(null);
  const canvasRef = useRef(null);
  const beamSvgRef = useRef(null);
  const wheelLayerRef = useRef(null);
  const infoPanelRef = useRef(null);
  const panelGlassRef = useRef(null);
  const topBarRef = useRef(null);
  const hGlowRef = useRef(null);
  const tagLineRef = useRef(null);
  const tagTextRef = useRef(null);
  const pTitleRef = useRef(null);
  const pMinistereRef = useRef(null);
  const pBodyRef = useRef(null);
  const pFooterRef = useRef(null);
  const isMobileRef = useRef(false);

  useEffect(() => {
    const check = () => { isMobileRef.current = window.innerWidth <= 768; };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const hdrIn = useInViewOnce(headerRef, "-60px");
  const S = useRef({
    activeIdx: -1,
    spinAngle: 0,
    targetSpin: 0,
    isSpinning: false,
    panelOpen: false,
    kpiPage: 0,
    lastKpiPanelIdx: -1,
  });

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, 480, 480);
    const { activeIdx, spinAngle } = S.current;
    const data = visionDataRef.current;
    const N = data.length;
    if (!N) return;
    const SLICE = (2 * Math.PI) / N;

    // Orbit rings
    [R_IN + 3, R_OUT - 1].forEach((r) => {
      ctx.beginPath();
      ctx.arc(CX, CY, r, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(0,0,0,0.06)";
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Divider lines
    for (let i = 0; i < N; i++) {
      const a = i * SLICE - Math.PI / 2 + spinAngle - SLICE / 2;
      ctx.beginPath();
      ctx.moveTo(CX + R_IN * Math.cos(a), CY + R_IN * Math.sin(a));
      ctx.lineTo(CX + R_OUT * Math.cos(a), CY + R_OUT * Math.sin(a));
      ctx.strokeStyle = "rgba(0,0,0,0.07)";
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }

    // Sectors
    data.forEach((s, i) => {
      const mid = i * SLICE - Math.PI / 2 + spinAngle;
      const startA = mid - SLICE / 2;
      const endA = mid + SLICE / 2;
      const isAct = i === activeIdx;
      const rOut = isAct ? R_OUT + 12 : R_OUT;

      ctx.beginPath();
      ctx.arc(CX, CY, rOut, startA, endA);
      ctx.arc(CX, CY, R_IN + 4, endA, startA, true);
      ctx.closePath();

      if (isAct) {
        ctx.save();
        ctx.shadowColor = "rgba(15, 23, 42, 0.14)";
        ctx.shadowBlur = 16;
        ctx.shadowOffsetX = 3;
        ctx.shadowOffsetY = 5;
        const grd = ctx.createRadialGradient(CX, CY, R_IN, CX, CY, rOut);
        grd.addColorStop(0, `${s.color}18`);
        grd.addColorStop(1, `${s.color}38`);
        ctx.fillStyle = grd;
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        ctx.strokeStyle = `${s.color}CC`;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.fillStyle = activeIdx === -1 ? "rgba(248,250,252,0.95)" : "rgba(241,245,249,0.88)";
        ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,0.06)";
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      // Label — two lines for long names
      const labelR = (R_IN + 4 + rOut) / 2;
      const lx = CX + labelR * Math.cos(mid);
      const ly = CY + labelR * Math.sin(mid);
      ctx.save();
      ctx.translate(lx, ly);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const words = s.name.split(" ");
      const lines = [];
      let current = "";
      words.forEach((w) => {
        const test = current ? `${current} ${w}` : w;
        if (test.length > 14 && current) { lines.push(current); current = w; }
        else current = test;
      });
      if (current) lines.push(current);
      const lineH = isAct ? 14 : 12;
      const totalH = lines.length * lineH;

      ctx.font = `${isAct ? "700" : "500"} ${isAct ? 12 : 10}px 'DM Sans', sans-serif`;
      ctx.fillStyle = isAct ? s.color : "#334155";
      lines.forEach((line, li) => {
        ctx.fillText(line, 0, -totalH / 2 + li * lineH + lineH / 2);
      });
      ctx.restore();
    });
  }, []);

  const updateBeam = useCallback(() => {
    if (isMobileRef.current) return;
    const { activeIdx, spinAngle } = S.current;
    if (activeIdx < 0) return;
    const data = visionDataRef.current;
    const N = data.length;
    if (!N) return;
    const SLICE = (2 * Math.PI) / N;
    const beamSVG = beamSvgRef.current;
    const wrap = canvasRef.current?.parentElement;
    const glass = panelGlassRef.current;
    const scene = sceneRef.current;
    if (!beamSVG || !wrap || !glass || !scene) return;

    const scR = scene.getBoundingClientRect();
    const wr = wrap.getBoundingClientRect();
    const pr = glass.getBoundingClientRect();
    const cx = wr.left + wr.width / 2 - scR.left;
    const cy = wr.top + wr.height / 2 - scR.top;
    const sc = wr.width / 480;
    const cardTop = pr.top - scR.top;
    const cardBottom = pr.bottom - scR.top;
    const cardLeft = pr.left - scR.left;
    const wheelRight = wr.left - scR.left + (wr.width * (CX + R_OUT + 18)) / 480;

    const clipRect = beamSVG.querySelector("#visClipRect");
    if (!clipRect) return;
    clipRect.setAttribute("x", String(wheelRight));
    clipRect.setAttribute("y", "0");
    clipRect.setAttribute("width", String(Math.max(0, cardLeft - wheelRight)));
    clipRect.setAttribute("height", String(scR.height));

    const mid = activeIdx * SLICE - Math.PI / 2 + spinAngle;
    const rOut = (R_OUT + 16) * sc;
    const a1 = mid - SLICE / 2 + 0.03;
    const a2 = mid + SLICE / 2 - 0.03;
    const e1x = cx + rOut * Math.cos(a1);
    const e1y = cy + rOut * Math.sin(a1);
    const e2x = cx + rOut * Math.cos(a2);
    const e2y = cy + rOut * Math.sin(a2);
    const tipX = cx + rOut * Math.cos(mid);
    const tipY = cy + rOut * Math.sin(mid);
    const pts = [`${e1x},${e1y}`, `${tipX},${tipY}`, `${e2x},${e2y}`, `${cardLeft},${cardBottom}`, `${cardLeft},${cardTop}`].join(" ");

    beamSVG.querySelector("#visBeamGlow")?.setAttribute("points", pts);
    beamSVG.querySelector("#visBeamFill")?.setAttribute("points", pts);
    const line1 = beamSVG.querySelector("#visLine1");
    const line2 = beamSVG.querySelector("#visLine2");
    if (line1) {
      line1.setAttribute("x1", String(e1x));
      line1.setAttribute("y1", String(e1y));
      line1.setAttribute("x2", String(cardLeft));
      line1.setAttribute("y2", String(cardTop));
    }
    if (line2) {
      line2.setAttribute("x1", String(e2x));
      line2.setAttribute("y1", String(e2y));
      line2.setAttribute("x2", String(cardLeft));
      line2.setAttribute("y2", String(cardBottom));
    }
    beamSVG.classList.add("visible");
  }, []);

  const updateKpiBlock = useCallback(() => {
    const st = S.current;
    const s = visionDataRef.current[st.activeIdx];
    const inner = document.getElementById("visKpiCarouselInner");
    if (!inner || !s?.indicateurs?.length) return;
    inner.innerHTML = buildKpiCarouselInnerHtml(s.indicateurs, s.color, st.kpiPage);
  }, []);

  const showPanel = useCallback((idx) => {
    const s = visionDataRef.current[idx];
    if (!s) return;

    const topBar = topBarRef.current;
    const panelGlass = panelGlassRef.current;
    const hGlow = hGlowRef.current;
    const tagLine = tagLineRef.current;
    const tagText = tagTextRef.current;
    const pTitle = pTitleRef.current;
    const pMinistere = pMinistereRef.current;
    const pBody = pBodyRef.current;
    const pFooter = pFooterRef.current;
    const infoPanel = infoPanelRef.current;
    if (!topBar || !panelGlass || !hGlow || !tagLine || !tagText || !pTitle || !pMinistere || !pBody || !pFooter || !infoPanel) {
      return;
    }

    topBar.style.background = `linear-gradient(90deg,${s.color},${s.color}44,transparent)`;
    panelGlass.style.borderColor = `${s.color}30`;
    hGlow.style.background = s.color;
    tagLine.style.background = s.color;
    tagText.style.color = s.color;
    tagText.textContent = s.tag;
    pTitle.textContent = s.name;

    // Description with scroll
    pMinistere.textContent = s.description || "";
    pMinistere.style.color = "#3d5249";

    const ministryBlock = s.ministere
      ? `<div style="margin-bottom:14px">
        <div class="vis-section-label">Ministère responsable</div>
        <div style="font-family:'DM Sans',sans-serif;font-size:12px;line-height:1.6;color:#1d2d29;border:1px solid ${s.color}20;background:${s.color}08;border-radius:10px;padding:10px 12px;">
          ${escapeHtml(s.ministere)}
        </div>
      </div>`
      : "";

    const horizonBlock = s.horizon
      ? `<div style="margin-bottom:14px">
        <div class="vis-section-label">Horizon stratégique</div>
        <span class="vis-horizon-badge" style="background:${s.color}15;color:${s.color};border:1px solid ${s.color}30">
          <svg width="10" height="10" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4" fill="none" stroke="${s.color}" stroke-width="1.5"/><line x1="5" y1="2" x2="5" y2="5" stroke="${s.color}" stroke-width="1.5" stroke-linecap="round"/><line x1="5" y1="5" x2="7" y2="6.5" stroke="${s.color}" stroke-width="1.5" stroke-linecap="round"/></svg>
          Horizon ${escapeHtml(s.horizon)}
        </span>
      </div>`
      : "";

    const st = S.current;
    if (st.lastKpiPanelIdx !== idx) {
      st.kpiPage = 0;
      st.lastKpiPanelIdx = idx;
    }

    const kpiBlock =
      s.indicateurs?.length > 0
        ? `<div id="visKpiBlock">
        <div class="vis-section-label">Indicateurs de performance</div>
        <div class="vis-kpi-carousel" id="visKpiCarouselInner">
          ${buildKpiCarouselInnerHtml(s.indicateurs, s.color, st.kpiPage)}
        </div>
      </div>`
        : "";

    pBody.innerHTML = `${ministryBlock}${horizonBlock}${kpiBlock || `<p style="font-family:'DM Sans',sans-serif;font-size:13px;color:#64748b;margin:0">Aucun détail complémentaire pour cette politique.</p>`}`;

    pFooter.innerHTML = `
      <div class="vis-f-nav">
        <button class="vis-f-nav-btn" id="visFootPrev" aria-label="Précédent">&#8592;</button>
        <button class="vis-f-nav-btn" id="visFootNext" aria-label="Suivant">&#8594;</button>
      </div>
      <button class="vis-f-btn vis-f-btn-fill" id="visFootExplore" style="background:${s.color}">Explorer →</button>
    `;

    infoPanel.classList.add("visible");
    if (isMobileRef.current) {
      setTimeout(() => infoPanel.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    }
    queueMicrotask(() => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => updateBeam());
      });
    });
  }, [updateBeam]);

  const spinTo = useCallback((idx) => {
    const N = visionDataRef.current.length;
    if (!N) return;
    const SLICE = (2 * Math.PI) / N;
    const st = S.current;
    if (st.isSpinning) return;
    const safeIdx = ((idx % N) + N) % N;
    st.activeIdx = safeIdx;
    const targetAngle = isMobileRef.current ? Math.PI : Math.PI / 2;
    const newSpin = targetAngle - safeIdx * SLICE;
    let delta = newSpin - st.spinAngle;
    while (delta > Math.PI) delta -= 2 * Math.PI;
    while (delta < -Math.PI) delta += 2 * Math.PI;
    st.targetSpin = st.spinAngle + delta;
    st.isSpinning = true;
    const start = st.spinAngle;
    const end = st.targetSpin;
    const dur = 620;
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min((now - t0) / dur, 1);
      const e = t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
      st.spinAngle = start + (end - start) * e;
      draw();
      if (t < 1) requestAnimationFrame(step);
      else {
        st.spinAngle = end;
        st.isSpinning = false;
        draw();
        if (!isMobileRef.current) wheelLayerRef.current?.classList.add("shifted");
        st.panelOpen = true;
        showPanel(safeIdx);
        if (!isMobileRef.current) {
          setTimeout(updateBeam, 780);
        }
      }
    };
    requestAnimationFrame(step);
  }, [draw, showPanel, updateBeam]);

  const prev = useCallback(() => {
    const N = visionDataRef.current.length;
    if (!N) return;
    spinTo((S.current.activeIdx <= 0 ? N : S.current.activeIdx) - 1);
  }, [spinTo]);

  const next = useCallback(() => {
    const N = visionDataRef.current.length;
    if (!N) return;
    spinTo((S.current.activeIdx + 1) % N);
  }, [spinTo]);

  useEffect(() => {
    const wheel = wheelLayerRef.current;
    const panel = infoPanelRef.current;
    const onWheelTransitionEnd = (e) => {
      if (e.target !== wheel) return;
      if (e.propertyName !== "transform") return;
      updateBeam();
    };
    const onPanelTransitionEnd = (e) => {
      if (e.target !== panel) return;
      if (!panel.classList.contains("visible")) return;
      if (e.propertyName !== "opacity" && e.propertyName !== "transform") return;
      updateBeam();
    };
    wheel?.addEventListener("transitionend", onWheelTransitionEnd);
    panel?.addEventListener("transitionend", onPanelTransitionEnd);
    return () => {
      wheel?.removeEventListener("transitionend", onWheelTransitionEnd);
      panel?.removeEventListener("transitionend", onPanelTransitionEnd);
    };
  }, [updateBeam]);

  useEffect(() => {
    S.current.activeIdx = -1;
    S.current.panelOpen = false;
    wheelLayerRef.current?.classList.remove("shifted");
    infoPanelRef.current?.classList.remove("visible");
    beamSvgRef.current?.classList.remove("visible");
    draw();
  }, [visionData, draw]);

  useEffect(() => {
    if (loading || visionData.length === 0) return;

    draw();
    const canvas = canvasRef.current;
    if (!canvas) return;

    const onCanvasClick = (e) => {
      const data = visionDataRef.current;
      const N = data.length;
      if (!N) return;
      const SLICE = (2 * Math.PI) / N;
      const rect = canvas.getBoundingClientRect();
      const sc = rect.width / 480;
      const mx = (e.clientX - rect.left) / sc - CX;
      const my = (e.clientY - rect.top) / sc - CY;
      const dist = Math.sqrt(mx * mx + my * my);
      if (dist < R_IN || dist > R_OUT + 20) return;
      const angle = Math.atan2(my, mx);
      for (let i = 0; i < N; i++) {
        const mid = i * SLICE - Math.PI / 2 + S.current.spinAngle;
        let diff = angle - mid;
        while (diff > Math.PI) diff -= 2 * Math.PI;
        while (diff < -Math.PI) diff += 2 * Math.PI;
        if (Math.abs(diff) < SLICE / 2) { spinTo(i); break; }
      }
    };

    const onKey = (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next();
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") prev();
    };

    const onPanelClick = (e) => {
      if (e.target.id === "visFootPrev") prev();
      if (e.target.id === "visFootNext") next();
      if (e.target.id === "visFootExplore") {
        const item = visionDataRef.current[S.current.activeIdx];
        if (item?.href) navigate(item.href);
        return;
      }

      const st = S.current;
      const item = visionDataRef.current[st.activeIdx];
      const kpiCount = item?.indicateurs?.length || 0;
      const kpiPages = Math.max(1, Math.ceil(kpiCount / KPI_PAGE));
      if (e.target.id === "visKpiPrev" && st.kpiPage > 0) {
        st.kpiPage -= 1;
        updateKpiBlock();
        return;
      }
      if (e.target.id === "visKpiNext" && st.kpiPage < kpiPages - 1) {
        st.kpiPage += 1;
        updateKpiBlock();
        return;
      }
      const dot = e.target.closest?.("[data-kpi-page]");
      if (dot) {
        const page = Number.parseInt(dot.getAttribute("data-kpi-page"), 10);
        if (!Number.isNaN(page) && page >= 0 && page < kpiPages) {
          st.kpiPage = page;
          updateKpiBlock();
        }
      }
    };

    canvas.addEventListener("click", onCanvasClick);
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onPanelClick);
    return () => {
      canvas.removeEventListener("click", onCanvasClick);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onPanelClick);
    };
  }, [draw, next, prev, spinTo, navigate, loading, visionData.length, updateKpiBlock]);

  const visionSubtitle = content?.subtitle || "Politiques Publiques";
  const visionTitle = content?.title || "Aperçu des principales";
  const visionTitleAccent = content?.title_accent || "politiques publiques";
  const visionDescription =
    content?.description ||
    "Les politiques publiques fondées sur les données sont plus efficaces, plus inclusives et plus durables. Elles permettent au gouvernement d'être plus agile et mieux préparé aux différentes crises.";

  if (!loading && visionData.length === 0) {
    return null;
  }

  return (
    <>
      <style>{CSS}</style>
      <section ref={sectionRef} className="vis-section" id="vision-wheel">

        {/* ── Header ── */}
        <div
          ref={headerRef}
          style={{
            position: "relative",
            zIndex: 10,
            maxWidth: 1360,
            margin: "0 auto",
            padding: "0 clamp(1.25rem,5vw,3.5rem)",
            marginBottom: "clamp(0.5rem,1vw,1rem)",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 20,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "'Sora', sans-serif",
                fontSize: "0.58rem",
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#9A7828",
                marginBottom: 8,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span
                style={{
                  width: 24,
                  height: 2,
                  background: "linear-gradient(90deg,#C9A03D,transparent)",
                  borderRadius: 2,
                  display: "inline-block",
                }}
              />
              {visionSubtitle}
            </div>
            <h2
              style={{
                fontFamily: "'Sora', sans-serif",
                fontSize: "clamp(1.6rem, 2.5vw, 2.2rem)",
                fontWeight: 800,
                color: "#0D1F1A",
                letterSpacing: "-0.03em",
                lineHeight: 1.2,
                margin: 0,
                opacity: hdrIn ? 1 : 0,
                transform: hdrIn ? "translateY(0)" : "translateY(22px)",
                transition: "opacity 0.78s ease 0.08s, transform 0.78s ease 0.08s",
              }}
            >
              {visionTitle}{" "}
              <span style={{ color: "#00402f" }}>{visionTitleAccent}</span>
            </h2>
            <p
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "0.88rem",
                color: "#2e4a42",
                marginTop: 6,
                maxWidth: 560,
                lineHeight: 1.7,
              }}
            >
              {visionDescription}
            </p>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              flexShrink: 0,
              opacity: hdrIn ? 1 : 0,
              transition: "opacity 0.4s ease 0.3s",
            }}
          >
            {[
              { label: "Politique précédente", Icon: ArrowLeft, fn: prev },
              { label: "Politique suivante", Icon: ArrowRight, fn: next },
            ].map(({ label, Icon, fn }) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                disabled={loading || visionData.length === 0}
                onClick={fn}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  border: "1px solid rgba(0,0,0,0.10)",
                  background: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: DARK,
                  cursor: "pointer",
                  transition: "background .15s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "#F0F6F4")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "#ffffff")}
              >
                <Icon size={18} strokeWidth={2} />
              </button>
            ))}
          </div>
        </div>

        <p className="vis-mobile-hint">Appuyez sur une politique pour explorer</p>

        {loading ? (
          <div
            style={{
              maxWidth: 1360,
              margin: "0 auto",
              padding: "2rem clamp(1.25rem,5vw,3.5rem)",
              textAlign: "center",
              fontFamily: "'DM Sans', sans-serif",
              color: "#64748b",
            }}
          >
            Chargement des politiques publiques…
          </div>
        ) : (
        <div className="vis-scene" ref={sceneRef}>

          {/* Beam SVG */}
          <svg
            ref={beamSvgRef}
            className="vis-beam-svg"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="visBeamGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor={GREEN} stopOpacity="0.7" />
                <stop offset="100%" stopColor={GREEN} stopOpacity="0.04" />
              </linearGradient>
              <filter id="visBf" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="18" />
              </filter>
              <clipPath id="visGapClip">
                <rect id="visClipRect" x="0" y="0" width="0" height="0" />
              </clipPath>
            </defs>
            <g clipPath="url(#visGapClip)">
              <polygon id="visBeamGlow" fill="url(#visBeamGrad)" filter="url(#visBf)" opacity="0.9" />
              <polygon id="visBeamFill" fill="url(#visBeamGrad)" opacity="0.28" />
              <line id="visLine1" stroke={GREEN} strokeWidth="1.5" opacity="0.5" />
              <line id="visLine2" stroke={GREEN} strokeWidth="1.5" opacity="0.5" />
            </g>
          </svg>

          {/* Wheel */}
          <div className="vis-wheel-layer" ref={wheelLayerRef}>
            <div className="vis-wheel-wrap">
              <canvas ref={canvasRef} className="vis-canvas" width={480} height={480} />
              <div className="vis-hub">
                <span className="vis-hub-label">Politiques</span>
                <span className="vis-hub-sub">Publiques</span>
              </div>
            </div>
          </div>

          {/* Info Panel */}
          <div className="vis-info-panel" ref={infoPanelRef}>
            <div className="vis-panel-glass" ref={panelGlassRef}>
              <div className="vis-top-bar" ref={topBarRef} />
              <div className="vis-p-header">
                <div className="vis-header-glow" ref={hGlowRef} />
                <div className="vis-p-tag">
                  <div className="vis-tag-line" ref={tagLineRef} />
                  <span ref={tagTextRef} />
                </div>
                <div className="vis-p-title" ref={pTitleRef} />
                <div className="vis-p-ministere" ref={pMinistereRef} />
              </div>
              <div className="vis-p-body" ref={pBodyRef}>
                <p
                  style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: 13,
                    color: "#3a524a",
                    textAlign: "center",
                    padding: "1.5rem 0",
                  }}
                >
                  Cliquez sur une politique pour afficher la fiche détail.
                </p>
              </div>
              <div className="vis-p-footer" ref={pFooterRef} />
            </div>
          </div>
        </div>
        )}
      </section>
    </>
  );
}