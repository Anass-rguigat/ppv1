import { jsPDF } from "jspdf";
import {
  finalizePhase2PublicPdf,
  formatDomainePolicyMetaPdf,
  initPhase2PublicPdfPage,
  loadPhase2VcdIconsPngDataUrls,
} from "./phase2VcdPdfShell";
import { phase1DetailDisplayPayload } from "../pages/ims/cncpp/phase1/activities/_shared/phase1DetailViewPrimitives";
import {
  formatPolicyHorizonRange,
  resolveIntitulePolitique,
} from "../pages/ims/cncpp/phase1/activities/policyMetaConstants";
import { FORMALISATION_EX_ANTE_QUESTIONS } from "../pages/ims/cncpp/phase2/activities/formalisation/formalisationStep4Data";
import { pickFormalisationContenu } from "../pages/ims/cncpp/phase2/activities/formalisation/formalisationElaborationBridge";
import { EVALUATION_NOTE_SECTIONS } from "../pages/ims/cncpp/phase2/activities/evaluation/evaluationStep4Data";
import { sanitizeEvaluationNoteContenu } from "../pages/ims/cncpp/phase2/activities/evaluation/evaluationElaborationBridge";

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

function ensureY(doc, y, need, ctx, suiteLabel = "Document (suite)") {
  const pageH = ctx.pageHeight;
  if (y + need > pageH - 18) {
    doc.addPage();
    doc.setFillColor(252, 252, 254);
    doc.rect(0, 0, ctx.pageWidth, ctx.pageHeight, "F");
    setSniFont(doc, "italic", 8.5);
    doc.setTextColor(148, 163, 184);
    doc.text(suiteLabel, ctx.margin, ctx.margin + 5);
    doc.setTextColor(0, 0, 0);
    return ctx.margin + 12;
  }
  return y;
}

function evaluationFieldVisible(field, contenu) {
  if (!field.showIf) return true;
  return safe(contenu[field.showIf.key]) === field.showIf.value;
}

