/** Référentiel des 8 risques — titres et descriptions par défaut (alignés backend). */
export const RISK_TITLE_TEMPLATES = [
  { templateKey: "1", title: "Politique et gouvernance" },
  { templateKey: "2", title: "Macro-économique" },
  { templateKey: "3", title: "Capacité institutionnelle de mise en œuvre et de durabilité" },
  { templateKey: "4", title: "Conception technique" },
  { templateKey: "5", title: "Parties prenantes" },
  { templateKey: "6", title: "Gestion budgétaire" },
  { templateKey: "7", title: "Environnement et social" },
  { templateKey: "8", title: "Autres politiques et stratégies politiques ministérielles" },
];

export const RISK_TEMPLATE_DESCRIPTIONS = {
  "1": [
    "Définitions des risques et éléments à évaluer",
    "Risques politiques : changement de gouvernement, élections, faiblesse de l'engagement politique, blocages législatifs ou financiers.",
    "Risques de gouvernance : faible transparence, responsabilité ou participation, présence de corruption ou pratiques non éthiques.",
  ],
  "2": [
    "Risques liés à l'économie pouvant affecter la réussite d'une politique publique, ayant pour cause des politiques économiques, chocs internes/externes, vulnérabilité du pays.",
  ],
  "3": [
    "Risques liés à des politiques publiques ou sectorielles existantes mal alignées, instables ou sous-financées pouvant compromettre la cohérence ou l'efficacité de la nouvelle politique publique.",
  ],
  "4": [
    "Solidité de la justification économique et des analyses préalables, qualité technique et complexité de la conception, nombre de composantes et souplesse du design de la politique, pertinence du cadre de dépenses publiques et des indicateurs retenus, conception des actions préalables.",
  ],
  "5": [
    "Risques liés à l'insuffisance des ressources humaines, financières ou organisationnelles pour concevoir, exécuter et pérenniser la politique publique.",
  ],
  "6": [
    "Risques de planification ou d'exécution budgétaire déficiente affectant la formulation, la programmation ou le financement de la politique.",
  ],
  "7": [
    "Risques environnementaux ou sociaux (exogènes ou générés) pouvant nuire à la pertinence, l'acceptabilité ou la durabilité de la politique publique.",
  ],
  "8": [
    "Risques liés à l'opposition ou l'incompréhension d'acteurs influents, pouvant bloquer ou orienter la conception ou la mise en œuvre de la politique.",
  ],
};

export const RISK_TEMPLATE_BY_KEY = Object.fromEntries(
  RISK_TITLE_TEMPLATES.map((t) => [t.templateKey, t]),
);

export function resolveRiskTemplateKey({ templateKey, title }) {
  if (templateKey && RISK_TEMPLATE_BY_KEY[templateKey]) return templateKey;
  const match = RISK_TITLE_TEMPLATES.find((t) => t.title === title);
  return match?.templateKey || "";
}

export function defaultDescriptionText(templateKey) {
  const paragraphs = RISK_TEMPLATE_DESCRIPTIONS[templateKey];
  if (!paragraphs?.length) return "";
  return paragraphs.join("\n\n");
}

export function paragraphsToDescriptionText(paragraphs) {
  if (!Array.isArray(paragraphs) || !paragraphs.length) return "";
  return paragraphs.join("\n\n");
}
