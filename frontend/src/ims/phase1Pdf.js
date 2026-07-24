import { jsPDF } from "jspdf";
import bgDocument from "../assets/background_document_interdependances.png";
import vcdNavbarBg from "../assets/background.png";
import { DOMAINES_POLITIQUE, formatPolicyHorizonRange } from "../pages/ims/cncpp/phase1/activities/policyMetaConstants";
import { phase1DetailDisplayPayload } from "../pages/ims/cncpp/phase1/activities/_shared/phase1DetailViewPrimitives";
import { VCD_NOTE_SECTIONS } from "../pages/ims/cncpp/phase1/activities/validation-cadrage/validationCadrageDetailSchema";
import { pickProblematiquesContenu } from "../pages/ims/cncpp/phase1/activities/validationProblematiquesBridge";

/**
 * Document header lockup (PDF): forest icon, near-black title, muted teal caps tagline.
 * Matrix body copy still uses IMS_BRAND_SUB for readability.
 */
const IMS_BRAND_ICON_BG = [0, 66, 38]; // #004426
const IMS_BRAND_TITLE = [0, 17, 34]; // #001122
const IMS_HEADER_TAGLINE = [102, 153, 153]; // #669999
const IMS_BRAND_SUB = [100, 116, 139]; // #64748B — intro paragraphs
const IMS_BRAND_BORDER = [226, 232, 240]; // #E2E8F0

/** Bandeau public PDF (logo ministère + « Data for Public Policy ») — hauteur alignée sur la navbar. */
const VCD_NAVBAR_PUBLIC_HEADER_H_MM = 28;
/** Bas du bandeau : ligne horizontale sous le bloc logo / marque. */
const VCD_NAVBAR_PUBLIC_BAND_BOTTOM_MM = VCD_NAVBAR_PUBLIC_HEADER_H_MM + 1;
/**
 * Décale `background.png` vers le haut (mm). ~0,6 cm au-dessus du réglage neutre pour coller le motif au bord haut du bandeau.
 */
const VCD_PDF_BACKGROUND_NUDGE_UP_MM = 15.5;

const VCD_ICON_DOC_WHITE = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`;

const GLOBE_ICON_SVG = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`;

const VCD_ICON_DOC_SVG = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#004226" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>`;
const VCD_ICON_CHECK_SVG = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#004226" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="16 10 11 15 8 12"/></svg>`;
const VCD_ICON_LANDMARK_SVG = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#004226" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7 12 2"/></svg>`;

const VCD_ICON_ENJEU = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#0d9488" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
const VCD_ICON_SHIELD = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#0d9488" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`;
const VCD_ICON_ALERT = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#0d9488" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
const VCD_ICON_TARGET = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#0d9488" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`;
const VCD_ICON_MAP = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#0d9488" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>`;
const VCD_ICON_REPEAT = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#0d9488" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`;
const VCD_ICON_USERS = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#0d9488" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
const VCD_ICON_CALENDAR = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#0d9488" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`;
const VCD_ICON_USER_PROFILE = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
const VCD_ICON_FOLDER = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`;
const VCD_ICON_CLOCK = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
const VCD_ICON_LINK = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`;

let _globeIconPngDataUrlPromise = null;

async function loadGlobeIconPngDataUrl() {
  if (_globeIconPngDataUrlPromise) return _globeIconPngDataUrlPromise;
  _globeIconPngDataUrlPromise = (async () => {
    const svgBlob = new Blob([GLOBE_ICON_SVG], { type: "image/svg+xml;charset=utf-8" });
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
  })();
  return _globeIconPngDataUrlPromise;
}

async function loadVcdIconsPngDataUrls() {
  const icons = [
    { key: "doc", svg: VCD_ICON_DOC_SVG },
    { key: "check", svg: VCD_ICON_CHECK_SVG },
    { key: "landmark", svg: VCD_ICON_LANDMARK_SVG },
    { key: "enjeu", svg: VCD_ICON_ENJEU },
    { key: "interventions", svg: VCD_ICON_SHIELD },
    { key: "consequences", svg: VCD_ICON_ALERT },
    { key: "objectifs", svg: VCD_ICON_TARGET },
    { key: "champ", svg: VCD_ICON_MAP },
    { key: "interactions", svg: VCD_ICON_REPEAT },
    { key: "gouvernance", svg: VCD_ICON_USERS },
    { key: "temporel", svg: VCD_ICON_CALENDAR },
    { key: "user", svg: VCD_ICON_USER_PROFILE },
    { key: "folder", svg: VCD_ICON_FOLDER },
    { key: "clock", svg: VCD_ICON_CLOCK },
    { key: "link", svg: VCD_ICON_LINK },
    { key: "docWhite", svg: VCD_ICON_DOC_WHITE },
  ];
  const results = {};
  for (const icon of icons) {
    const svgBlob = new Blob([icon.svg], { type: "image/svg+xml;charset=utf-8" });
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
      results[icon.key] = canvas.toDataURL("image/png");
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  return results;
}

let _faviconPngDataUrlPromise = null;

/** Coat of arms from `public/favicon.svg`, rasterized for jsPDF. */
async function loadFaviconPngDataUrl() {
  if (_faviconPngDataUrlPromise) return _faviconPngDataUrlPromise;
  _faviconPngDataUrlPromise = (async () => {
    const res = await fetch("/favicon.svg", { cache: "force-cache" });
    const svgText = await res.text();
    const svgBlob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    try {
      const img = await new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = url;
      });
      const canvas = document.createElement("canvas");
      const targetW = 320;
      const scale = targetW / (img.width || targetW);
      canvas.width = Math.max(64, Math.round((img.width || targetW) * scale));
      canvas.height = Math.max(64, Math.round((img.height || targetW) * scale));
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL("image/png");
    } finally {
      URL.revokeObjectURL(url);
    }
  })();
  return _faviconPngDataUrlPromise;
}

let _ministryNavbarJpegPromise = null;

/** Logo bandeau public (`Navbar.jsx` → `/ministreinvestissement.jpg`). */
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
    } catch (_e) {
      return null;
    }
  })();
  return _ministryNavbarJpegPromise;
}

/** Fond document : `background.png` sur toute la page (comme le visuel plateforme). */
function paintValidationCadrageFullBackground(doc, pageWidth, pageHeight) {
  const n = VCD_PDF_BACKGROUND_NUDGE_UP_MM;
  try {
    doc.addImage(vcdNavbarBg, "PNG", 0, -n, pageWidth, pageHeight + n, undefined, "FAST");
  } catch (_e) {
    try {
      doc.addImage(vcdNavbarBg, "JPEG", 0, -n, pageWidth, pageHeight + n, undefined, "FAST");
    } catch (_e2) {
      doc.setFillColor(252, 252, 254);
      doc.rect(0, 0, pageWidth, pageHeight, "F");
    }
  }
}

/** Bandeau public : logo + marque sur le même fond `background.png` que la page (pas de rectangle blanc). */
async function drawValidationCadragePublicNavbar(doc, pageWidth, margin) {
  const headerH = VCD_NAVBAR_PUBLIC_HEADER_H_MM;
  const NAV_TITLE_RGB = [0, 60, 45]; // #003c2d — .brand-title
  const NAV_SUB_RGB = [61, 92, 84]; // #3d5c54 — .brand-subtitle

  doc.setDrawColor(IMS_BRAND_BORDER[0], IMS_BRAND_BORDER[1], IMS_BRAND_BORDER[2]);
  doc.setLineWidth(0.28);
  doc.line(0, VCD_NAVBAR_PUBLIC_BAND_BOTTOM_MM, pageWidth, VCD_NAVBAR_PUBLIC_BAND_BOTTOM_MM);

  /* Bloc gauche : visuel officiel (même source que la navbar publique) */
  const logoH = headerH - 2;
  const logoW = 58;
  const logoX = margin;
  const logoY = 1.5;
  const ministryDataUrl = await loadMinistryNavbarJpegDataUrl();
  if (ministryDataUrl) {
    try {
      doc.addImage(ministryDataUrl, "JPEG", logoX, logoY, logoW, logoH, undefined, "FAST");
    } catch (_e) {
      try {
        doc.addImage(ministryDataUrl, "PNG", logoX, logoY, logoW, logoH, undefined, "FAST");
      } catch (_e2) {
        /* ignore */
      }
    }
  }

  const dividerX = logoX + logoW + 2;
  doc.setDrawColor(223, 232, 229); // #dfe8e5 — .brand-divider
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

async function drawImsSidebarBrandHeader(doc, pageWidth, margin) {
  const padY = 5.5;
  const contentH = 15.5;
  const headerH = padY + contentH + padY;
  const vCenter = headerH / 2;

  const iconMm = 11.2;
  const iconR = 2.45;
  const iconInset = 1.15;
  const iconX = margin;
  const iconY = vCenter - iconMm / 2;

  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageWidth, headerH, "F");

  doc.setDrawColor(12, 12, 14);
  doc.setLineWidth(0.4);
  doc.line(0, 0.18, pageWidth, 0.18);

  doc.setFillColor(IMS_BRAND_ICON_BG[0], IMS_BRAND_ICON_BG[1], IMS_BRAND_ICON_BG[2]);
  doc.roundedRect(iconX, iconY, iconMm, iconMm, iconR, iconR, "F");

  try {
    const globePng = await loadGlobeIconPngDataUrl();
    const g = iconMm - iconInset * 2;
    doc.addImage(globePng, "PNG", iconX + iconInset, iconY + iconInset, g, g);
  } catch (_e) {
    // optional
  }

  const gapIconSep = 3.6;
  const sepX = iconX + iconMm + gapIconSep;
  const sepTop = iconY + 0.85;
  const sepBot = iconY + iconMm - 0.85;
  doc.setDrawColor(IMS_BRAND_BORDER[0], IMS_BRAND_BORDER[1], IMS_BRAND_BORDER[2]);
  doc.setLineWidth(0.22);
  doc.line(sepX, sepTop, sepX, sepBot);

  const textX = sepX + 4.5;
  const titleSize = 14.5;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(titleSize);
  doc.setTextColor(IMS_BRAND_TITLE[0], IMS_BRAND_TITLE[1], IMS_BRAND_TITLE[2]);

  // Center text vertically relative to the icon (vCenter + ~0.5 adjustment)
  doc.text("Data for Public Policy", textX, vCenter + 1.8);

  const crestMm = 15;
  const crestX = pageWidth - margin - crestMm;
  const crestY = vCenter - crestMm / 2;
  try {
    const faviconPng = await loadFaviconPngDataUrl();
    doc.addImage(faviconPng, "PNG", crestX, crestY, crestMm, crestMm);
  } catch (_e) {
    // optional
  }

  doc.setDrawColor(IMS_BRAND_BORDER[0], IMS_BRAND_BORDER[1], IMS_BRAND_BORDER[2]);
  doc.setLineWidth(0.25);
  doc.line(0, headerH, pageWidth, headerH);

  return headerH + 3;
}

const PP_DEFAULT_HERO = {
  title: "MATRICE DES INTERDÉPENDANCES",
  subtitle:
    "Cette matrice identifie et décrit les liens d'interdépendance entre les politiques publiques afin de favoriser la cohérence, la complémentarité et l'efficacité de leur mise en œuvre.",
  underlineWord: "MATRICE",
};

const PP_PARTIES_HERO = {
  title: "MATRICE DES PARTIES PRENANTES",
  subtitle:
    "Visualisation des parties prenantes selon leur niveau d'implication : Cocréer (cœur de décision), Concerter, Consulter et Informer, autour de l'intitulé de la politique publique.",
  underlineWord: "MATRICE",
};

