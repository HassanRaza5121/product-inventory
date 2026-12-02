import type { ChangeEvent } from "react";
import Button from "./ui/Button";
import Icon from "./ui/Icon";
import { inputClass } from "./ui/fieldStyles";
import { formatCategory } from "../utils/productHelpers";
import { sortKeys, SORT_OPTIONS } from "../utils/productQuery";
import type { SortKey } from "../utils/productQuery";

// DAY 4 RECAP: no state here. Values come DOWN, changes go UP as function props.
interface ProductFiltersProps {
  search: string;
  category: string;
  sort: SortKey;
  categories: string[];
  isSearching: boolean; // the user is still typing, so the request has not been sent yet
  showClear: boolean;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onSortChange: (value: string) => void;
  onClear: () => void;
}

function ProductFilters({ search, category, sort, categories, isSearching, showClear, onSearchChange, onCategoryChange, onSortChange, onClear }: ProductFiltersProps) {
  const searchActive = search.trim() !== "";

  return (
    <div className="border-b border-slate-200 p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          {/* DAY 4 RECAP: a controlled input. Its value comes from the URL. */}
          <input
            type="search"
            value={search}
            onChange={(event: ChangeEvent<HTMLInputElement>) => onSearchChange(event.target.value)}
            placeholder="Search products"
            aria-label="Search products"
            className={`${inputClass} pl-9`}
          />
        </div>

        {/* Search and category can't be combined on this API, so search wins and the category menu is switched off */}
        <select
          value={searchActive ? "all" : category}
          disabled={searchActive || categories.length === 0}
          onChange={(event: ChangeEvent<HTMLSelectElement>) => onCategoryChange(event.target.value)}
          aria-label="Filter by category"
          className={`${inputClass} lg:w-52`}
        >
          <option value="all">All categories</option>
          {categories.map((slug) => (
            <option key={slug} value={slug}>{formatCategory(slug)}</option>
          ))}
        </select>

        <select value={sort} onChange={(event: ChangeEvent<HTMLSelectElement>) => onSortChange(event.target.value)} aria-label="Sort products" className={`${inputClass} lg:w-48`}>
          {sortKeys.map((key) => (
            <option key={key} value={key}>{SORT_OPTIONS[key].label}</option>
          ))}
        </select>

        {showClear && <Button variant="ghost" onClick={onClear}>Clear</Button>}
      </div>

      {/* A small status line. aria-live makes screen readers read it when it changes. */}
      <p className="mt-2 h-4 text-xs text-slate-500" aria-live="polite">
        {isSearching ? "Searching..." : searchActive ? "Category filter is off while searching." : ""}
      </p>
    </div>
  );
}

export default ProductFilters;