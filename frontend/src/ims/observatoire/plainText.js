/** Retire les balises HTML pour édition / affichage texte simple. */
export function htmlToPlainText(html) {
  if (!html) return "";
  if (typeof document === "undefined") {
    return String(html).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }
  const el = document.createElement("div");
  el.innerHTML = html;
  return (el.textContent || el.innerText || "").replace(/\r\n/g, "\n").trim();
}