const PP_RISQUES_HERO = {
  title: "MATRICE DES RISQUES",
  subtitle:
    "Chaque risque est positionné selon sa cote d'impact (axe horizontal) et la probabilité de survenance (axe vertical), comme sur l'outil public Matrice des risques.",
  underlineWord: "MATRICE",
};

/** PDF validation de cadrage — titre seul (pas de sous-titre). */
const VCD_PDF_HERO = {
  title: "NOTE DE CADRAGE",
  subtitle: "",
  underlineWord: "NOTE",
};

/** PDF note de cadrage (validation) — même titre que l’exemple SNI. */
const CGC_PDF_HERO = {
  title: "NOTE DE CADRAGE",
  subtitle: "",
  underlineWord: "NOTE",
};

const CGC_PROB_SECTION_IDS = ["enjeu", "interventions", "consequences", "objectifs"];
const CGC_PP_TABLE_COLUMNS = [
  { key: "nom", label: "Partie prenante", w: 2.2 },
  { key: "categorie", label: "Catégorie", w: 1.2 },
  { key: "implication", label: "Niveau d'implication", w: 1.4 },
  { key: "criticite", label: "Criticité", w: 1 },
];

const VCD_TEAL = [15, 118, 110];
const VCD_TEAL_DARK = [19, 78, 74];
const VCD_SURFACE = [248, 250, 252];
const VCD_BORDER = [226, 232, 240];

/** Taille image PNG matrice risques (alignée visuellement sur `MatriceRisques.jsx` — Matrix3D). */
const RISK_MATRICE_W = 700;
const RISK_MATRICE_H = 640;

/**
 * Matrix title + intro on the page background (no white band, no side decor).
 * Style SNI (Times, noir, centré) si title === NOTE DE CADRAGE ou hero.sniStyle.
 */
function drawMatrixHeroSection(doc, margin, innerWidth, startY, hero = PP_DEFAULT_HERO) {
  const padTop = 5;
  const padBottom = 2;
  const padX = margin;
  const title = hero.title;
  const subtitle = hero.subtitle;
  const underlineWord = hero.underlineWord || "MATRICE";
  const isSniTitle = Boolean(hero.sniStyle) || title === "NOTE DE CADRAGE";
  const pageWidth = doc.internal.pageSize.getWidth();
  const centerX = pageWidth / 2;

  if (isSniTitle) {
    const titleSize = hero.titleSize || 22;
    const titleBaseline = startY + padTop + 8;
    doc.setFont("times", "bold");
    doc.setFontSize(titleSize);
    doc.setTextColor(0, 0, 0);
    const titleLines = doc.splitTextToSize(String(title || ""), Math.max(80, innerWidth));
    doc.text(titleLines, centerX, titleBaseline, { align: "center" });
    const titleH = Math.max(1, titleLines.length) * 8;
    return titleBaseline + titleH + 2 + padBottom;
  }

  const titleSize = 20;
  const subtitleSize = 9.5;
  const titleBaseline = startY + padTop + 6.2;
  const underlineY = titleBaseline + 2.35;
  const underlineH = 1;
  const gapAfterRule = 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(subtitleSize);
  const subtitleMaxW = innerWidth;
  const splitSubtitle = doc.splitTextToSize(subtitle, Math.max(80, subtitleMaxW));
  const lineGap = 4.35;
  const subtitleFirstBaseline = underlineY + underlineH + gapAfterRule + 3.25;
  const blockBottom =
    subtitleFirstBaseline + Math.max(0, splitSubtitle.length - 1) * lineGap + 5 + padBottom;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(titleSize);
  doc.setTextColor(IMS_BRAND_TITLE[0], IMS_BRAND_TITLE[1], IMS_BRAND_TITLE[2]);
  doc.text(title, padX, titleBaseline);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(titleSize);
  const wUnder =
    typeof doc.getTextWidth === "function"
      ? doc.getTextWidth(underlineWord)
      : doc.getTextDimensions(underlineWord).w;
  doc.setFillColor(IMS_BRAND_ICON_BG[0], IMS_BRAND_ICON_BG[1], IMS_BRAND_ICON_BG[2]);
  doc.rect(padX, underlineY, wUnder, underlineH, "F");

  doc.setFont("helvetica", "normal");
  doc.setFontSize(subtitleSize);
  doc.setTextColor(IMS_BRAND_SUB[0], IMS_BRAND_SUB[1], IMS_BRAND_SUB[2]);
  splitSubtitle.forEach((line, i) => {
    doc.text(line, padX, subtitleFirstBaseline + i * lineGap);
  });

  return blockBottom + 2;
}

/** Aligné sur `PartiesPrenantesPage.jsx` (outil public /outils/matrice). */
const PP_MATRICE_VIEW_W = 800;
const PP_MATRICE_VIEW_H = 785; // Reduced from 800 to crop top/bottom
const PP_MATRICE_CX = PP_MATRICE_VIEW_W / 2;
const PP_MATRICE_CY = 392; // Shifted up from 400
const PP_MATRICE_R0 = 85;
const PP_MATRICE_R1 = 175;
const PP_MATRICE_R2 = 255;
const PP_MATRICE_R3 = 335;
const PP_MATRICE_R4 = 398;
const PP_MATRICE_GAP_DEG = 1.5;
/** Hauteur ajoutée sous le disque pour la légende (couleurs + libellés). */
const PP_MATRICE_LEGEND_BLOCK = 232;
const PP_MATRICE_EXPORT_W = PP_MATRICE_VIEW_W;
const PP_MATRICE_EXPORT_H = PP_MATRICE_VIEW_H; // Legend cards removed

const PP_RING_COLORS = {
  center: "#0f172a",
  ring1: "#1e40af",
  ring2: "#3b82f6",
  ring3: "#93c5fd",
  ring4: "#f1f5f9",
};

const PP_RING_FONT_SIZES = {
  ring4: 12,
  ring3: 13,
  ring2: 13,
  ring1: 14,
};

/** Map formulaire "Niveau d'implication" → anneau (1 = Cocréer, le plus proche du centre). */
function partiesImplicationToRing(implication) {
  const raw = safe(implication);
  const s = raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  if (s.includes("cocreer")) return 1;
  if (s.includes("concerter")) return 2;
  if (s.includes("consulter")) return 3;
  if (s.includes("informer")) return 4;
  return 0;
}

/**
 * Disque concentrique : mêmes rayons, couleurs, gaps et styles de texte que l’outil public.
 */
function renderPartiesPrenantesMatricePng(payload) {
  const pm = payload?.policyMeta || {};
  const centerText = safe(pm?.intitulePolitique) || "Politique publique";
  const parties = Array.isArray(payload?.parties) ? payload.parties : [];

  const groups = { 1: [], 2: [], 3: [], 4: [], 0: [] };
  parties.forEach((p) => {
    const nom = safe(p?.nom);
    if (!nom) return;
    const r = partiesImplicationToRing(p?.implication);
    groups[r].push(nom);
  });

  const W = PP_MATRICE_VIEW_W;
  const H = PP_MATRICE_VIEW_H;
  const cx = PP_MATRICE_CX;
  const cy = PP_MATRICE_CY;
  const R0 = PP_MATRICE_R0;
  const R1 = PP_MATRICE_R1;
  const R2 = PP_MATRICE_R2;
  const R3 = PP_MATRICE_R3;
  const R4 = PP_MATRICE_R4;
  const GAP = PP_MATRICE_GAP_DEG;

  /** Anneaux identiques à StakeholderRing : rInner, rOuter, fill, textFill, fontSize (px). */
  const ringDefs = [
    { id: 4, rInner: R3, rOuter: R4, fill: PP_RING_COLORS.ring4, textFill: "#475569", fontSize: PP_RING_FONT_SIZES.ring4 },
    { id: 3, rInner: R2, rOuter: R3, fill: PP_RING_COLORS.ring3, textFill: "#1e3a8a", fontSize: PP_RING_FONT_SIZES.ring3 },
    { id: 2, rInner: R1, rOuter: R2, fill: PP_RING_COLORS.ring2, textFill: "#ffffff", fontSize: PP_RING_FONT_SIZES.ring2 },
    { id: 1, rInner: R0, rOuter: R1, fill: PP_RING_COLORS.ring1, textFill: "#ffffff", fontSize: PP_RING_FONT_SIZES.ring1 },
  ];

  const totalH = PP_MATRICE_EXPORT_H;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = totalH;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return null;

  ctx.clearRect(0, 0, W, totalH);

  function annulusSectorDeg(x0, y0, rIn, rOut, startDeg, endDeg) {
    const a0 = ((startDeg - 90) * Math.PI) / 180;
    const a1 = ((endDeg - 90) * Math.PI) / 180;
    ctx.beginPath();
    ctx.arc(x0, y0, rOut, a0, a1, false);
    ctx.arc(x0, y0, rIn, a1, a0, true);
    ctx.closePath();
  }

  /** Anneau complet 360° — pas de fente (évite la ligne blanche du GAP quand n≤1 ou vide). */
  function fullAnnulus(x0, y0, rIn, rOut) {
    ctx.beginPath();
    ctx.arc(x0, y0, rOut, 0, Math.PI * 2, false);
    ctx.arc(x0, y0, rIn, Math.PI * 2, 0, true);
    ctx.closePath();
  }

  /** Contour blanc uniquement entre secteurs (n > 1) — pas sur anneaux pleins, pour éviter des « lignes » sur les niveaux vides ou à une valeur. */
  function fillSectorStrokeDividers() {
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  function fillAnnulusSolid() {
    ctx.fill();
  }

  /**
   * Texte le long de l’arc au rayon milieu, comme `textPath` + `startOffset="50%"` dans l’outil
   * public (PartiesPrenantesPage.jsx — textArcPath(midR, startDeg, endDeg)).
   */
  function glyphRotationReadableAtDeg(dDeg) {
    const a = ((dDeg - 90) * Math.PI) / 180;
    // Rotation so the glyph is tangent to the circle
    let rot = a + Math.PI / 2;

    // Normalize to [0, 2PI]
    let normDeg = dDeg % 360;
    if (normDeg < 0) normDeg += 360;

    // If in the bottom half (90 to 270 deg), flip the text upright
    if (normDeg > 90 && normDeg < 270) {
      rot += Math.PI;
    }

    return rot;
  }

  function drawTextAlongArcLikeSvgTextPath(def, rawLabel, startDeg, endDeg) {
    const midR = (def.rInner + def.rOuter) / 2;
    const spanDeg = endDeg - startDeg;
    if (spanDeg <= 0 || !rawLabel) return;

    const arcLenPx = midR * ((spanDeg * Math.PI) / 180);
    const pad = 0.9;
    const maxW = arcLenPx * pad;

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = def.textFill;

    let fs = def.fontSize;
    let t = String(rawLabel);
    const tryFont = (size) => `600 ${size}px "DM Sans", system-ui, sans-serif`;

    const fitText = () => {
      ctx.font = tryFont(fs);
      let s = t;
      while (s.length > 2 && ctx.measureText(`${s}…`).width > maxW) s = s.slice(0, -1);
      if (s !== t) s += "…";
      t = s;
    };
    fitText();
    if (ctx.measureText(t).width > maxW && fs > 8) {
      fs -= 1;
      fitText();
    }

    let midDeg = (startDeg + endDeg) / 2;
    let normMid = midDeg % 360;
    if (normMid < 0) normMid += 360;

    // Bottom half: flip and reverse (3 o'clock to 9 o'clock)
    const isBottom = normMid > 90 && normMid < 270;

    const chars = isBottom ? t.split("").reverse() : t.split("");
    const w = ctx.measureText(t).width;
    let s0 = (arcLenPx - w) / 2;
    if (s0 < 0) s0 = 0;

    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      const before = ctx.measureText(chars.slice(0, i).join("")).width;
      const cw = ctx.measureText(ch).width;
      const sMid = s0 + before + cw / 2;
      const dDeg = startDeg + (sMid / midR) * (180 / Math.PI);

      const a = ((dDeg - 90) * Math.PI) / 180;
      const px = cx + midR * Math.cos(a);
      const py = cy + midR * Math.sin(a);

      let rot = a + Math.PI / 2;
      if (isBottom) rot += Math.PI;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    }
  }

  ringDefs.forEach((def) => {
    const list = groups[def.id];
    if (!list.length) {
      fullAnnulus(cx, cy, def.rInner, def.rOuter);
      ctx.fillStyle = def.fill;
      fillAnnulusSolid();
      return;
    }
    const n = list.length;
    if (n === 1) {
      fullAnnulus(cx, cy, def.rInner, def.rOuter);
      ctx.fillStyle = def.fill;
      fillAnnulusSolid();
      const startT = GAP / 2;
      const endT = 360 - GAP / 2;
      drawTextAlongArcLikeSvgTextPath(def, list[0], startT, endT);
      return;
    }
    const segSize = 360 / n;
    for (let i = 0; i < n; i++) {
      const start = i * segSize + GAP / 2;
      const end = (i + 1) * segSize - GAP / 2;
      annulusSectorDeg(cx, cy, def.rInner, def.rOuter, start, end);
      ctx.fillStyle = def.fill;
      fillSectorStrokeDividers();

      drawTextAlongArcLikeSvgTextPath(def, list[i], start, end);
    }
  });

  ctx.beginPath();
  ctx.arc(cx, cy, R0, 0, Math.PI * 2);
  ctx.fillStyle = PP_RING_COLORS.center;
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.stroke();

  const words = centerText.split(/\s+/).filter(Boolean);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  if (words.length >= 3) {
    const half = Math.ceil(words.length / 2);
    const line1 = words.slice(0, half).join(" ");
    const line2 = words.slice(half).join(" ");
    ctx.font = '700 12px "Sora", system-ui, sans-serif';
    ctx.fillText(line1, cx, cy - 10);
    ctx.fillText(line2, cx, cy + 10);
  } else {
    ctx.font = '700 14px "Sora", system-ui, sans-serif';
    ctx.fillText(centerText, cx, cy);
  }

  // Engagement cards removed

  if (groups[0].length) {
    ctx.font = '600 10px "DM Sans", system-ui, sans-serif';
    ctx.fillStyle = "#475569";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    const note = `Niveau d'implication non renseigné : ${groups[0].join(", ")}`;
    const noteDisp = note.length > 95 ? `${note.slice(0, 92)}…` : note;
    ctx.fillText(noteDisp, 40, rowY + 8);
  }

  return canvas.toDataURL("image/png");
}