function drawSniHeroTitle(doc, ctx, y, title, { titleSize = 20 } = {}) {
  const centerX = ctx.pageWidth / 2;
  const baseline = y + 10;
  setSniFont(doc, "bold", titleSize);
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

/** Présentation générale — même gabarit que la note de cadrage SNI. */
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

function drawSniSectionTitle(doc, ctx, y, title, suiteLabel, { keepWithBelow = 0 } = {}) {
  setSniFont(doc, "bold", 12);
  doc.setTextColor(0, 0, 0);
  const lines = doc.splitTextToSize(String(title || "").toUpperCase(), ctx.innerWidth);
  const titleH = lines.length * 5.2 + 6;
  const need = titleH + (keepWithBelow > 0 ? keepWithBelow : 0);
  y = ensureY(doc, y, need, ctx, suiteLabel);
  setSniFont(doc, "bold", 12);
  doc.setTextColor(0, 0, 0);
  doc.text(lines, ctx.margin, y + 4);
  return y + titleH;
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

function drawFormalTableRow(doc, ctx, y, columns, cells, { boldFirst = true, centerCols = [0], suiteLabel } = {}) {
  const { margin, innerWidth } = ctx;
  const cellPad = 3;
  // Mesurer avec la même police que le rendu (bold plus large → sinon débordement).
  const lineSets = cells.map((text, i) => {
    const style = boldFirst && i === 0 ? "bold" : "normal";
    setSniFont(doc, style, 8.5);
    return doc.splitTextToSize(String(text ?? "—"), Math.max(12, columns[i].w - cellPad * 2));
  });
  const rowH = Math.max(9, Math.max(...lineSets.map((ls) => ls.length)) * 3.8 + 4);

  if (y + rowH > ctx.pageHeight - 18) {
    y = ensureY(doc, y, rowH + 12, ctx, suiteLabel);
    y = drawFormalTableHeader(doc, ctx, y, columns);
  }

  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.2);
  doc.setFillColor(255, 255, 255);
  doc.rect(margin, y, innerWidth, rowH, "FD");

  let x = margin;
  doc.setTextColor(0, 0, 0);
  columns.forEach((col, i) => {
    if (i > 0) doc.line(x, y, x, y + rowH);
    const align = centerCols.includes(i) ? "center" : "left";
    const tx = align === "center" ? x + col.w / 2 : x + cellPad;
    setSniFont(doc, boldFirst && i === 0 ? "bold" : "normal", 8.5);
    lineSets[i].forEach((ln, li) => {
      doc.text(ln, tx, y + 4 + li * 3.8, { align });
    });
    x += col.w;
  });
  return y + rowH;
}

/** Sous-section style note de cadrage (titre + paragraphe, sans tableau). */
function drawSniSubsection(doc, ctx, y, title, paragraphs, suiteLabel) {
  const { margin, innerWidth } = ctx;
  const texts = (Array.isArray(paragraphs) ? paragraphs : [paragraphs])
    .map((p) => safe(p).trim())
    .filter((p) => p && p !== "—" && p !== "Non renseigné");

  if (!texts.length) return y;

  setSniFont(doc, "bold", 11);
  const titleLines = doc.splitTextToSize(String(title || ""), innerWidth);
  const titleH = titleLines.length * 5 + 2;

  setSniFont(doc, "normal", 10.5);
  const firstLines = doc.splitTextToSize(texts[0], innerWidth);
  const firstBlockH = firstLines.length * 4.85 + 3.5;

  // Question + réponse sur la même page (évite le titre orphelin en bas).
  y = ensureY(doc, y, titleH + firstBlockH + 4, ctx, suiteLabel);

  setSniFont(doc, "bold", 11);
  doc.setTextColor(0, 0, 0);
  doc.text(titleLines, margin, y + 4);
  y += titleH;

  texts.forEach((text, ti) => {
    setSniFont(doc, "normal", 10.5);
    doc.setTextColor(0, 0, 0);
    const lines = doc.splitTextToSize(text, innerWidth);
    const blockH = lines.length * 4.85 + 3.5;
    if (ti > 0) {
      y = ensureY(doc, y, Math.min(blockH, 48), ctx, suiteLabel);
      setSniFont(doc, "normal", 10.5);
      doc.setTextColor(0, 0, 0);
    }
    doc.text(lines, margin, y + 3.5, { align: "justify", maxWidth: innerWidth });
    y += blockH;
  });
  return y + 2;
}

function fieldHasValue(field, contenu) {
  const raw = safe(contenu[field.key]);
  if (field.type === "ouiNon") {
    return raw === "Oui" || raw === "Non";
  }
  return Boolean(raw);
}

function fieldDisplayValue(field, contenu) {
  const raw = safe(contenu[field.key]);
  if (field.type === "ouiNon") {
    return raw === "Oui" || raw === "Non" ? raw : "";
  }
  return raw;
}

async function createPhase2ContinuationContext(doc, startY = 20) {
  const margin = 15;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const vcdIcons = await loadPhase2VcdIconsPngDataUrls();
  return {
    margin,
    pageWidth,
    pageHeight,
    innerWidth: pageWidth - margin * 2,
    y: startY,
    vcdIcons,
  };
}

async function drawFormalisationExAntePdf(doc, detail, options = {}) {
  const { omitPolicyBlocks = false, skipFinalize = false, continuation = false } = options;
  const payload = phase1DetailDisplayPayload(detail);
  const pm = payload.policyMeta || {};
  const contenu = pickFormalisationContenu(payload.contenu);
  const suiteLabel = "Formalisation ex ante (suite)";

  const ctx = continuation
    ? await createPhase2ContinuationContext(doc)
    : await initPhase2PublicPdfPage(doc);
  const { margin, innerWidth } = ctx;
  let y = ctx.y;

  if (omitPolicyBlocks) {
    y = drawSniSectionTitle(doc, ctx, y, "2. Formalisation ex ante — priorisation des options", suiteLabel);
  } else {
    y = drawSniHeroTitle(doc, ctx, y, "FORMALISATION EX ANTE");
    y = drawSniPresentation(doc, ctx, y, pm, detail);
    y = drawSniSectionTitle(doc, ctx, y, "2. Priorisation des options", suiteLabel);
  }

  const cols = [
    { label: "Question", w: innerWidth * 0.48 },
    { label: "Oui / Non", w: innerWidth * 0.12 },
    { label: "Réponses / commentaires", w: innerWidth * 0.4 },
  ];

  y = ensureY(doc, y, 14, ctx, suiteLabel);
  y = drawFormalTableHeader(doc, ctx, y, cols);

  FORMALISATION_EX_ANTE_QUESTIONS.forEach((q, index) => {
    const ouiNon = safe(contenu[`${q.id}OuiNon`]) || "—";
    const commentaires = safe(contenu[`${q.id}Commentaires`]) || "Non renseigné";
    y = drawFormalTableRow(
      doc,
      ctx,
      y,
      cols,
      [`Q${index + 1}. ${q.text}`, ouiNon, commentaires],
      { boldFirst: true, centerCols: [1], suiteLabel }
    );
  });

  if (!skipFinalize) {
    finalizePhase2PublicPdf(doc, detail, ctx);
  }
  return ctx;
}

async function drawEvaluationNotePdf(doc, detail, options = {}) {
  const { skipFinalize = false } = options;
  const payload = phase1DetailDisplayPayload(detail);
  const pm = payload.policyMeta || {};
  const contenu = sanitizeEvaluationNoteContenu(payload.contenu);
  const suiteLabel = "Note d'évaluation (suite)";

  const ctx = await initPhase2PublicPdfPage(doc);
  let y = ctx.y;

  y = drawSniHeroTitle(doc, ctx, y, "NOTE D'ÉVALUATION EX ANTE");
  y = drawSniPresentation(doc, ctx, y, pm, detail);

  let sectionIdx = 2;
  for (const section of EVALUATION_NOTE_SECTIONS) {
    const filledFields = section.fields.filter(
      (f) => evaluationFieldVisible(f, contenu) && fieldHasValue(f, contenu)
    );
    if (filledFields.length === 0) continue;

    y = drawSniSectionTitle(doc, ctx, y, `${sectionIdx}. ${section.title}`, suiteLabel, {
      keepWithBelow: 32,
    });

    let subIdx = 1;
    for (const field of filledFields) {
      const value = fieldDisplayValue(field, contenu);
      y = drawSniSubsection(
        doc,
        ctx,
        y,
        `${sectionIdx}.${subIdx}. ${field.label}`,
        value,
        suiteLabel
      );
      subIdx += 1;
    }
    sectionIdx += 1;
    y += 2;
  }

  if (!skipFinalize) {
    finalizePhase2PublicPdf(doc, detail, ctx);
  }
  return ctx;
}

export async function downloadPhase2FormalisationExAntePdf(detail) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  await drawFormalisationExAntePdf(doc, detail);
  doc.save(`${(detail?.publicId || "formalisation-ex-ante").toLowerCase()}.pdf`);
}

export async function downloadPhase2EvaluationNotePdf(detail) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  await drawEvaluationNotePdf(doc, detail);
  doc.save(`${(detail?.publicId || "evaluation-note").toLowerCase()}.pdf`);
}

async function drawElaborationGuideCompletPdf(doc, bundle) {
  const ctx = await drawEvaluationNotePdf(doc, bundle.evaluationDetail, { skipFinalize: true });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.addPage();
  doc.setFillColor(252, 252, 254);
  doc.rect(0, 0, pageWidth, pageHeight, "F");

  await drawFormalisationExAntePdf(doc, bundle.formalisationDetail, {
    omitPolicyBlocks: true,
    continuation: true,
    skipFinalize: true,
  });

  finalizePhase2PublicPdf(doc, bundle.evaluationDetail, ctx);
}

/** Télécharge le document d'élaboration complet (parcours guidé phase 2). */
export async function downloadElaborationGuideCompletPdf(bundle) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  await drawElaborationGuideCompletPdf(doc, bundle);
  const base = safe(bundle?.evaluationDetail?.publicId || "document-elaboration").toLowerCase();
  doc.save(`${base}-elaboration-complet.pdf`);
}
