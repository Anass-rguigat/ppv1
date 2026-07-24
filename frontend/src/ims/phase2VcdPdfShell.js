/**
 * Gabarit PDF Phase 2 (en-tête / pied de page alignés sur le style interdépendances).
 * Code autonome — aucune modification de phase1Pdf.js.
 */
import vcdNavbarBg from "../assets/background.png";
import { DOMAINES_POLITIQUE } from "../pages/ims/cncpp/phase1/activities/policyMetaConstants";

const IMS_BRAND_BORDER = [226, 232, 240];
const VCD_NAVBAR_PUBLIC_HEADER_H_MM = 28;
const VCD_NAVBAR_PUBLIC_BAND_BOTTOM_MM = VCD_NAVBAR_PUBLIC_HEADER_H_MM + 1;
const VCD_PDF_BACKGROUND_NUDGE_UP_MM = 15.5;
const VCD_TEAL_DARK = [0, 64, 47];

const VCD_ICON_DOC_WHITE = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`;
const VCD_ICON_DOC_SVG = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#004226" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>`;
const VCD_ICON_CHECK_SVG = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#004226" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="16 10 11 15 8 12"/></svg>`;
const VCD_ICON_LANDMARK_SVG = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#004226" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7 12 2"/></svg>`;
const VCD_ICON_USER_PROFILE = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
const VCD_ICON_FOLDER = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`;
const VCD_ICON_CLOCK = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;

let _ministryNavbarJpegPromise = null;
let _vcdIconsPromise = null;

function safe(v) {
  if (v == null) return "";
  if (typeof v === "string") return v.trim();
  return String(v);
}

async function svgToPngDataUrl(svg) {
  const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);
  try {
    const img = await new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, 128, 128);
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function loadMinistryNavbarJpegDataUrl() {
  if (_ministryNavbarJpegPromise !== null) return _ministryNavbarJpegPromise;
  _ministryNavbarJpegPromise = (async () => {
    try {
      const base =
        typeof window !== "undefined" && window.location?.origin
          ? window.location.origin
          : "";
      const res = await fetch(`${base}/ministreinvestissement.jpg`, { cache: "force-cache" });
      if (!res.ok) return null;
      const blob = await res.blob();
      return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch {
      return null;
    }
  })();
  return _ministryNavbarJpegPromise;
}

export async function loadPhase2VcdIconsPngDataUrls() {
  if (_vcdIconsPromise) return _vcdIconsPromise;
  const icons = [
    { key: "doc", svg: VCD_ICON_DOC_SVG },
    { key: "check", svg: VCD_ICON_CHECK_SVG },
    { key: "landmark", svg: VCD_ICON_LANDMARK_SVG },
    { key: "user", svg: VCD_ICON_USER_PROFILE },
    { key: "folder", svg: VCD_ICON_FOLDER },
    { key: "clock", svg: VCD_ICON_CLOCK },
    { key: "docWhite", svg: VCD_ICON_DOC_WHITE },
  ];
  _vcdIconsPromise = (async () => {
    const results = {};
    for (const icon of icons) {
      results[icon.key] = await svgToPngDataUrl(icon.svg);
    }
    return results;
  })();
  return _vcdIconsPromise;
}

function paintPublicPageBackground(doc, pageWidth, pageHeight) {
  const n = VCD_PDF_BACKGROUND_NUDGE_UP_MM;
  try {
    doc.addImage(vcdNavbarBg, "PNG", 0, -n, pageWidth, pageHeight + n, undefined, "FAST");
  } catch {
    try {
      doc.addImage(vcdNavbarBg, "JPEG", 0, -n, pageWidth, pageHeight + n, undefined, "FAST");
    } catch {
      doc.setFillColor(252, 252, 254);
      doc.rect(0, 0, pageWidth, pageHeight, "F");
    }
  }
}

async function drawPublicNavbar(doc, pageWidth, margin) {
  const headerH = VCD_NAVBAR_PUBLIC_HEADER_H_MM;
  const NAV_TITLE_RGB = [0, 60, 45];
  const NAV_SUB_RGB = [61, 92, 84];

  doc.setDrawColor(IMS_BRAND_BORDER[0], IMS_BRAND_BORDER[1], IMS_BRAND_BORDER[2]);
  doc.setLineWidth(0.28);
  doc.line(0, VCD_NAVBAR_PUBLIC_BAND_BOTTOM_MM, pageWidth, VCD_NAVBAR_PUBLIC_BAND_BOTTOM_MM);

  const logoH = headerH - 2;
  const logoW = 58;
  const logoX = margin;
  const logoY = 1.5;
  const ministryDataUrl = await loadMinistryNavbarJpegDataUrl();
  if (ministryDataUrl) {
    try {
      doc.addImage(ministryDataUrl, "JPEG", logoX, logoY, logoW, logoH, undefined, "FAST");
    } catch {
      try {
        doc.addImage(ministryDataUrl, "PNG", logoX, logoY, logoW, logoH, undefined, "FAST");
      } catch {
        /* ignore */
      }
    }
  }

  const dividerX = logoX + logoW + 2;
  doc.setDrawColor(223, 232, 229);
  doc.setLineWidth(0.35);
  doc.line(dividerX, logoY, dividerX, logoY + logoH);

  const textX = dividerX + 4;
  const textAreaRight = pageWidth - margin;
  const textMaxW = Math.max(40, textAreaRight - textX);
  const logoCenterY = logoY + logoH / 2;

  const titleStr = "Data for Public Policy";
  const sub = "STRATEGIC PUBLIC POLICY INTELLIGENCE PLATFORM";

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  let titleFontPt = 13;
  let titleW =
    typeof doc.getTextWidth === "function" ? doc.getTextWidth(titleStr) : doc.getTextDimensions(titleStr).w;
  if (textX + titleW > textAreaRight) {
    doc.setFontSize(11);
    titleFontPt = 11;
    titleW =
      typeof doc.getTextWidth === "function" ? doc.getTextWidth(titleStr) : doc.getTextDimensions(titleStr).w;
  }
  const titleH = doc.getTextDimensions(titleStr).h;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.9);
  const subLines = doc.splitTextToSize(sub, textMaxW);
  const subLineGap = 1.15;
  let subBlockH = 0;
  subLines.forEach((ln, i) => {
    subBlockH += doc.getTextDimensions(ln).h;
    if (i < subLines.length - 1) subBlockH += subLineGap;
  });

  const titleSubGap = 2.2;
  const blockH = titleH + titleSubGap + subBlockH;
  let yTop = logoCenterY - blockH / 2;
  const yTextMin = 2.2;
  const yTextMax = headerH - 2.2 - blockH;
  yTop = Math.min(Math.max(yTop, yTextMin), Math.max(yTextMin, yTextMax));

  doc.setFont("helvetica", "bold");
  doc.setFontSize(titleFontPt);
  doc.setTextColor(NAV_TITLE_RGB[0], NAV_TITLE_RGB[1], NAV_TITLE_RGB[2]);
  doc.text(titleStr, textX, yTop, { baseline: "top" });

  let yLine = yTop + titleH + titleSubGap;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.9);
  doc.setTextColor(NAV_SUB_RGB[0], NAV_SUB_RGB[1], NAV_SUB_RGB[2]);
  subLines.forEach((ln, i) => {
    doc.text(ln, textX, yLine, { baseline: "top" });
    yLine += doc.getTextDimensions(ln).h + (i < subLines.length - 1 ? subLineGap : 0);
  });

  doc.setTextColor(0, 0, 0);
  return headerH + 5;
}

function editionDateStr(detail) {
  const raw = detail?.updated_at || detail?.created_at;
  let d;
  if (raw) {
    const t = Date.parse(raw);
    d = Number.isFinite(t) ? new Date(t) : new Date();
  } else {
    d = new Date();
  }
  try {
    const s = d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
    return `Date d'édition : ${s}`;
  } catch {
    return "Date d'édition : —";
  }
}