async function drawPartiesPrenantesMatricePdf(doc, detail) {
  const ctx = createCgcPdfContext(doc, { suiteLabel: "Parties prenantes (suite)" });
  const { margin, pageWidth, pageHeight, paintPageBase } = ctx;
  const payload = phase1DetailDisplayPayload(detail);
  const pm = payload.policyMeta || {};

  paintPageBase(true);
  let y = await drawValidationCadragePublicNavbar(doc, pageWidth, margin);
  y = drawMatrixHeroSection(doc, margin, ctx.innerWidth, y, {
    title: "CARTOGRAPHIE DES PARTIES PRENANTES",
    subtitle: "",
    sniStyle: true,
    titleSize: 18,
  });

  y = cgcDrawSniPresentation(doc, ctx, y, pm, detail?.politique, {
    department: detail?.politique?.department || detail?.department,
  });

  // Titre + début de légende seulement (évite une page vide si la figure entière ne tient pas).
  y = cgcDrawSniSectionTitle(doc, ctx, y, "1. Cartographie et détail des parties prenantes", {
    keepWithBelow: 28,
  });
  y = cgcDrawPartiesPrenantesBlock(doc, ctx, y, detail);

  vcdDrawFooterBarsOnAllPages(doc, margin, pageWidth, pageHeight, detail);
}


/** Échelle Phase 1 (RisquesStep3) : Faible / Modéré / Substantiel / Élevé → 1–4 (axes F · M · S · E). */
function imsRiskLevelToIndex(raw) {
  const s = safe(raw)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  if (!s) return 0;
  if (s.includes("faible")) return 1;
  if (s.includes("modere")) return 2;
  if (s.includes("substantiel")) return 3;
  if (s.includes("eleve")) return 4;
  return 0;
}

/** Couleurs des pastilles comme `getLevel` dans `MatriceRisques.jsx`. */
function riskNodeStyle(impact, probability) {
  const score = impact * probability;
  if (score >= 12) return { color: "#dc2626", bg: "#ffffff", border: "#fca5a5" };
  if (score >= 8) return { color: "#ea580c", bg: "#ffffff", border: "#fdba74" };
  if (score >= 4) return { color: "#ca8a04", bg: "#ffffff", border: "#fde047" };
  return { color: "#16a34a", bg: "#ffffff", border: "#86efac" };
}

const RISK_AXIS_SHORT = ["", "F", "M", "S", "E"];

/** Colonnes du tableau sous la matrice (PDF). */
const RISK_PDF_TABLE_COLUMNS = [
  { key: "categorie", label: "Catégorie du risque", w: 2.4 },
  { key: "coteImpact", label: "Impact", w: 0.9 },
  { key: "probabilite", label: "Probabilité", w: 0.9 },
];

