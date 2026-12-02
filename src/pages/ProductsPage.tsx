import { useCallback, useState } from "react";
import type { ReactNode } from "react";
import { useSearchParams } from "react-router";
import { createProduct, deleteProduct, updateProduct } from "../api/products";
import { toApiError } from "../api/client";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Icon from "../components/ui/Icon";
import Modal from "../components/ui/Modal";
import Notice from "../components/ui/Notice";
import PageHeader from "../components/ui/PageHeader";
import StateMessage from "../components/ui/StateMessage";
import Pagination from "../components/Pagination";
import ProductFilters from "../components/ProductFilters";
import ProductForm from "../components/ProductForm";
import ProductTable from "../components/ProductTable";
import TableSkeleton from "../components/TableSkeleton";
import { useCategories } from "../hooks/useCategories";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { usePageTitle } from "../hooks/usePageTitle";
import { useProducts } from "../hooks/useProducts";
import { getErrorTitle } from "../utils/errors";
import { getChanges } from "../utils/productForm";
import { PAGE_SIZE, isSortKey, parsePage } from "../utils/productQuery";
import type { NoticeData } from "../components/ui/Notice";
import type { Product } from "../types/product";
import type { ProductInput } from "../utils/productForm";
import type { SortKey } from "../utils/productQuery";

function ProductsPage() {
  usePageTitle("Products");
  const [searchParams, setSearchParams] = useSearchParams();
  const categories = useCategories();

  // Filters live in the URL
  const search = searchParams.get("q") ?? "";
  const categoryParam = searchParams.get("category") ?? "all";
  const category = categories.length === 0 || categories.includes(categoryParam) ? categoryParam : "all";
  const sortParam = searchParams.get("sort");
  const sort: SortKey = isSortKey(sortParam) ? sortParam : "default";
  const page = parsePage(searchParams.get("page"));

  // Debounced search: the request waits for a pause in typing
  const debouncedSearch = useDebouncedValue(search, 400);
  const isSearching = search !== debouncedSearch;
  const { status, data, error, isStale, retry, updateData } = useProducts(
    { search: debouncedSearch.trim(), category, sort, page },
    !isSearching
  );

  const updateParams = (changes: Record<string, string>, replace = false) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        next.delete("page");
        Object.entries(changes).forEach(([key, value]) => {
          if (value === "" || value === "all" || value === "default") next.delete(key);
          else next.set(key, value);
        });
        return next;
      },
      { replace }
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

  // Dialogs and notice
  const [dialog, setDialog] = useState<
    { kind: "create" } | { kind: "edit"; product: Product } | { kind: "delete"; product: Product } | null
  >(null);
  const closeDialog = useCallback(() => setDialog(null), []);
  const [notice, setNotice] = useState<NoticeData | null>(null);
  const dismissNotice = useCallback(() => setNotice(null), []);
  const showNotice = (text: string, tone: "success" | "error" = "success") => {
    setNotice({ id: crypto.randomUUID(), text, tone });
  };

  // CREATE (pessimistic)
  const handleCreate = async (input: ProductInput) => {
    const { product, serverId } = await createProduct(input);
    updateData((current) => ({ ...current, products: [product, ...current.products], total: current.total + 1 }));
    setDialog(null);
    showNotice(`"${product.title}" was added (the server returned id ${serverId}, simulated).`);
  };

  // EDIT (pessimistic, only changed fields)
  const handleEdit = async (product: Product, input: ProductInput) => {
    const changes = getChanges(product, input);
    if (Object.keys(changes).length === 0) {
      setDialog(null);
      showNotice("No changes to save.");
      return;
    }
    if (!product.isLocal) await updateProduct(product.id, changes);
    const updated: Product = { ...product, ...changes };
    updateData((current) => ({ ...current, products: current.products.map((item) => (item.id === updated.id ? updated : item)) }));
    setDialog(null);
    showNotice(`"${updated.title}" was updated (demo: not saved on the server).`);
  };

  // DELETE (optimistic, with rollback)
  const handleDelete = async (product: Product) => {
    const index = data !== null ? data.products.findIndex((item) => item.id === product.id) : -1;
    setDialog(null);
    updateData((current) => ({ ...current, products: current.products.filter((item) => item.id !== product.id), total: current.total - 1 }));
    try {
      if (!product.isLocal) await deleteProduct(product.id);
      showNotice(`"${product.title}" was deleted (demo: not removed on the server).`);
    } catch (failure) {
      updateData((current) => {
        const products = [...current.products];
        products.splice(Math.min(Math.max(index, 0), products.length), 0, product);
        return { ...current, products, total: current.total + 1 };
      });
      showNotice(`Could not delete "${product.title}": ${toApiError(failure).message}`, "error");
    }
  };

  // What to show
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
        <ProductTable
          products={data.products}
          onEdit={(product) => setDialog({ kind: "edit", product })}
          onDelete={(product) => setDialog({ kind: "delete", product })}
        />
      </div>
    );
  }

  return (
    <>
      <PageHeader title="Products" description={data !== null ? `${data.total} products match.` : "Loading the catalog..."}>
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
          <ProductForm key={dialog.product.id} initial={dialog.product} categories={categories} submitLabel="Save changes"
            onSubmit={(input) => handleEdit(dialog.product, input)} onCancel={closeDialog} />
        )}
      </Modal>

      <Modal open={dialog?.kind === "delete"} title="Delete product?" onClose={closeDialog}>
        {dialog?.kind === "delete" && (
          <>
            <p className="text-sm text-slate-600">
              Are you sure you want to delete <strong>{dialog.product.title}</strong>? This action can't be undone.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="ghost" onClick={closeDialog}>Cancel</Button>
              <Button variant="dangerSolid" onClick={() => handleDelete(dialog.product)}>Delete</Button>
            </div>
          </>
        )}
      </Modal>

      {notice !== null && <Notice key={notice.id} text={notice.text} tone={notice.tone} onDismiss={dismissNotice} />}
    </>
  );
}

export default ProductsPage;