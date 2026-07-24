import { jsPDF } from "jspdf";
import {
  finalizePhase2PublicPdf,
  formatDomainePolicyMetaPdf,
  initPhase2PublicPdfPage,
} from "./phase2VcdPdfShell";
import { phase1DetailDisplayPayload } from "../pages/ims/cncpp/phase1/activities/_shared/phase1DetailViewPrimitives";
import {
  formatPolicyHorizonRange,
  resolveIntitulePolitique,
} from "../pages/ims/cncpp/phase1/activities/policyMetaConstants";
import {
  CHECKLIST_ADOPTION_PRINCIPLES,
  CHECKLIST_REPONSE_OPTIONS,
} from "../pages/ims/cncpp/phase3/activities/checklist/checklistStep4Data";
import { pickChecklistAdoptionContenu } from "../pages/ims/cncpp/phase3/activities/checklist/checklistAdoptionBridge";

const SNI_HEADER_GREEN = [0, 64, 47];

function safe(v) {
  if (v == null) return "";
  if (typeof v === "string") return v.trim();
  return String(v);
}

function setSniFont(doc, style = "normal", size = 10.5) {
  doc.setFont("times", style);
  doc.setFontSize(size);
}

function ensureY(doc, y, need, ctx) {
  if (y + need > ctx.pageHeight - 18) {
    doc.addPage();
    doc.setFillColor(252, 252, 254);
    doc.rect(0, 0, ctx.pageWidth, ctx.pageHeight, "F");
    setSniFont(doc, "italic", 8.5);
    doc.setTextColor(148, 163, 184);
    doc.text("Checklist d'adoption (suite)", ctx.margin, ctx.margin + 5);
    doc.setTextColor(0, 0, 0);
    return ctx.margin + 12;
  }
  return y;
}

function drawSniHeroTitle(doc, ctx, y, title) {
  const centerX = ctx.pageWidth / 2;
  const baseline = y + 10;
  setSniFont(doc, "bold", 20);
  doc.setTextColor(0, 0, 0);
  const lines = doc.splitTextToSize(String(title || ""), ctx.innerWidth);
  doc.text(lines, centerX, baseline, { align: "center" });
  return baseline + Math.max(1, lines.length) * 8 + 6;
}

function departmentLabel(pm, detail) {
  return (
    safe(detail?.politique?.department) ||
    safe(detail?.department) ||
    safe(pm?.ministerePorteur) ||
    safe(pm?.departement) ||
    "—"
  );
}

function drawSniPresentation(doc, ctx, y, pm, detail) {
  const { margin, innerWidth } = ctx;
  y = ensureY(doc, y, 16, ctx);
  setSniFont(doc, "bold", 12);
  doc.setTextColor(0, 0, 0);
  doc.text("1. PRÉSENTATION GÉNÉRALE DE LA STRATÉGIE", margin, y + 4);
  y += 10;

  const rows = [
    ["INTITULÉ DE LA POLITIQUE", safe(resolveIntitulePolitique(pm)) || safe(pm?.intitulePolitique) || "—"],
    ["MINISTÈRE PORTEUR", departmentLabel(pm, detail)],
    ["DOMAINE", formatDomainePolicyMetaPdf(pm)],
    ["HORIZON TEMPOREL", safe(formatPolicyHorizonRange(pm)) || "—"],
  ];
  const labelW = 58;
  const valueW = innerWidth - labelW;

  rows.forEach(([lbl, val]) => {
    const vLines = doc.splitTextToSize(val, valueW);
    const rowH = Math.max(7, vLines.length * 4.8 + 2);
    y = ensureY(doc, y, rowH + 2, ctx);
    setSniFont(doc, "bold", 10);
    doc.setTextColor(0, 0, 0);
    doc.text(lbl, margin, y + 4);
    setSniFont(doc, "normal", 10.5);
    doc.text(vLines, margin + labelW, y + 4);
    y += rowH;
  });
  return y + 6;
}

function drawFormalTableHeader(doc, ctx, y, columns) {
  const { margin, innerWidth } = ctx;
  const headerH = 10;
  doc.setFillColor(SNI_HEADER_GREEN[0], SNI_HEADER_GREEN[1], SNI_HEADER_GREEN[2]);
  doc.rect(margin, y, innerWidth, headerH, "F");
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.25);
  doc.rect(margin, y, innerWidth, headerH, "D");
  let x = margin;
  setSniFont(doc, "bold", 8.5);
  doc.setTextColor(255, 255, 255);
  columns.forEach((col, i) => {
    if (i > 0) doc.line(x, y, x, y + headerH);
    doc.text(col.label, x + col.w / 2, y + 6.5, { align: "center" });
    x += col.w;
  });
  return y + headerH;
}