function renderRisquesMatrixPng(payload) {
  const W = RISK_MATRICE_W;
  const H = RISK_MATRICE_H;
  const gx = 78;
  const gy = 52;
  const gw = 544;
  const gh = 520;
  const rr = 16;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return null;
  ctx.clearRect(0, 0, W, H);

  const risks = Array.isArray(payload?.risques) ? payload.risques : [];
  const cellMap = new Map();
  for (let prob = 1; prob <= 4; prob++) {
    for (let impact = 1; impact <= 4; impact++) {
      cellMap.set(`${impact}-${prob}`, []);
    }
  }
  risks.forEach((row) => {
    const ii = imsRiskLevelToIndex(row?.coteImpact);
    const jj = imsRiskLevelToIndex(row?.probabilite);
    if (!ii || !jj) return;
    const key = `${ii}-${jj}`;
    if (cellMap.has(key)) cellMap.get(key).push(row);
  });

  const fillRoundedGradient = () => {
    const grd = ctx.createLinearGradient(gx, gy + gh, gx + gw, gy);
    grd.addColorStop(0, "rgb(23,75,142)");
    grd.addColorStop(0.2, "rgb(20,148,166)");
    grd.addColorStop(0.4, "rgb(34,197,94)");
    grd.addColorStop(0.6, "rgb(234,179,8)");
    grd.addColorStop(0.8, "rgb(234,88,12)");
    grd.addColorStop(1, "rgb(220,38,38)");
    ctx.save();
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") ctx.roundRect(gx, gy, gw, gh, rr);
    else ctx.rect(gx, gy, gw, gh);
    ctx.clip();
    ctx.fillStyle = grd;
    ctx.fillRect(gx - 2, gy - 2, gw + 4, gh + 4);
    ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") ctx.roundRect(gx, gy, gw, gh, rr);
    else ctx.rect(gx, gy, gw, gh);
    ctx.stroke();
  };

  fillRoundedGradient();

  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 0.9;
  for (let i = 0; i <= 4; i++) {
    const t = gy + (i / 4) * gh;
    ctx.beginPath();
    ctx.moveTo(gx, t);
    ctx.lineTo(gx + gw, t);
    ctx.stroke();
    const u = gx + (i / 4) * gw;
    ctx.beginPath();
    ctx.moveTo(u, gy);
    ctx.lineTo(u, gy + gh);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(34, gy + gh / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = "#64748b";
  ctx.font = '700 10px "DM Sans", system-ui, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("PROBABILITÉ", 0, 0);
  ctx.restore();

  ctx.fillStyle = "#64748b";
  ctx.font = '700 10px "DM Sans", system-ui, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText("IMPACT", gx + gw / 2, gy + gh + 34);

  ctx.fillStyle = "#94a3b8";
  ctx.font = '700 11px "DM Sans", system-ui, sans-serif';
  for (let i = 1; i <= 4; i++) {
    const cx = gx + ((i - 0.5) / 4) * gw;
    ctx.fillText(RISK_AXIS_SHORT[i], cx, gy + gh + 14);
  }
  for (let prob = 4; prob >= 1; prob--) {
    const row = 4 - prob;
    const cy = gy + ((row + 0.5) / 4) * gh;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(RISK_AXIS_SHORT[prob], gx - 12, cy);
  }

  /** Pastille compacte sur la matrice (troncature « … ») ; le détail complet est dans le tableau PDF sous le diagramme. */
  function drawChip(px, py, maxChipW, categorie, impact, prob) {
    const label = safe(categorie) || "—";
    const lv = riskNodeStyle(impact, prob);
    const padX = 8;
    const dotR = 5;
    const fs = 10;
    ctx.font = `600 ${fs}px "DM Sans", system-ui, sans-serif`;
    let text = label;
    const textMax = maxChipW - padX * 2 - dotR - 10;
    while (text.length > 2 && ctx.measureText(`${text}…`).width > textMax) {
      text = text.slice(0, -1);
    }
    if (text !== label) text += "…";
    const tw = ctx.measureText(text).width;
    const w = Math.min(maxChipW, padX * 2 + dotR + 7 + tw);
    const h = 24;
    const x0 = px - w / 2;
    const y0 = py - h / 2;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.12)";
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") ctx.roundRect(x0, y0, w, h, 12);
    else ctx.rect(x0, y0, w, h);
    ctx.fillStyle = lv.bg;
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = lv.border;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = lv.color;
    ctx.beginPath();
    ctx.arc(x0 + padX + dotR / 2, py, dotR / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1a1a1a";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x0 + padX + dotR + 6, py);
    ctx.restore();
  }

  for (let prob = 4; prob >= 1; prob--) {
    for (let impact = 1; impact <= 4; impact++) {
      const list = cellMap.get(`${impact}-${prob}`) || [];
      if (!list.length) continue;
      const cellX = gx + (impact - 1) * (gw / 4);
      const cellY = gy + (4 - prob) * (gh / 4);
      const cw = gw / 4;
      const ch = gh / 4;
      const maxChipW = cw - 10;
      const n = list.length;
      const gap = n > 4 ? 3 : n > 2 ? 5 : 7;
      const chipH = 24;
      const totalH = n * chipH + (n - 1) * gap;
      let yy = cellY + ch / 2 - totalH / 2 + chipH / 2;
      list.forEach((row) => {
        drawChip(cellX + cw / 2, yy, maxChipW, row?.categorie, impact, prob);
        yy += chipH + gap;
      });
    }
  }

  return canvas.toDataURL("image/png");
}

async function drawRisquesMatricePdf(doc, detail) {
  const ctx = createCgcPdfContext(doc, { suiteLabel: "Matrice des risques (suite)" });
  const { margin, pageWidth, pageHeight, paintPageBase } = ctx;
  const payload = phase1DetailDisplayPayload(detail);
  const pm = payload.policyMeta || {};

  paintPageBase(true);
  let y = await drawValidationCadragePublicNavbar(doc, pageWidth, margin);
  y = drawMatrixHeroSection(doc, margin, ctx.innerWidth, y, {
    title: "MATRICE DES RISQUES",
    subtitle: "",
    sniStyle: true,
  });

  y = cgcDrawSniPresentation(doc, ctx, y, pm, detail?.politique, {
    department: detail?.politique?.department || detail?.department,
  });

  const risquesKeep = cgcEstimateFigureH(ctx.innerWidth, RISK_MATRICE_W, RISK_MATRICE_H);
  y = cgcDrawSniSectionTitle(doc, ctx, y, "1. Matrice et détail des risques", {
    keepWithBelow: risquesKeep,
  });
  y = cgcDrawRisquesBlock(doc, ctx, y, detail);

  vcdDrawFooterBarsOnAllPages(doc, margin, pageWidth, pageHeight, detail);
}


const POLICY_META_LABELS = {
  intitulePolitique: "Intitulé de la politique publique",
  ministeresMA: "Ministères / MA",
  ministerePorteur: "Ministère porteur",
  domainePolitique: "Domaine",
  domaineAutreTexte: "Domaine (Autre)",
  horizon: "Horizon",
  horizonTemporel: "Horizon temporel",
};

const ROW_FIELD_LABELS = {
  interdependances: {
    label: "Politique sectorielle",
    department: "Département ministériel",
    linkType: "Nature du lien",
    description: "Description (portail public)",
    nomPolitiqueExistante: "Politique sectorielle",
    domainePolitique: "Domaine",
    domaineAutreTexte: "Domaine (Autre)",
    departementMinisteriel: "Département ministériel",
    natureLien: "Nature du lien",
    descriptionInterdependance: "Description (portail public)",
    descriptionLien: "Description (portail public)",
  },
  "parties-prenantes": {
    nom: "Nom",
    categorie: "Catégorie",
    contributions: "Contributions",
    criticite: "Criticité",
    implication: "Implication",
  },
  risques: {
    categorie: "Catégorie du risque",
    coteImpact: "Cote d'impact du risque",
    probabilite: "Probabilité de survenance du risque",
    descriptionPolitique: "Description",
  },
  "validation-cadrage": {
    enonceProbleme: "Énoncé — Problème",
    enonceJustification: "Énoncé — Justification",
    enonceCauses: "Énoncé — Causes",
    interventionsDeja: "Interventions déjà engagées (Oui/Non)",
    interventionsLesquelles: "Interventions — Lesquelles",
    interventionsInsuffisances: "Interventions — Insuffisances",
    consequencesImpacts: "Conséquences — Impacts",
    consequencesImportanceAgir: "Conséquences — Importance d'agir",
    consequencesUrgence: "Conséquences — Urgence",
    objectifPrincipalPolitique: "Objectif principal",
    objectifsSpecifiques: "Objectifs spécifiques",
    resultatsAttendus: "Résultats attendus",
    champApplication: "Champ d'application",
    champSecteursTerritoiresPopulations: "Secteurs / territoires / populations",
    champElementsExclus: "Éléments exclus du périmètre",
    pilotage: "Pilotage",
    coordination: "Coordination (Oui/Non)",
    acteursAssocies: "Autres acteurs",
    budgetPrevisionnel: "Budget prévisionnel (Oui/Non)",
  },
};

function getRows(activityType, payload) {
  if (!payload) return [];
  if (activityType === "interdependances") return payload.entries || [];
  if (activityType === "parties-prenantes") return payload.parties || [];
  if (activityType === "validation-cadrage") return payload.notesCadrage || [];
  return payload.risques || [];
}

function safe(v) {
  if (v == null) return "";
  if (typeof v === "string") return v.trim();
  return String(v);
}

function addSectionTitle(doc, y, title) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(title, 14, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  return y + 6;
}

function ensureSpace(doc, y, need = 10) {
  const pageH = doc.internal.pageSize.getHeight();
  if (y + need > pageH - 12) {
    doc.addPage();
    return 14;
  }
  return y;
}

function addWrapped(doc, y, label, value) {
  const text = label ? `${label} : ${value}` : value;
  const lines = doc.splitTextToSize(text, 180);
  const pageH = doc.internal.pageSize.getHeight();
  if (y + lines.length * 5 > pageH - 12) {
    doc.addPage();
    y = 14;
  }
  doc.text(lines, 14, y);
  return y + lines.length * 5;
}

function drawTable(doc, startY, columns, rows) {
  let y = startY;
  const pageH = doc.internal.pageSize.getHeight();
  const left = 14;
  const right = 196;
  const width = right - left;

  const colWidths = (() => {
    const total = columns.reduce((a, c) => a + (c.w || 1), 0);
    return columns.map((c) => (width * (c.w || 1)) / total);
  })();

  const lineH = 5;
  const padY = 2.5;

  const splitCell = (text, w) => doc.splitTextToSize(text || "", Math.max(10, w - 2));

  const rowHeight = (cells) => {
    const lines = cells.map((c, i) => splitCell(c, colWidths[i]).length);
    return Math.max(1, ...lines) * lineH + padY * 2;
  };

  const ensure = (need) => {
    if (y + need > pageH - 12) {
      doc.addPage();
      y = 14;
    }
  };

  const headerFill = [248, 250, 252];
  const bodyText = [30, 41, 59];
  const border = [226, 232, 240];

  // Header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  const headerCells = columns.map((c) => c.label);
  const hH = rowHeight(headerCells);
  ensure(hH);
  let x = left;
  headerCells.forEach((cell, i) => {
    doc.setFillColor(headerFill[0], headerFill[1], headerFill[2]);
    doc.setDrawColor(border[0], border[1], border[2]);
    doc.rect(x, y, colWidths[i], hH, "FD");
    const lines = splitCell(cell, colWidths[i]);
    doc.setTextColor(15, 23, 42);
    doc.text(lines, x + 1, y + padY + lineH - 1);
    x += colWidths[i];
  });
  y += hH;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  // Rows
  rows.forEach((r, idx) => {
    const cells = columns.map((c) => safe(r?.[c.key]));
    const h = rowHeight(cells);
    ensure(h);
    x = left;
    cells.forEach((cell, i) => {
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(border[0], border[1], border[2]);
      doc.rect(x, y, colWidths[i], h, "FD");
      const lines = splitCell(cell, colWidths[i]);
      doc.setTextColor(bodyText[0], bodyText[1], bodyText[2]);
      doc.text(lines, x + 1, y + padY + lineH - 1);
      x += colWidths[i];
    });
    y += h;
  });

  doc.setTextColor(0, 0, 0);
  doc.setDrawColor(0, 0, 0);
  doc.setFillColor(255, 255, 255);

  return y + 2;
}

/** Fond colonne « nature du lien » — aligné sur l’outil public MatriceInterdependances. */
const INTERDEP_NATURE_ROW_BG = {
  synergie: [220, 252, 231], // #dcfce7
  complementarite: [209, 250, 229], // #d1fae5
  neutralite: [241, 245, 249], // #f1f5f9
  chevauchement: [254, 226, 226], // #fee2e2
  default: [255, 255, 255],
};

function interdepNatureRowBackground(nature) {
  const s = safe(nature)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  if (s.includes("chevauche") || s.includes("conflit")) {
    return INTERDEP_NATURE_ROW_BG.chevauchement;
  }
  if (s.includes("neutral")) {
    return INTERDEP_NATURE_ROW_BG.neutralite;
  }
  if (s.includes("complement")) {
    return INTERDEP_NATURE_ROW_BG.complementarite;
  }
  if (s.includes("synergie")) {
    return INTERDEP_NATURE_ROW_BG.synergie;
  }
  return INTERDEP_NATURE_ROW_BG.default;
}

async function drawInterdependancesMatrix(doc, detail) {
  const ctx = createCgcPdfContext(doc, { suiteLabel: "Interdépendances (suite)" });
  const { margin, pageWidth, pageHeight, paintPageBase } = ctx;
  const payload = phase1DetailDisplayPayload(detail);
  const pm = payload?.policyMeta || {};

  paintPageBase(true);
  let y = await drawValidationCadragePublicNavbar(doc, pageWidth, margin);
  y = drawMatrixHeroSection(doc, margin, ctx.innerWidth, y, {
    title: "MATRICE DES INTERDÉPENDANCES",
    subtitle: "",
    sniStyle: true,
    titleSize: 18,
  });

  y = cgcDrawSniPresentation(doc, ctx, y, pm, detail?.politique, {
    department: detail?.politique?.department || detail?.department,
  });

  y = cgcDrawSniSectionTitle(doc, ctx, y, "1. Liens d'interdépendance identifiés");
  y = cgcDrawSniInterdependancesTable(doc, ctx, y, detail);

  vcdDrawFooterBarsOnAllPages(doc, margin, pageWidth, pageHeight, detail);
}


function formatDomainePolicyMetaPdf(pm) {
  const opt = DOMAINES_POLITIQUE.find((d) => d.value === pm?.domainePolitique);
  const base = opt?.label || safe(pm?.domainePolitique);
  if (pm?.domainePolitique === "Autre" && safe(pm?.domaineAutreTexte)) {
    return `${base || "Autre"} — ${safe(pm.domaineAutreTexte)}`;
  }
  return base || "—";
}

function normalizeNotesCadragePayload(payload) {
  if (!payload || typeof payload !== "object") return [{}];
  const multi = payload.notesCadrage;
  if (Array.isArray(multi) && multi.length > 0) return multi;
  if (payload.noteCadrage && typeof payload.noteCadrage === "object") return [payload.noteCadrage];
  return [{}];
}

const VCD_PDF_BODY_LEFT_IDS = ["enjeu", "interventions", "consequences", "objectifs"];
const VCD_PDF_BODY_RIGHT_IDS = ["champ", "gouvernance"];
const VCD_PDF_BODY_FULL_IDS = [];

function vcdStatusLabelFr(status) {
  const s = safe(status).toLowerCase();
  if (s === "validated") return "Validée";
  if (s === "rejected") return "Rejetée";
  if (s === "in_review") return "En revue";
  return safe(status) || "—";
}

function vcdEditionDateStr(detail) {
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
  } catch (_e) {
    return "Date d'édition : —";
  }
}

function vcdMeasureSectionHeight(doc, sec, note, colW) {
  const rows = sec.rows.filter((r) => !r.when || r.when(note));
  let h = 10;
  const titleLines = doc.splitTextToSize(sec.title, colW - 8);
  h += titleLines.length * 4.2 + 3;
  rows.forEach((r) => {
    const lbl = doc.splitTextToSize(r.label, colW - 8);
    const v = safe(note[r.key]) || "—";
    const vl = doc.splitTextToSize(v, colW - 8);
    h += lbl.length * 3.5 + vl.length * 4.7 + 5;
  });
  return h + 4;
}

/** Mesure la hauteur d'une ligne (label + valeur) seule. 0 si vide. */
function vcdMeasureRowHeight(doc, r, note, colW) {
  const v = safe(note[r.key]);
  if (!v) return 0;
  const lbl = doc.splitTextToSize(r.label, colW - 6);
  const vl = doc.splitTextToSize(v, colW - 6);
  return lbl.length * 3.5 + vl.length * 4.7 + 7.5;
}

/** Dessine une ligne (label + valeur) ; retourne le Y bas. Ignore les valeurs vides. */
function vcdDrawRow(doc, x, y, colW, r, note) {
  const v = safe(note[r.key]);
  if (!v) return y;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.6);
  doc.setTextColor(100, 116, 139);
  const lblLines = doc.splitTextToSize(r.label, colW - 6);
  doc.text(lblLines, x + 2, y + 3);
  y += lblLines.length * 3.5 + 1.2;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.2);
  doc.setTextColor(30, 41, 59);
  const vLines = doc.splitTextToSize(v, colW - 6);
  doc.text(vLines, x + 2, y + 4);
  return y + vLines.length * 4.7 + 3.2;
}

