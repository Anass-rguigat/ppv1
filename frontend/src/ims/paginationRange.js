/**
 * Construit une liste compacte de pages avec ellipses.
 * Ex. : page 1/33 → [1, 2, 3, "ellipsis", 33]
 *       page 15/33 → [1, "ellipsis", 14, 15, 16, "ellipsis", 33]
 *
 * @param {number} currentPage page courante (1-indexée)
 * @param {number} totalPages nombre total de pages
 * @param {{ siblingCount?: number, boundaryCount?: number }} [options]
 * @returns {Array<number|"ellipsis">}
 */
export function getPaginationItems(currentPage, totalPages, options = {}) {
  const siblingCount = Math.max(0, options.siblingCount ?? 1);
  const boundaryCount = Math.max(1, options.boundaryCount ?? 1);

  const total = Math.max(1, Math.floor(Number(totalPages) || 1));
  const current = Math.min(total, Math.max(1, Math.floor(Number(currentPage) || 1)));

  // Nombre max de boutons numériques sans ellipses
  const totalNumbers = boundaryCount * 2 + siblingCount * 2 + 3;
  if (total <= totalNumbers) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const startPages = Array.from({ length: boundaryCount }, (_, i) => i + 1);
  const endPages = Array.from({ length: boundaryCount }, (_, i) => total - boundaryCount + 1 + i);

  const siblingsStart = Math.max(
    Math.min(current - siblingCount, total - boundaryCount - siblingCount * 2 - 1),
    boundaryCount + 2,
  );
  const siblingsEnd = Math.min(
    Math.max(current + siblingCount, boundaryCount + siblingCount * 2 + 2),
    endPages[0] - 2,
  );

  const items = [...startPages];

  if (siblingsStart > boundaryCount + 2) {
    items.push("ellipsis");
  } else if (boundaryCount + 1 < endPages[0] - 1) {
    items.push(boundaryCount + 1);
  }

  for (let page = siblingsStart; page <= siblingsEnd; page += 1) {
    items.push(page);
  }

  if (siblingsEnd < endPages[0] - 2) {
    items.push("ellipsis");
  } else if (endPages[0] - 1 > boundaryCount) {
    items.push(endPages[0] - 1);
  }

  items.push(...endPages);
  return items;
}