export function drawFooterBarsOnAllPages(doc, margin, pageWidth, pageHeight, detail) {
  const fh = 10;
  const yBar = pageHeight - fh;
  const total = doc.getNumberOfPages();
  const edition = editionDateStr(detail);
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setFillColor(VCD_TEAL_DARK[0], VCD_TEAL_DARK[1], VCD_TEAL_DARK[2]);
    doc.rect(0, yBar, pageWidth, fh, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.4);
    doc.setTextColor(255, 255, 255);
    doc.text("Document confidentiel — Usage interne uniquement", margin, yBar + 6.5);
    doc.text(edition, pageWidth - margin, yBar + 6.5, { align: "right" });
    doc.setFontSize(7);
    doc.text(`Page ${i} / ${total}`, pageWidth / 2, yBar + 6.5, { align: "center" });
    doc.setTextColor(0, 0, 0);
  }
}

export function formatDomainePolicyMetaPdf(pm) {
  const opt = DOMAINES_POLITIQUE.find((d) => d.value === pm?.domainePolitique);
  const base = opt?.label || safe(pm?.domainePolitique);
  if (pm?.domainePolitique === "Autre" && safe(pm?.domaineAutreTexte)) {
    return `${base || "Autre"} — ${safe(pm.domaineAutreTexte)}`;
  }
  return base || "—";
}

export function formalisationStatusLabelFr(status) {
  const s = safe(status).toLowerCase();
  if (s === "validated") return "Validée";
  if (s === "rejected") return "Rejetée";
  if (s === "in_review") return "En revue";
  return safe(status) || "—";
}

export async function initPhase2PublicPdfPage(doc) {
  const margin = 15;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  paintPublicPageBackground(doc, pageWidth, pageHeight);
  const y = await drawPublicNavbar(doc, pageWidth, margin);
  const vcdIcons = await loadPhase2VcdIconsPngDataUrls();
  return {
    margin,
    pageWidth,
    pageHeight,
    innerWidth: pageWidth - margin * 2,
    y,
    vcdIcons,
  };
}

export function finalizePhase2PublicPdf(doc, detail, ctx) {
  drawFooterBarsOnAllPages(doc, ctx.margin, ctx.pageWidth, ctx.pageHeight, detail);
}