/** Dessine le titre d'une section ; retourne la hauteur consommée. */
function vcdDrawSectionTitle(doc, x, y, colW, sec, vcdIcons) {
  const iconKey = sec.id;
  const iconData = vcdIcons[iconKey];

  if (iconData) {
    doc.addImage(iconData, "PNG", x + 1, y + 0.5, 7, 7);
  } else {
    doc.setFillColor(VCD_TEAL[0], VCD_TEAL[1], VCD_TEAL[2]);
    doc.circle(x + 2.8, y + 3.8, 1.35, "F");
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.2);
  doc.setTextColor(VCD_TEAL_DARK[0], VCD_TEAL_DARK[1], VCD_TEAL_DARK[2]);
  const titleLines = doc.splitTextToSize(sec.title, colW - 14);
  doc.text(titleLines, x + 10, y + 5);
  return titleLines.length * 4.2 + 3.5;
}

function vcdDrawFooterBarsOnAllPages(doc, margin, pageWidth, pageHeight, detail) {
  const fh = 10;
  const yBar = pageHeight - fh;
  const total = doc.getNumberOfPages();
  const edition = vcdEditionDateStr(detail);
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

function createCgcPdfContext(doc, { suiteLabel = "Note de cadrage (suite)" } = {}) {
  const margin = 15;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const innerWidth = pageWidth - margin * 2;
  const bottomSafe = 18;

  const paintPageBase = (isFirst = false) => {
    if (isFirst) {
      paintValidationCadrageFullBackground(doc, pageWidth, pageHeight);
    } else {
      doc.setFillColor(252, 252, 254);
      doc.rect(0, 0, pageWidth, pageHeight, "F");
    }
  };

  const ensureY = (currentY, needH) => {
    const currentPage = doc.internal.getCurrentPageInfo().pageNumber;
    if (currentY + needH > pageHeight - bottomSafe) {
      const totalPages = doc.internal.getNumberOfPages();
      if (currentPage < totalPages) {
        doc.setPage(currentPage + 1);
      } else {
        doc.addPage();
        paintPageBase(false);
      }
      doc.setFont("times", "italic");
      doc.setFontSize(8.5);
      doc.setTextColor(148, 163, 184);
      doc.text(suiteLabel, margin, margin + 5);
      doc.setTextColor(0, 0, 0);
      return margin + 12;
    }
    return currentY;
  };

  const newSectionPage = () => {
    doc.addPage();
    paintPageBase(false);
    return margin + 10;
  };

  return { margin, pageWidth, pageHeight, innerWidth, bottomSafe, paintPageBase, ensureY, newSectionPage };
}

function cgcSetBodyFont(doc, style = "normal", size = 10.5) {
  doc.setFont("times", style);
  doc.setFontSize(size);
}

function cgcDrawSniSectionTitle(doc, ctx, y, title, { keepWithBelow = 0 } = {}) {
  const { margin, innerWidth, pageHeight, ensureY } = ctx;
  cgcSetBodyFont(doc, "bold", 12);
  doc.setTextColor(0, 0, 0);
  const lines = doc.splitTextToSize(String(title || "").toUpperCase(), innerWidth);
  const titleH = lines.length * 5.2 + 6;
  const pageTop = margin + 12;
  const room = pageHeight - ctx.bottomSafe - y;
  // Titre orphelin : si titre + contenu ne tiennent pas ici, passer à la page suivante
  // (sauf si on est déjà en haut de page — évite une boucle).
  if (keepWithBelow > 0 && titleH + keepWithBelow > room && y > pageTop) {
    y = ctx.newSectionPage();
  } else {
    y = ensureY(y, titleH);
  }
  // ensureY peut laisser times/italic (« suite ») — rétablir le style de titre.
  cgcSetBodyFont(doc, "bold", 12);
  doc.setTextColor(0, 0, 0);
  doc.text(lines, margin, y + 4);
  return y + titleH;
}

function cgcEstimateFigureH(innerWidth, imgW, imgH, maxW = 160) {
  const drawW = Math.min(innerWidth, maxW);
  return drawW * (imgH / imgW) + 8;
}

function cgcHasPdfText(paragraphs) {
  return (Array.isArray(paragraphs) ? paragraphs : [paragraphs])
    .map((p) => safe(p).trim())
    .some(Boolean);
}

function cgcDrawSniSubsection(doc, ctx, y, title, paragraphs) {
  const { margin, innerWidth, ensureY } = ctx;
  const texts = (Array.isArray(paragraphs) ? paragraphs : [paragraphs])
    .map((p) => safe(p).trim())
    .filter(Boolean);

  // Champ vide → ne pas afficher le sous-titre ni le tiret.
  if (!texts.length) return y;

  cgcSetBodyFont(doc, "bold", 11);
  const titleLines = doc.splitTextToSize(String(title || ""), innerWidth);
  const titleH = titleLines.length * 5 + 2;

  cgcSetBodyFont(doc, "normal", 10.5);
  const firstLines = doc.splitTextToSize(texts[0], innerWidth);
  const firstBlockH = firstLines.length * 4.85 + 3.5;

  // Question + début de réponse sur la même page.
  y = ensureY(y, titleH + firstBlockH + 4);
  cgcSetBodyFont(doc, "bold", 11);
  doc.setTextColor(0, 0, 0);
  doc.text(titleLines, margin, y + 4);
  y += titleH;

  texts.forEach((text, ti) => {
    cgcSetBodyFont(doc, "normal", 10.5);
    doc.setTextColor(0, 0, 0);
    const redraw = doc.splitTextToSize(text, innerWidth);
    const blockH = redraw.length * 4.85 + 3.5;
    if (ti > 0) {
      y = ensureY(y, Math.min(blockH, 48));
      cgcSetBodyFont(doc, "normal", 10.5);
      doc.setTextColor(0, 0, 0);
    }
    doc.text(redraw, margin, y + 3.5, { align: "justify", maxWidth: innerWidth });
    y += redraw.length * 4.85 + 3.5;
  });
  return y + 2;
}

/** Titre de section + sous-sections renseignées uniquement. */
function cgcDrawSniSectionBlock(doc, ctx, y, sectionTitle, subsections) {
  const filled = (subsections || []).filter(([, paragraphs]) => cgcHasPdfText(paragraphs));
  if (!filled.length) return y;
  y = cgcDrawSniSectionTitle(doc, ctx, y, sectionTitle, { keepWithBelow: 32 });
  filled.forEach(([subTitle, paragraphs]) => {
    y = cgcDrawSniSubsection(doc, ctx, y, subTitle, paragraphs);
  });
  return y;
}

function cgcPolitiqueDepartmentLabel(pm, politique, detailMeta) {
  return (
    safe(politique?.department) ||
    safe(politique?.department_name) ||
    safe(detailMeta?.department) ||
    safe(pm?.departement) ||
    safe(pm?.department) ||
    safe(pm?.ministerePorteur) ||
    "—"
  );
}

function cgcDrawSniPresentation(doc, ctx, y, pm, politique, detailMeta) {
  const { margin, innerWidth, ensureY } = ctx;
  y = cgcDrawSniSectionTitle(doc, ctx, y, "1. Présentation générale de la stratégie");

  const rows = [
    ["INTITULÉ DE LA POLITIQUE", safe(pm?.intitulePolitique) || "—"],
    ["MINISTÈRE PORTEUR", cgcPolitiqueDepartmentLabel(pm, politique, detailMeta)],
    ["DOMAINE", formatDomainePolicyMetaPdf(pm)],
    ["HORIZON TEMPOREL", safe(formatPolicyHorizonRange(pm)) || "—"],
  ];
  const labelW = 58;
  const valueX = margin + labelW;
  const valueW = innerWidth - labelW;

  rows.forEach(([lbl, val]) => {
    const vLines = doc.splitTextToSize(val, valueW);
    const rowH = Math.max(7, vLines.length * 4.8 + 2);
    y = ensureY(y, rowH + 2);
    cgcSetBodyFont(doc, "bold", 10);
    doc.setTextColor(0, 0, 0);
    doc.text(lbl, margin, y + 4);
    cgcSetBodyFont(doc, "normal", 10.5);
    doc.text(vLines, valueX, y + 4);
    y += rowH;
  });
  return y + 6;
}

function interdepNaturePrefix(nature) {
  const s = safe(nature)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
  if (!s || s === "---") return "Synergie / Complémentarité";
  if (s.includes("chevauche")) return "Chevauchement";
  if (s.includes("neutral")) return "Neutralité";
  if (s.includes("synergie") && s.includes("complement")) return "Synergie / Complémentarité";
  if (s === "complementarite" || s.includes("complement")) return "Complémentarité";
  if (s === "synergie" || s.includes("synergie")) return "Synergie";
  return safe(nature) || "Synergie / Complémentarité";
}

function cgcDrawSniInterdependancesTable(doc, ctx, y, detail) {
  const payload = phase1DetailDisplayPayload(detail);
  const rows = Array.isArray(payload?.entries) ? payload.entries : [];
  const { margin, innerWidth, pageHeight, ensureY } = ctx;
  const col1W = innerWidth * 0.34;
  const col2W = innerWidth * 0.66;
  const headerGreen = [0, 64, 47];

  y = ensureY(y, 12);
  cgcSetBodyFont(doc, "bold", 11);
  doc.setTextColor(0, 0, 0);
  doc.text("Tableau : Matrice des interdépendances", margin + innerWidth / 2, y + 4, { align: "center" });
  y += 10;

  if (!rows.length) {
    cgcSetBodyFont(doc, "italic", 10);
    doc.setTextColor(100, 116, 139);
    doc.text("Aucun lien d'interdépendance documenté.", margin, y + 4);
    return y + 10;
  }

  const drawHeader = (yy) => {
    doc.setFillColor(headerGreen[0], headerGreen[1], headerGreen[2]);
    doc.rect(margin, yy, innerWidth, 10, "F");
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.25);
    doc.rect(margin, yy, innerWidth, 10, "D");
    doc.line(margin + col1W, yy, margin + col1W, yy + 10);
    cgcSetBodyFont(doc, "bold", 9.5);
    doc.setTextColor(255, 255, 255);
    doc.text("Politiques publiques liées", margin + col1W / 2, yy + 6.5, { align: "center" });
    doc.text("Nature et description du lien", margin + col1W + col2W / 2, yy + 6.5, { align: "center" });
    return yy + 10;
  };

  y = drawHeader(y);

  rows.forEach((row) => {
    const pName = safe(row.label || row.nomPolitiqueExistante) || "—";
    const nature = safe(row.linkType || row.natureLien);
    const desc = safe(row.description || row.descriptionInterdependance || row.descriptionLien);
    const prefix = interdepNaturePrefix(nature);
    const body = desc || "—";
    const natureBg = interdepNatureRowBackground(prefix || nature);

    cgcSetBodyFont(doc, "normal", 9.5);
    const pLines = doc.splitTextToSize(pName, col1W - 8);
    cgcSetBodyFont(doc, "bold", 9.5);
    const prefixText = `${prefix} : `;
    const fw = doc.getTextWidth(prefixText);
    cgcSetBodyFont(doc, "normal", 9.5);
    const restLines = doc.splitTextToSize(body, Math.max(36, col2W - 10 - fw));
    const rowH = Math.max(pLines.length * 4.5 + 8, restLines.length * 4.5 + 8, 14);

    if (y + rowH > pageHeight - ctx.bottomSafe) {
      y = ctx.newSectionPage();
      y = drawHeader(y);
    }

    doc.setFillColor(255, 255, 255);
    doc.rect(margin, y, col1W, rowH, "F");
    doc.setFillColor(natureBg[0], natureBg[1], natureBg[2]);
    doc.rect(margin + col1W, y, col2W, rowH, "F");
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.25);
    doc.rect(margin, y, innerWidth, rowH, "D");
    doc.line(margin + col1W, y, margin + col1W, y + rowH);

    cgcSetBodyFont(doc, "normal", 9.5);
    doc.setTextColor(0, 0, 0);
    const pStartY = y + (rowH - (pLines.length - 1) * 4.5) / 2;
    doc.text(pLines, margin + col1W / 2, pStartY, { align: "center" });

    let ty = y + 6;
    cgcSetBodyFont(doc, "bold", 9.5);
    doc.text(prefixText, margin + col1W + 4, ty);
    cgcSetBodyFont(doc, "normal", 9.5);
    if (restLines.length) {
      doc.text(restLines[0], margin + col1W + 4 + fw, ty);
      for (let i = 1; i < restLines.length; i++) {
        ty += 4.5;
        doc.text(restLines[i], margin + col1W + 4, ty);
      }
    }
    y += rowH;
  });

  return y + 8;
}

