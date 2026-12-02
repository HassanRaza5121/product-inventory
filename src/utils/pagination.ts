// Builds the buttons to show: 1 ... 4 5 6 ... 20. "gap" means "draw an ellipsis here".
export function getPageItems(current: number, total: number): Array<number | "gap"> {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1); // few pages: show all
  const wanted = new Set<number>([1, total, current - 1, current, current + 1]); // first, last, and the neighbours
  const pages = [...wanted].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  const items: Array<number | "gap"> = [];
  pages.forEach((page, index) => {
    if (index > 0 && page - pages[index - 1] > 1) items.push("gap"); // a hole between two numbers
    items.push(page);
  });
  return items;
}