function measureChecklistRowH(doc, cols, cells) {
  const cellPad = 3;
  const lineSets = cells.map((text, i) => {
    setSniFont(doc, i === 0 ? "bold" : "normal", 8.5);
    return doc.splitTextToSize(text, Math.max(12, cols[i].w - cellPad * 2));
  });
  const rowH = Math.max(9, Math.max(...lineSets.map((ls) => ls.length)) * 3.8 + 4);
  return { lineSets, rowH, cellPad };
}

async function drawChecklistAdoptionPdf(doc, detail) {
  const payload = phase1DetailDisplayPayload(detail);
  const pm = payload.policyMeta || {};
  const contenu = pickChecklistAdoptionContenu(payload.contenu);

  const ctx = await initPhase2PublicPdfPage(doc);
  const { margin, innerWidth } = ctx;
  let y = ctx.y;

  y = drawSniHeroTitle(doc, ctx, y, "CHECKLIST D'ADOPTION");
  y = drawSniPresentation(doc, ctx, y, pm, detail);

  const cols = [
    { label: "Question", w: innerWidth * 0.48 },
    { label: "Réponse", w: innerWidth * 0.14 },
    { label: "Réponses / commentaires", w: innerWidth * 0.38 },
  ];
  const HEADER_H = 10;

  let sectionIdx = 2;
  for (const principe of CHECKLIST_ADOPTION_PRINCIPLES) {
    const titleText = `${sectionIdx}. ${principe.title}`;
    setSniFont(doc, "bold", 12);
    const titleLines = doc.splitTextToSize(String(titleText).toUpperCase(), ctx.innerWidth);
    const titleH = titleLines.length * 5.2 + 6;

    const firstQ = principe.questions[0];
    let firstRowH = 14;
    if (firstQ) {
      const reponse = safe(contenu[`${firstQ.id}Reponse`]);
      const displayReponse = CHECKLIST_REPONSE_OPTIONS.includes(reponse) ? reponse : "—";
      const commentaires = safe(contenu[`${firstQ.id}Commentaires`]) || "Non renseigné";
      firstRowH = measureChecklistRowH(doc, cols, [
        `1. ${firstQ.text}`,
        displayReponse,
        commentaires,
      ]).rowH;
    }

    // Si titre + en-tête + 1re ligne ne tiennent pas → page suivante (pas d'en-tête orphelin).
    y = ensureY(doc, y, titleH + HEADER_H + firstRowH, ctx);

    setSniFont(doc, "bold", 12);
    doc.setTextColor(0, 0, 0);
    doc.text(titleLines, ctx.margin, y + 4);
    y += titleH;
    sectionIdx += 1;

    y = drawFormalTableHeader(doc, ctx, y, cols);

    principe.questions.forEach((q, qi) => {
      const reponse = safe(contenu[`${q.id}Reponse`]);
      const displayReponse = CHECKLIST_REPONSE_OPTIONS.includes(reponse) ? reponse : "—";
      const commentaires = safe(contenu[`${q.id}Commentaires`]) || "Non renseigné";
      const cells = [`${qi + 1}. ${q.text}`, displayReponse, commentaires];
      const { lineSets, rowH, cellPad } = measureChecklistRowH(doc, cols, cells);

      if (y + rowH > ctx.pageHeight - 18) {
        // Nouvelle page : en-tête + ligne ensemble
        y = ensureY(doc, y, HEADER_H + rowH, ctx);
        y = drawFormalTableHeader(doc, ctx, y, cols);
      }

      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.2);
      doc.setFillColor(255, 255, 255);
      doc.rect(margin, y, innerWidth, rowH, "FD");

      let x = margin;
      doc.setTextColor(0, 0, 0);
      cols.forEach((col, i) => {
        if (i > 0) doc.line(x, y, x, y + rowH);
        const align = i === 1 ? "center" : "left";
        const tx = align === "center" ? x + col.w / 2 : x + cellPad;
        setSniFont(doc, i === 0 ? "bold" : "normal", 8.5);
        lineSets[i].forEach((ln, li) => {
          doc.text(ln, tx, y + 4 + li * 3.8, { align });
        });
        x += col.w;
      });
      y += rowH;
    });
    y += 4;
  }

  finalizePhase2PublicPdf(doc, detail, ctx);
}

export async function downloadPhase3ChecklistAdoptionPdf(detail) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  await drawChecklistAdoptionPdf(doc, detail);
  doc.save(`${(detail?.publicId || "checklist-adoption").toLowerCase()}.pdf`);
}