function cgcDrawSniPartiesLegend(doc, ctx, y) {
  const { margin, innerWidth, ensureY } = ctx;
  const levels = [
    { color: [30, 64, 175], label: "Cocréer", desc: "développer et mettre en œuvre conjointement avec la partie prenante" },
    {
      color: [59, 130, 246],
      label: "Concerter",
      desc: "obtenir l'appui, la validation ou la participation ou l'engagement de la partie à faire quelque chose pour réaliser les objectifs de la politique",
    },
    {
      color: [147, 197, 253],
      label: "Consulter",
      desc: "demander ou confirmer des informations, collecter les perspectives de la partie",
    },
    {
      color: [241, 245, 249],
      label: "Informer",
      desc: "partager des informations sur les choix effectués ou les activités, etc.",
    },
  ];
  const swatchW = 18;
  const textW = innerWidth - swatchW;

  y = ensureY(y, 12);
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.25);
  doc.rect(margin, y, innerWidth, 8, "FD");
  cgcSetBodyFont(doc, "bold", 10);
  doc.setTextColor(0, 0, 0);
  doc.text("Niveau d'intervention", margin + 3, y + 5.5);
  y += 8;

  levels.forEach((lv) => {
    const line = `${lv.label} : ${lv.desc}`;
    cgcSetBodyFont(doc, "normal", 9.5);
    const lines = doc.splitTextToSize(line, textW - 8);
    const rowH = Math.max(10, lines.length * 4.4 + 6);
    y = ensureY(y, rowH);
    doc.setFillColor(lv.color[0], lv.color[1], lv.color[2]);
    doc.rect(margin, y, swatchW, rowH, "F");
    doc.setFillColor(255, 255, 255);
    doc.rect(margin + swatchW, y, textW, rowH, "F");
    doc.setDrawColor(0, 0, 0);
    doc.rect(margin, y, innerWidth, rowH, "D");
    doc.line(margin + swatchW, y, margin + swatchW, y + rowH);
    cgcSetBodyFont(doc, "bold", 9.5);
    doc.setTextColor(0, 0, 0);
    const prefix = `${lv.label} : `;
    const pw = doc.getTextWidth(prefix);
    doc.text(prefix, margin + swatchW + 3, y + 5.5);
    cgcSetBodyFont(doc, "normal", 9.5);
    const rest = doc.splitTextToSize(lv.desc, textW - 8 - pw);
    if (rest.length) {
      doc.text(rest[0], margin + swatchW + 3 + pw, y + 5.5);
      for (let i = 1; i < rest.length; i++) {
        doc.text(rest[i], margin + swatchW + 3, y + 5.5 + i * 4.4);
      }
    }
    y += rowH;
  });
  return y + 8;
}

const SNI_DETAIL_HEADER_GREEN = [0, 64, 47];
const SNI_DETAIL_ROW_ALT = [248, 250, 248];

function cgcDrawDetailBlockTitle(doc, ctx, y, title) {
  const { margin, ensureY } = ctx;
  y = ensureY(y, 12);
  cgcSetBodyFont(doc, "bold", 11);
  doc.setTextColor(0, 0, 0);
  doc.text(title, margin + ctx.innerWidth / 2, y + 4, { align: "center" });
  return y + 10;
}

function cgcDrawFormalDetailTableHeader(doc, ctx, y, columns) {
  const { margin, innerWidth } = ctx;
  const headerH = 10;
  doc.setFillColor(SNI_DETAIL_HEADER_GREEN[0], SNI_DETAIL_HEADER_GREEN[1], SNI_DETAIL_HEADER_GREEN[2]);
  doc.rect(margin, y, innerWidth, headerH, "F");
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.25);
  doc.rect(margin, y, innerWidth, headerH, "D");
  let x = margin;
  cgcSetBodyFont(doc, "bold", 8.5);
  doc.setTextColor(255, 255, 255);
  columns.forEach((col, i) => {
    if (i > 0) doc.line(x, y, x, y + headerH);
    doc.text(col.label, x + col.w / 2, y + 6.5, { align: "center" });
    x += col.w;
  });
  return y + headerH;
}

function cgcImplicationLabel(p) {
  const raw = safe(p?.implication).trim();
  if (raw) return raw;
  const ring = partiesImplicationToRing(p?.implication);
  return { 1: "Cocréer", 2: "Concerter", 3: "Consulter", 4: "Informer" }[ring] || "—";
}

/**
 * Tableau officiel des parties prenantes (sans regroupement par niveau).
 * Colonnes : N° | Partie prenante | Catégorie | Implication | Criticité | Contributions
 */
function cgcDrawSniPartiesDetails(doc, ctx, y, detail) {
  const payload = phase1DetailDisplayPayload(detail);
  const parties = Array.isArray(payload?.parties) ? payload.parties : [];
  const listed = parties.filter((p) => safe(p?.nom || p?.actorCode));
  if (!listed.length) return y;

  const { margin, innerWidth, ensureY } = ctx;
  y = cgcDrawDetailBlockTitle(
    doc,
    ctx,
    y,
    "Détail des parties prenantes figurant sur la cartographie"
  );

  const cols = [
    { key: "n", label: "N°", w: innerWidth * 0.06 },
    { key: "nom", label: "Partie prenante", w: innerWidth * 0.2 },
    { key: "cat", label: "Catégorie", w: innerWidth * 0.16 },
    { key: "impl", label: "Implication", w: innerWidth * 0.12 },
    { key: "crit", label: "Criticité", w: innerWidth * 0.1 },
    { key: "role", label: "Contributions / rôle", w: innerWidth * 0.36 },
  ];

  const drawHeader = (yy) => cgcDrawFormalDetailTableHeader(doc, ctx, yy, cols);

  y = ensureY(y, 14);
  y = drawHeader(y);

  listed.forEach((p, idx) => {
    const cells = [
      String(idx + 1),
      safe(p.nom || p.actorCode) || `Acteur ${idx + 1}`,
      safe(p.categorie) || "—",
      cgcImplicationLabel(p),
      safe(p.criticite) || "—",
      safe(p.contributions || p.description) || "—",
    ];
    cgcSetBodyFont(doc, "normal", 8.5);
    const lineSets = cells.map((text, i) => doc.splitTextToSize(text, cols[i].w - 4));
    const rowH = Math.max(9, Math.max(...lineSets.map((ls) => ls.length)) * 3.8 + 4);

    if (y + rowH > ctx.pageHeight - ctx.bottomSafe) {
      y = ensureY(y, rowH + 12);
      y = drawHeader(y);
    }

    if (idx % 2 === 1) {
      doc.setFillColor(SNI_DETAIL_ROW_ALT[0], SNI_DETAIL_ROW_ALT[1], SNI_DETAIL_ROW_ALT[2]);
      doc.rect(margin, y, innerWidth, rowH, "F");
    }
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.2);
    doc.rect(margin, y, innerWidth, rowH, "D");

    let x = margin;
    doc.setTextColor(0, 0, 0);
    cols.forEach((col, i) => {
      if (i > 0) doc.line(x, y, x, y + rowH);
      const lines = lineSets[i];
      const align = i === 0 ? "center" : "left";
      const tx = i === 0 ? x + col.w / 2 : x + 2;
      cgcSetBodyFont(doc, i === 1 ? "bold" : "normal", 8.5);
      lines.forEach((ln, li) => {
        doc.text(ln, tx, y + 4 + li * 3.8, { align });
      });
      x += col.w;
    });
    y += rowH;
  });

  return y + 8;
}

function cgcRiskLevelLabel(raw) {
  const s = safe(raw).trim();
  if (s) return s;
  return "—";
}

/**
 * Tableau officiel des risques positionnés sur la matrice.
 * Colonnes : N° | Catégorie | Impact | Probabilité | Description
 */
function cgcDrawSniRisquesDetails(doc, ctx, y, detail) {
  const payload = phase1DetailDisplayPayload(detail);
  const risks = Array.isArray(payload?.risques) ? payload.risques : [];
  const listed = risks.filter((r) =>
    safe(r?.categorie || r?.title || r?.descriptionPolitique || r?.description)
  );
  if (!listed.length) return y;

  const { margin, innerWidth, ensureY } = ctx;
  y = cgcDrawDetailBlockTitle(doc, ctx, y, "Détail des risques figurant sur la matrice");

  const cols = [
    { key: "n", label: "N°", w: innerWidth * 0.06 },
    { key: "cat", label: "Catégorie de risque", w: innerWidth * 0.24 },
    { key: "impact", label: "Cote d'impact", w: innerWidth * 0.12 },
    { key: "proba", label: "Probabilité", w: innerWidth * 0.12 },
    { key: "desc", label: "Description dans le cadre de la politique", w: innerWidth * 0.46 },
  ];

  const impactFull = { 1: "Faible", 2: "Modéré", 3: "Substantiel", 4: "Élevé" };
  const drawHeader = (yy) => cgcDrawFormalDetailTableHeader(doc, ctx, yy, cols);

  y = ensureY(y, 14);
  y = drawHeader(y);

  listed.forEach((r, idx) => {
    const impactIdx = imsRiskLevelToIndex(r?.coteImpact) || Number(r?.impact) || 0;
    const probaIdx = imsRiskLevelToIndex(r?.probabilite) || Number(r?.probability) || 0;
    const impact =
      cgcRiskLevelLabel(r.coteImpact) !== "—"
        ? cgcRiskLevelLabel(r.coteImpact)
        : impactFull[impactIdx] || "—";
    const proba =
      cgcRiskLevelLabel(r.probabilite) !== "—"
        ? cgcRiskLevelLabel(r.probabilite)
        : impactFull[probaIdx] || "—";

    const cells = [
      String(idx + 1),
      safe(r.categorie || r.title) || `Risque ${idx + 1}`,
      impact,
      proba,
      safe(r.descriptionPolitique || r.description) || "—",
    ];
    cgcSetBodyFont(doc, "normal", 8.5);
    const lineSets = cells.map((text, i) => doc.splitTextToSize(text, cols[i].w - 4));
    const rowH = Math.max(9, Math.max(...lineSets.map((ls) => ls.length)) * 3.8 + 4);

    if (y + rowH > ctx.pageHeight - ctx.bottomSafe) {
      y = ensureY(y, rowH + 12);
      y = drawHeader(y);
    }

    if (idx % 2 === 1) {
      doc.setFillColor(SNI_DETAIL_ROW_ALT[0], SNI_DETAIL_ROW_ALT[1], SNI_DETAIL_ROW_ALT[2]);
      doc.rect(margin, y, innerWidth, rowH, "F");
    }
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.2);
    doc.rect(margin, y, innerWidth, rowH, "D");

    let x = margin;
    doc.setTextColor(0, 0, 0);
    cols.forEach((col, i) => {
      if (i > 0) doc.line(x, y, x, y + rowH);
      const lines = lineSets[i];
      const align = i === 0 || i === 2 || i === 3 ? "center" : "left";
      const tx = align === "center" ? x + col.w / 2 : x + 2;
      cgcSetBodyFont(doc, i === 1 ? "bold" : "normal", 8.5);
      lines.forEach((ln, li) => {
        doc.text(ln, tx, y + 4 + li * 3.8, { align });
      });
      x += col.w;
    });
    y += rowH;
  });

  return y + 8;
}

