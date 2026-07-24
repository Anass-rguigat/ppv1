const ENTITY_LABELS = {
  "phase1:interdependances": "Interdépendances",
  "phase1:parties-prenantes": "Parties prenantes",
  "phase1:risques": "Risques",
  "phase1:validation-cadrage": "Validation cadrage",
  "phase1:problematiques": "Problématiques",
  "phase2:evaluation-note": "Évaluation ex ante",
  "phase2:formalisation-ex-ante": "Formalisation",
  "phase3:checklist-adoption": "Checklist adoption",
};

/** Libellés métier en français (fallback si l'API n'a pas encore renvoyé object_label). */
export function notificationObjectLabel(entityType, entityId) {
  const label = ENTITY_LABELS[entityType] || "Saisie CNCPP";
  const id = entityId ?? "";
  return id ? `${label} — réf. ${id}` : label;
}

export function notificationObjectShort(entityType) {
  return ENTITY_LABELS[entityType] || "Dossier";
}
