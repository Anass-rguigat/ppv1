/** Remonte le contenu IMS en haut après navigation (guide, vérification, Suivant). */
export function scrollImsToTop() {
  if (typeof window === "undefined") return;

  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;

  for (const selector of [".gov-content", ".gov-main", ".cg-page"]) {
    const el = document.querySelector(selector);
    if (el instanceof HTMLElement && el.scrollTop > 0) {
      el.scrollTop = 0;
    }
  }
}