function cgcDrawSniPartiesChart(doc, ctx, y, detail) {
  const payload = phase1DetailDisplayPayload(detail);
  const { margin, innerWidth, pageHeight, ensureY, bottomSafe } = ctx;
  const dataUrl = renderPartiesPrenantesMatricePng(payload);
  if (!dataUrl) return y;

  const imgAspect = PP_MATRICE_EXPORT_H / PP_MATRICE_EXPORT_W;
  const pad = 8;
  let drawW = Math.min(innerWidth, 160);
  let drawH = drawW * imgAspect;

  // Pas assez de place → page suivante (évite le chevauchement du pied de page).
  y = ensureY(y, drawH + pad);

  // Si encore trop haut pour la page utile, réduire proportionnellement.
  const avail = pageHeight - bottomSafe - y - pad;
  if (drawH > avail && avail > 40) {
    drawH = avail;
    drawW = drawH / imgAspect;
  }

  const x0 = margin + (innerWidth - drawW) / 2;
  doc.addImage(dataUrl, "PNG", x0, y, drawW, drawH);
  return y + drawH + pad;
}

function cgcDrawSniRisquesMatrix(doc, ctx, y, detail) {
  const payload = phase1DetailDisplayPayload(detail);
  const { margin, innerWidth, pageHeight, ensureY, bottomSafe } = ctx;
  const dataUrl = renderRisquesMatrixPng(payload);
  if (!dataUrl) {
    cgcSetBodyFont(doc, "italic", 10);
    doc.setTextColor(100, 116, 139);
    doc.text("Aucun risque saisi.", margin, y + 4);
    return y + 10;
  }

  const imgAspect = RISK_MATRICE_H / RISK_MATRICE_W;
  const pad = 6;
  let drawW = Math.min(innerWidth, 160);
  let drawH = drawW * imgAspect;

  y = ensureY(y, drawH + pad);

  const avail = pageHeight - bottomSafe - y - pad;
  if (drawH > avail && avail > 40) {
    drawH = avail;
    drawW = drawH / imgAspect;
  }

  const x0 = margin + (innerWidth - drawW) / 2;
  doc.addImage(dataUrl, "PNG", x0, y, drawW, drawH);
  return y + drawH + pad;
}

function cgcDrawMajorBanner(doc, ctx, y, num, title, subtitle = "") {
  const { margin, innerWidth, ensureY } = ctx;
  const bannerH = subtitle ? 16 : 12;
  y = ensureY(y, bannerH + 6);
  doc.setFillColor(VCD_TEAL_DARK[0], VCD_TEAL_DARK[1], VCD_TEAL_DARK[2]);
  doc.roundedRect(margin, y, innerWidth, bannerH, 2.5, 2.5, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(204, 251, 241);
  doc.text(String(num).padStart(2, "0"), margin + 4, y + 5);
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text(title.toUpperCase(), margin + 14, y + 5.5);
  if (subtitle) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.8);
    doc.setTextColor(204, 251, 241);
    const sl = doc.splitTextToSize(subtitle, innerWidth - 18);
    doc.text(sl, margin + 14, y + 9.5);
  }
  return y + bannerH + 6;
}

function cgcDrawPolicyMetaBox(doc, ctx, y, pm, vcdIcons, politique, detailMeta) {
  return cgcDrawSniPresentation(doc, ctx, y, pm, politique, detailMeta);
}

function cgcDrawNoteSections(doc, ctx, y, sectionIds, note, vcdIcons) {
  const { margin, innerWidth, ensureY } = ctx;
  const colW = innerWidth;
  sectionIds.forEach((id) => {
    const sec = VCD_NOTE_SECTIONS.find((s) => s.id === id);
    if (!sec) return;
    y = ensureY(y, 12);
    y += vcdDrawSectionTitle(doc, margin, y, colW, sec, vcdIcons) + 1;
    sec.rows
      .filter((r) => !r.when || r.when(note))
      .forEach((r) => {
        const h = vcdMeasureRowHeight(doc, r, note, colW);
        y = ensureY(y, h);
        y = vcdDrawRow(doc, margin, y, colW, r, note);
      });
    y += 6;
  });
  return y;
}

function cgcMergedGuideNote(bundle) {
  const probPayload = bundle.problematiquesDetail
    ? phase1DetailDisplayPayload(bundle.problematiquesDetail)
    : null;
  const probRaw = probPayload?.contenu ?? probPayload?.noteCadrage ?? {};
  const probNote = pickProblematiquesContenu(probRaw);

  const vcdPayload = bundle.validationCadrageDetail
    ? phase1DetailDisplayPayload(bundle.validationCadrageDetail)
    : null;
  const vcdNote = normalizeNotesCadragePayload(vcdPayload)[0] || {};

  return { ...probNote, ...vcdNote };
}

function cgcDrawInterdependancesTable(doc, ctx, y, detail) {
  return cgcDrawSniInterdependancesTable(doc, ctx, y, detail);
}

function cgcDrawPartiesPrenantesBlock(doc, ctx, y, detail) {
  y = cgcDrawSniPartiesLegend(doc, ctx, y);
  y = cgcDrawSniPartiesChart(doc, ctx, y, detail);
  return cgcDrawSniPartiesDetails(doc, ctx, y, detail);
}

function cgcDrawRisquesBlock(doc, ctx, y, detail) {
  y = cgcDrawSniRisquesMatrix(doc, ctx, y, detail);
  return cgcDrawSniRisquesDetails(doc, ctx, y, detail);
}

/**
 * PDF note de cadrage complète — structure et mise en page alignées sur l’exemple SNI.
 * Header / footer inchangés (bandeau public + barre teal).
 */
export async function drawCadrageGuideCompletPdf(doc, bundle) {
  const ctx = createCgcPdfContext(doc);
  const { margin, pageWidth, pageHeight, paintPageBase } = ctx;
  const detailMeta = bundle.detailMeta || {};
  const pm =
    detailMeta.policyMeta ||
    phase1DetailDisplayPayload(bundle.validationCadrageDetail)?.policyMeta ||
    phase1DetailDisplayPayload(bundle.problematiquesDetail)?.policyMeta ||
    {};
  const note = cgcMergedGuideNote(bundle);

  paintPageBase(true);
  let y = await drawValidationCadragePublicNavbar(doc, pageWidth, margin);
  y = drawMatrixHeroSection(doc, margin, ctx.innerWidth, y, CGC_PDF_HERO);

  y = cgcDrawSniPresentation(doc, ctx, y, pm, bundle.politique, detailMeta);

  y = cgcDrawSniSectionBlock(doc, ctx, y, "2. Diagnostic et justification de l'intervention publique", [
    ["2.1. Diagnostic et enjeu", note.enonceProbleme],
    ["2.2. Fondements de l'intervention publique", note.enonceJustification],
    ["2.3. Facteurs structurels et contraintes à surmonter", note.enonceCauses],
    [
      "2.4. Bilan des interventions antérieures",
      [
        note.interventionsDeja === "Oui" || note.interventionsLesquelles
          ? note.interventionsLesquelles || note.interventionsDeja
          : note.interventionsDeja,
      ],
    ],
    ["2.5. Limites du cadre d'intervention antérieur", note.interventionsInsuffisances],
    ["2.6. Risques et coûts de l'inaction", note.consequencesImpacts],
    [
      "2.7. Nécessité et urgence de l'action publique",
      [note.consequencesImportanceAgir, note.consequencesUrgence],
    ],
  ]);

  y = cgcDrawSniSectionBlock(doc, ctx, y, "3. Objectifs stratégiques et résultats attendus", [
    ["3.1. Finalité générale de la stratégie", note.objectifPrincipalPolitique],
    ["3.2. Orientations stratégiques prioritaires", note.objectifsSpecifiques],
    ["3.3. Résultats attendus", note.resultatsAttendus],
  ]);

  y = cgcDrawSniSectionBlock(doc, ctx, y, "4. Périmètre et champ d'intervention", [
    ["4.1. Champ d'application de la stratégie", note.champApplication],
    ["4.2. Cible", note.champSecteursTerritoiresPopulations],
    ["4.3. Exclusions et limites du périmètre d'intervention", note.champElementsExclus],
  ]);

  if (bundle.interdependancesDetail) {
    y = cgcDrawSniSectionTitle(
      doc,
      ctx,
      y,
      "5. Cohérence et articulation avec les politiques publiques connexes"
    );
    y = cgcDrawSniInterdependancesTable(doc, ctx, y, bundle.interdependancesDetail);
  }

  y = cgcDrawSniSectionBlock(doc, ctx, y, "6. Gouvernance, mise en œuvre et cadre de financement", [
    [
      "6.1. Pilotage institutionnel et mécanisme de coordination et de concertation",
      [note.pilotage, note.coordination],
    ],
    ["6.2. Acteurs institutionnels et partenaires associés", note.acteursAssocies],
    ["6.3. Principes du cadre budgétaire et financier", note.budgetPrevisionnel],
  ]);

  // Section 7 — titre + début de légende sur la même page (pas toute la figure).
  if (bundle.partiesPrenantesDetail) {
    y = cgcDrawSniSectionTitle(doc, ctx, y, "7. Cartographie des parties prenantes", {
      keepWithBelow: 28,
    });
    y = cgcDrawPartiesPrenantesBlock(doc, ctx, y, bundle.partiesPrenantesDetail);
  }

  // Section 8 — titre + matrice toujours ensemble
  if (bundle.risquesDetail) {
    y = cgcDrawSniSectionTitle(doc, ctx, y, "8. Matrice des risques", {
      keepWithBelow: cgcEstimateFigureH(ctx.innerWidth, RISK_MATRICE_W, RISK_MATRICE_H),
    });
    y = cgcDrawRisquesBlock(doc, ctx, y, bundle.risquesDetail);
  }

  vcdDrawFooterBarsOnAllPages(doc, margin, pageWidth, pageHeight, detailMeta);
}

/** Télécharge le document de cadrage complet (parcours guidé). */
export async function downloadCadrageGuideCompletPdf(bundle) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  await drawCadrageGuideCompletPdf(doc, bundle);
  const base = safe(bundle?.detailMeta?.publicId || "document-cadrage").toLowerCase();
  doc.save(`${base}-complet.pdf`);
}

