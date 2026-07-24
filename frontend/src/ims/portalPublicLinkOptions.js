export const PORTAL_LINK_CUSTOM = "__custom__";

export const PORTAL_LINK_GROUPS = [
  {
    label: "Pages principales",
    options: [
      { value: "/", label: "Accueil" },
      { value: "/politiques/domaines", label: "Politiques par domaines" },
      { value: "/politiques/ministeres", label: "Politiques par ministères" },
      { value: "/e-learning", label: "E-learning" },
    ],
  },
  {
    label: "Outils",
    options: [
      { value: "/outils/cartographie", label: "Cartographie des politiques" },
      { value: "/outils/interdependences", label: "Matrice des interdépendances" },
      { value: "/outils/matrice", label: "Matrice des parties prenantes" },
      { value: "/outils/matrice-risques", label: "Matrice des risques" },
    ],
  },
  {
    label: "Sections de l'accueil",
    options: [
      { value: "#vision-wheel", label: "Roue des politiques (vision)" },
      { value: "#domains-section-title", label: "Domaines d'action" },
      { value: "#how-it-works-title", label: "Comment ça fonctionne" },
      { value: "#strategic-tools-title", label: "Outils stratégiques" },
      { value: "#elearning-title", label: "Bloc E-learning" },
      { value: "#news-resources-title", label: "Actualités & ressources" },
    ],
  },
];

const FLAT_OPTIONS = PORTAL_LINK_GROUPS.flatMap((group) => group.options);

export function flattenPortalLinkOptions() {
  return FLAT_OPTIONS;
}

export function isKnownPortalLink(value) {
  if (value == null || value === "") return false;
  return FLAT_OPTIONS.some((option) => option.value === value);
}

export function portalLinkLabel(value) {
  const match = FLAT_OPTIONS.find((option) => option.value === value);
  return match?.label || value || "—";
}
