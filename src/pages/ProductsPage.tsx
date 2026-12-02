import type { ReactNode } from "react";
import { useSearchParams } from "react-router";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Icon from "../components/ui/Icon";
import PageHeader from "../components/ui/PageHeader";
import StateMessage from "../components/ui/StateMessage";
import Pagination from "../components/Pagination";
import ProductFilters from "../components/ProductFilters";
import ProductTable from "../components/ProductTable";
import TableSkeleton from "../components/TableSkeleton";
import { useCategories } from "../hooks/useCategories";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { usePageTitle } from "../hooks/usePageTitle";
import { useProducts } from "../hooks/useProducts";
import { getErrorTitle } from "../utils/errors";
import { PAGE_SIZE, isSortKey, parsePage } from "../utils/productQuery";
import type { SortKey } from "../utils/productQuery";
import { useCallback, useState } from "react";
import Modal from "../components/ui/Modal";
import Notice from "../components/ui/Notice";
import type { NoticeData } from "../components/ui/Notice";
import ProductForm from "../components/ProductForm";
import { createProduct } from "../api/products";
import type { Product } from "../types/product";
import type { ProductInput } from "../utils/productForm";
import { updateProduct } from "../api/products";
import { getChanges } from "../utils/productForm";



function ProductsPage() {
  usePageTitle("Products");
  const [searchParams, setSearchParams] = useSearchParams();
  const categories = useCategories();

  // READ the filters from the URL, and fall back to safe defaults for bad values (DAY 6 RECAP).
  const search = searchParams.get("q") ?? ""; // exactly what the user typed
  const categoryParam = searchParams.get("category") ?? "all";
  const category = categories.length === 0 || categories.includes(categoryParam) ? categoryParam : "all";
  const sortParam = searchParams.get("sort");
  const sort: SortKey = isSortKey(sortParam) ? sortParam : "default";
  const page = parsePage(searchParams.get("page"));

  // NEW IN DAY 5/7: the DEBOUNCED search. The box updates instantly; the request waits for a pause.
  const debouncedSearch = useDebouncedValue(search, 400);
  const isSearching = search !== debouncedSearch; // the user is still typing

  // While the user is still typing, don't fetch at all (enabled = false). No wasted requests.
  const { status, data, error, isStale, retry /* [STEP 6] also take updateData here */ } = useProducts(
    { search: debouncedSearch.trim(), category, sort, page },
    !isSearching
  );

  // Change filters in the URL. Every filter change returns to page 1.
  const updateParams = (changes: Record<string, string>, replace = false) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        next.delete("page");
        Object.entries(changes).forEach(([key, value]) => {
          if (value === "" || value === "all" || value === "default") next.delete(key); // keep the URL clean
          else next.set(key, value);
        });
        return next;
      },
      { replace } // typing should not create one history entry per letter
    );
  };

  const goToPage = (nextPage: number) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (nextPage === 1) next.delete("page");
      else next.set("page", String(nextPage));
      return next;
    });
  };

  const hasActiveFilters = search !== "" || category !== "all" || sort !== "default";

  // [STEP 6] dialog state, notice and the create handler go here
    // Which dialog is open? null means none. A "union" of the three possibilities (DAY 2 RECAP).
  const [dialog, setDialog] = useState<
    { kind: "create" } | { kind: "edit"; product: Product } | { kind: "delete"; product: Product } | null
  >(null);
  const closeDialog = useCallback(() => setDialog(null), []);

  // The message toast. null means none. A stable dismiss function keeps the timer from restarting.
  const [notice, setNotice] = useState<NoticeData | null>(null);
  const dismissNotice = useCallback(() => setNotice(null), []);
  const showNotice = (text: string, tone: "success" | "error" = "success") => {
    setNotice({ id: crypto.randomUUID(), text, tone });
  };

  // CREATE. If createProduct throws, the form shows the error and the dialog stays open.
  const handleCreate = async (input: ProductInput) => {
    const { product, serverId } = await createProduct(input); // wait for the server
    // Only now, after success, change the screen. We put the new product at the top.
    updateData((current) => ({ ...current, products: [product, ...current.products], total: current.total + 1 }));
    setDialog(null);
    showNotice(`"${product.title}" was added (the server returned id ${serverId}, simulated).`);
  };
    // EDIT. Pessimistic: wait for the server, then change the screen.
  const handleEdit = async (product: Product, input: ProductInput) => {
    const changes = getChanges(product, input); // only the fields that differ
    if (Object.keys(changes).length === 0) {
      setDialog(null);
      showNotice("No changes to save.");
      return; // nothing changed: don't bother the server
    }

    // A product created in this session has no record on the server, so there is nothing to update there.
    if (!product.isLocal) await updateProduct(product.id, changes);

    // Our own copy is the truth: merge the changes into the product we already have.
    const updated: Product = { ...product, ...changes };
    updateData((current) => ({ ...current, products: current.products.map((item) => (item.id === updated.id ? updated : item)) }));
    setDialog(null);
    showNotice(`"${updated.title}" was updated (demo: not saved on the server).`);
  };
  // [STEP 8] the delete handler goes here

  const totalPages = data === null ? 1 : Math.max(1, Math.ceil(data.total / PAGE_SIZE));
  const isOutOfRange = data !== null && data.total > 0 && page > totalPages;

  let content: ReactNode;
  if (status === "error" && error !== null) {
    content = (
      <StateMessage tone="error" icon="alert" title={getErrorTitle(error)} description={error.message}
        action={<Button variant="secondary" onClick={retry}><Icon name="refresh" className="size-4" />Try again</Button>} />
    );
  } else if (data === null) {
    content = <TableSkeleton />;
  } else if (isOutOfRange) {
    content = (
      <StateMessage icon="inbox" title="That page doesn't exist" description={`There are only ${totalPages} pages.`}
        action={<Button variant="secondary" onClick={() => goToPage(1)}>Go to the first page</Button>} />
    );
  } else if (data.products.length === 0) {
    content = hasActiveFilters ? (
      <StateMessage icon="search" title="No products match" description="Try a different search or clear the filters."
        action={<Button variant="secondary" onClick={() => setSearchParams({})}>Clear filters</Button>} />
    ) : (
      <StateMessage icon="inbox" title="No products yet" description="Add your first product to get started." />
    );
  } else {
    content = (
      <div aria-busy={isStale} className={isStale ? "opacity-60 transition-opacity" : "transition-opacity"}>
        <ProductTable products={data.products} onEdit={(product) => setDialog({ kind: "edit", product })} />
      </div>
    );
  }

  return (
    <>
      <PageHeader title="Products" description={data !== null ? `${data.total} products match.` : "Loading the catalog..."}>
        {/* [STEP 6] the "Add product" button goes here */}
        <Button onClick={() => setDialog({ kind: "create" })}>
          <Icon name="plus" className="size-4" />
          Add product
        </Button>
      </PageHeader>

      <Card className="overflow-hidden">
        <ProductFilters
          search={search}
          category={category}
          sort={sort}
          categories={categories}
          isSearching={isSearching}
          showClear={hasActiveFilters}
          onSearchChange={(value) => updateParams({ q: value }, true)}
          onCategoryChange={(value) => updateParams({ category: value })}
          onSortChange={(value) => updateParams({ sort: value })}
          onClear={() => setSearchParams({})}
        />
        {content}
        {data !== null && !isOutOfRange && <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={goToPage} />}
      </Card>
      <Modal open={dialog?.kind === "create"} title="Add product" onClose={closeDialog}>
        <ProductForm categories={categories} submitLabel="Add product" onSubmit={handleCreate} onCancel={closeDialog} />
      </Modal>

            <Modal open={dialog?.kind === "edit"} title="Edit product" onClose={closeDialog}>
        {dialog?.kind === "edit" && (
          <ProductForm
            key={dialog.product.id} // a different product means a fresh form
            initial={dialog.product}
            categories={categories}
            submitLabel="Save changes"
            onSubmit={(input) => handleEdit(dialog.product, input)}
            onCancel={closeDialog}
          />
        )}
      </Modal>
      {/* [STEP 8] the delete dialog goes here */}

      {notice !== null && <Notice key={notice.id} text={notice.text} tone={notice.tone} onDismiss={dismissNotice} />}
    </>
  );
}

export default ProductsPage;