/**
 * PDF note de cadrage : fond plein page `background.png` (y compris sous le bandeau logo + marque), corps deux colonnes, sans historique.
 */
async function drawValidationCadragePdf(doc, detail) {
  const margin = 15;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const innerWidth = pageWidth - margin * 2;
  const footerH = 12;
  const bottomSafe = footerH + 6;

  const paintPageBase = (isFirst = false) => {
    if (isFirst) {
      paintValidationCadrageFullBackground(doc, pageWidth, pageHeight);
    } else {
      // Solid off-white for internal pages
      doc.setFillColor(252, 252, 254);
      doc.rect(0, 0, pageWidth, pageHeight, "F");
    }
  };

  paintPageBase(true);
  let y = await drawValidationCadragePublicNavbar(doc, pageWidth, margin);
  y = drawMatrixHeroSection(doc, margin, innerWidth, y, VCD_PDF_HERO);

  const payload = phase1DetailDisplayPayload(detail);
  const pm = payload.policyMeta || {};
  const publicId = safe(detail?.publicId);
  const vcdIcons = await loadVcdIconsPngDataUrls();

  const ensureY = (currentY, needH) => {
    const currentPage = doc.internal.getCurrentPageInfo().pageNumber;
    if (currentY + needH > pageHeight - bottomSafe) {
      const totalPages = doc.internal.getNumberOfPages();
      if (currentPage < totalPages) {
        doc.setPage(currentPage + 1);
      } else {
        doc.addPage();
        paintPageBase(false);
      }
      doc.setFont("helvetica", "italic");
      doc.setFontSize(8.5);
      doc.setTextColor(148, 163, 184);
      doc.text("Note de cadrage (suite)", margin, margin + 5);
      doc.setTextColor(0, 0, 0);
      return margin + 12;
    }
    return currentY;
  };

  /* Politique concernée */
  y = ensureY(y, 30);
  if (vcdIcons.landmark) {
    doc.addImage(vcdIcons.landmark, "PNG", margin, y, 6.5, 6.5);
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(VCD_TEAL_DARK[0], VCD_TEAL_DARK[1], VCD_TEAL_DARK[2]);
  doc.text("POLITIQUE PUBLIQUE CONCERNÉE", margin + 10, y + 5);
  y += 10;

  const metaRows = [
    ["INTITULÉ DE LA POLITIQUE", safe(pm?.intitulePolitique) || "—"],
    [
      "MINISTÈRE PORTEUR",
      cgcPolitiqueDepartmentLabel(pm, detail?.politique, {
        department: detail?.politique?.department || detail?.department,
      }),
    ],
    ["DOMAINE", formatDomainePolicyMetaPdf(pm)],
    ["HORIZON TEMPOREL", safe(formatPolicyHorizonRange(pm)) || "—"],
  ];

  let metaBodyH = 8;
  metaRows.forEach(([, val]) => {
    const vl = doc.splitTextToSize(val, innerWidth - 62);
    metaBodyH += Math.max(10, vl.length * 5 + 3);
  });
  const metaTotalH = metaBodyH + 4;

  y = ensureY(y, metaTotalH + 10);
  doc.setFillColor(248, 250, 252); // Soft gray background as in image
  doc.setDrawColor(241, 245, 249);
  doc.roundedRect(margin, y, innerWidth, metaTotalH, 4, 4, "FD");

  const metaPad = 8;
  let ry = y + metaPad + 3;
  metaRows.forEach(([lbl, val]) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(15, 118, 110); // Teal color for labels in the box as per image
    doc.text(lbl, margin + metaPad, ry);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(30, 41, 59);
    const vl = doc.splitTextToSize(val, innerWidth - 65);
    doc.text(vl, margin + 60, ry);
    ry += Math.max(10, vl.length * 5 + 3);
  });
  y += metaTotalH + 4;

  const leftSecs = VCD_PDF_BODY_LEFT_IDS.map((id) => VCD_NOTE_SECTIONS.find((s) => s.id === id)).filter(Boolean);
  const rightSecs = VCD_PDF_BODY_RIGHT_IDS.map((id) => VCD_NOTE_SECTIONS.find((s) => s.id === id)).filter(Boolean);
  const fullSecs = VCD_PDF_BODY_FULL_IDS.map((id) => VCD_NOTE_SECTIONS.find((s) => s.id === id)).filter(Boolean);
  const colGap = 5;
  const colW = (innerWidth - colGap) / 2;

  const notes = normalizeNotesCadragePayload(payload);
  notes.forEach((note, noteIdx) => {
    y = ensureY(y, 14);
    doc.setFillColor(VCD_TEAL[0], VCD_TEAL[1], VCD_TEAL[2]);
    doc.roundedRect(margin, y, innerWidth, 8, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(255, 255, 255);
    const head =
      notes.length > 1
        ? `CORPS DE LA NOTE — SAISIE ${noteIdx + 1} / ${notes.length}`
        : "CORPS DE LA NOTE DE CADRAGE";
    doc.text(head, pageWidth / 2, y + 5.5, { align: "center" });
    doc.setTextColor(0, 0, 0);
    y += 10;

    const startPage = doc.getNumberOfPages();
    const startY = y;

    // --- DRAW LEFT COLUMN ---
    leftSecs.forEach((sec) => {
      const rows = sec.rows.filter((r) => (!r.when || r.when(note)) && safe(note[r.key]));
      if (!rows.length) return;
      y = ensureY(y, 10);
      y += vcdDrawSectionTitle(doc, margin, y, colW, sec, vcdIcons) + 1;

      rows.forEach((r) => {
        const h = vcdMeasureRowHeight(doc, r, note, colW);
        y = ensureY(y, h - 2);
        y = vcdDrawRow(doc, margin, y, colW, r, note);
      });
      y += 4;
    });
    const leftEndPage = doc.getNumberOfPages();
    const leftEndY = y;

    // --- DRAW RIGHT COLUMN (REWIND) ---
    doc.setPage(startPage);
    y = startY;

    rightSecs.forEach((sec) => {
      const rows = sec.rows.filter((r) => (!r.when || r.when(note)) && safe(note[r.key]));
      if (!rows.length) return;
      y = ensureY(y, 10);
      y += vcdDrawSectionTitle(doc, margin + colW + colGap, y, colW, sec, vcdIcons) + 1;

      rows.forEach((r) => {
        const h = vcdMeasureRowHeight(doc, r, note, colW);
        y = ensureY(y, h - 2);
        y = vcdDrawRow(doc, margin + colW + colGap, y, colW, r, note);
      });
      y += 4;
    });
    const rightEndPage = doc.getNumberOfPages();
    const rightEndY = y;

    // Move to the furthest page and Y reached by either column
    if (leftEndPage > rightEndPage) {
      doc.setPage(leftEndPage);
      y = leftEndY;
    } else if (rightEndPage > leftEndPage) {
      doc.setPage(rightEndPage);
      y = rightEndY;
    } else {
      y = Math.max(leftEndY, rightEndY);
    }

    fullSecs.forEach((sec) => {
      const rows = sec.rows.filter((r) => (!r.when || r.when(note)) && safe(note[r.key]));
      if (!rows.length) return;
      const innerPad = innerWidth - 6;

      y = ensureY(y, 8);
      y += vcdDrawSectionTitle(doc, margin + 3, y, innerPad, sec, vcdIcons) + 0.5;

      rows.forEach((r) => {
        const h = vcdMeasureRowHeight(doc, r, note, innerPad);
        y = ensureY(y, h - 2);
        y = vcdDrawRow(doc, margin + 3, y, innerPad, r, note);
      });
      y += 2.5;
    });
  });

  vcdDrawFooterBarsOnAllPages(doc, margin, pageWidth, pageHeight, detail);
}


export async function downloadPhase1DetailPdf(activityType, detail) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = 14;

  const payload = phase1DetailDisplayPayload(detail);
  const pm = payload.policyMeta || {};

  const rows = getRows(activityType, payload);
  const rowLabels = ROW_FIELD_LABELS[activityType] || {};

  y = ensureSpace(doc, y, 18);
  if (activityType === "interdependances") {
    await drawInterdependancesMatrix(doc, detail);
    doc.save(`${(detail?.publicId || "interdependances").toLowerCase()}.pdf`);
    return;
  }
  if (activityType === "parties-prenantes") {
    await drawPartiesPrenantesMatricePdf(doc, detail);
    doc.save(`${(detail?.publicId || "parties-prenantes").toLowerCase()}.pdf`);
    return;
  }
  if (activityType === "risques") {
    await drawRisquesMatricePdf(doc, detail);
    doc.save(`${(detail?.publicId || "risques").toLowerCase()}.pdf`);
    return;
  }
  if (activityType === "validation-cadrage") {
    await drawValidationCadragePdf(doc, detail);
    doc.save(`${(detail?.publicId || "note-cadrage").toLowerCase()}.pdf`);
    return;
  }

  {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text(`Saisie Phase 1 — ${detail?.publicId || ""}`, 14, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    y += 8;

    y = addWrapped(doc, y, "Type", activityType);
    y = addWrapped(doc, y, "Statut", safe(detail?.status));
    y = addWrapped(doc, y, "Auteur", safe(detail?.author));
    y = addWrapped(doc, y, "Département", safe(detail?.department));
    y += 4;

    y = ensureSpace(doc, y, 18);
    y = addSectionTitle(doc, y, "Politique publique");
    Object.entries(POLICY_META_LABELS).forEach(([k, label]) => {
      const v = safe(pm?.[k]);
      if (v) y = addWrapped(doc, y, label, v);
    });

    y = addSectionTitle(doc, y, activityType === "validation-cadrage" ? "Corps de la note (saisies)" : "Détails");
    if (!Array.isArray(rows) || rows.length === 0) {
      y = addWrapped(doc, y, "", "Aucune ligne.");
    } else {
      rows.forEach((row, idx) => {
        y = ensureSpace(doc, y, 14);
        doc.setFont("helvetica", "bold");
        const rowTitle =
          activityType === "validation-cadrage" ? `Saisie ${idx + 1}` : `Ligne ${idx + 1}`;
        doc.text(`- ${rowTitle}`, 14, y);
        doc.setFont("helvetica", "normal");
        y += 5;
        Object.entries(rowLabels).forEach(([k, label]) => {
          const v = safe(row?.[k]);
          if (v) y = addWrapped(doc, y, label, v);
        });
        y += 2;
      });
    }
  }

  const history = Array.isArray(payload.history) ? payload.history : [];
  y = ensureSpace(doc, y, 18);
  y = addSectionTitle(doc, y, "Historique");
  if (history.length === 0) {
    y = addWrapped(doc, y, "", "Aucun événement.");
  } else {
    history.forEach((evt) => {
      y = ensureSpace(doc, y, 14);
      const head = `${safe(evt.timestamp)} — ${safe(evt.action)} — ${safe(evt.actor)}${evt.actorDept ? ` (${safe(evt.actorDept)})` : ""}`;
      y = addWrapped(doc, y, "", head);
      if (evt.summary) y = addWrapped(doc, y, "", `  ${safe(evt.summary)}`);
      if (Array.isArray(evt.changes) && evt.changes.length) {
        evt.changes.forEach((c) => {
          const line = `  - ${safe(c.field)} : ${safe(c.before)} → ${safe(c.after)}`;
          y = addWrapped(doc, y, "", line);
        });
      }
      y += 2;
    });
  }

  const filename = `${(detail?.publicId || "phase1").toLowerCase()}.pdf`;
  doc.save(filename);
}

