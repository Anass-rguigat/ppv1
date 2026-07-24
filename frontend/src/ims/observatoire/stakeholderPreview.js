/** Transforme les lignes du formulaire admin en payload graphique portail. */

const RING_KEYS = {
  1: "primarie",
  2: "secondaire",
  3: "tertiaire",
  4: "outer",
};

export function adminStakeholderPreviewReady(entries) {
  return (entries || []).some((e) => String(e.actorCode || "").trim());
}

export function adminStakeholderToPreview({ policyTitle, entries }) {
  const rings = { primarie: [], secondaire: [], tertiaire: [], outer: [] };
  const actorDescriptions = {};

  for (const raw of entries || []) {
    const actorCode = String(raw.actorCode || "").trim();
    if (!actorCode) continue;
    const ringLevel = Number(raw.ringLevel);
    const key = RING_KEYS[ringLevel];
    if (key) rings[key].push(actorCode);
    const desc = String(raw.description || "").trim();
    if (desc) actorDescriptions[actorCode] = desc;
  }

  return {
    policyTitle: policyTitle || "Politique publique",
    ...rings,
    actorDescriptions,
  };
}

export const STAKEHOLDER_RING_META = {
  1: { label: "Cocréer", color: "#1e40af" },
  2: { label: "Concerter", color: "#3b82f6" },
  3: { label: "Consulter", color: "#93c5fd" },
  4: { label: "Informer", color: "#f1f5f9" },
};
