import { RISK_TEMPLATE_BY_KEY } from "../../pages/ims/observatoire/obsRiskTemplates";

function descriptionParagraphsFromText(text) {
  const clean = String(text || "").trim();
  if (!clean) return [];
  if (clean.includes("\n\n")) {
    return clean.split(/\n\n+/).map((p) => p.trim()).filter(Boolean);
  }
  return clean.split(/\n+/).map((p) => p.trim()).filter(Boolean);
}

export function adminRiskPreviewReady(entries) {
  return (entries || []).some((e) => e.templateKey && RISK_TEMPLATE_BY_KEY[e.templateKey]);
}

export function adminRiskToPreview({ policyTitle, entries }) {
  const risks = [];

  for (const raw of entries || []) {
    if (!raw.templateKey || !RISK_TEMPLATE_BY_KEY[raw.templateKey]) continue;
    const template = RISK_TEMPLATE_BY_KEY[raw.templateKey];
    const descriptionText = String(raw.descriptionText || "").trim();
    const descriptionParagraphs = descriptionParagraphsFromText(descriptionText);

    risks.push({
      id: String(raw.templateKey),
      templateKey: String(raw.templateKey),
      title: template.title || raw.title || "",
      impact: Number(raw.impact) || 2,
      probability: Number(raw.probability) || 2,
      description: descriptionText,
      descriptionParagraphs,
    });
  }

  return {
    policyTitle: policyTitle || "Politique publique",
    risks,
  };
}
