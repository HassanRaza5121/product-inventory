import Icon from "./ui/Icon";
import { getPageItems } from "../utils/pagination";

// DAY 4 RECAP: no state here. The parent owns the page; this component reports clicks.
interface PaginationProps {
  page: number; // the current page, starting at 1
  pageSize: number;
  total: number; // how many products exist for the current search and filters
  onPageChange: (page: number) => void;
}

const pageButton =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:opacity-40";

function Pagination({ page, pageSize, total, onPageChange }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize)); // DERIVED: 194 / 10 = 20 pages
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1; // first item number on this page
  const to = Math.min(page * pageSize, total); // last item number on this page

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row">
      <p className="text-sm text-slate-600">
        Showing {from}-{to} of {total}
      </p>

      {totalPages > 1 && (
        <nav aria-label="Pagination" className="flex items-center gap-1">
          <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)} className={`${pageButton} text-slate-600 hover:bg-slate-100`}>
            <Icon name="chevronLeft" className="size-4" />
          </button>

          {getPageItems(page, totalPages).map((item, index) =>
            item === "gap" ? (
              <span key={`gap-${index}`} className="px-1 text-slate-400">...</span>
            ) : (
              <button
                key={item}
                type="button"
                aria-label={`Page ${item}`}
                aria-current={item === page ? "page" : undefined} // tells screen readers which page is current
                onClick={() => onPageChange(item)}
                className={`${pageButton} ${item === page ? "bg-brand-600 text-white" : "text-slate-700 hover:bg-slate-100"}`}
              >
                {item}
              </button>
            )
          )}

          <button type="button" aria-label="Next page" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} className={`${pageButton} text-slate-600 hover:bg-slate-100`}>
            <Icon name="chevronRight" className="size-4" />
          </button>
        </nav>
      )}
    </div>
  );
}

export default Pagination;