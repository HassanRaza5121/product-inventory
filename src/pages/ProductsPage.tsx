import type { ReactNode } from "react";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Icon from "../components/ui/Icon";
import PageHeader from "../components/ui/PageHeader";
import StateMessage from "../components/ui/StateMessage";
import ProductTable from "../components/ProductTable";
import TableSkeleton from "../components/TableSkeleton";
import { useProducts } from "../hooks/useProducts";
import { usePageTitle } from "../hooks/usePageTitle";
import { getErrorTitle } from "../utils/errors";
import { DEFAULT_QUERY } from "../utils/productQuery";

function ProductsPage() {
  usePageTitle("Products");

  // For now the query is fixed. Steps 3 and 4 make it change with the user.
  const { status, data, error, isStale, retry } = useProducts(DEFAULT_QUERY);

  // NEW IN DAY 7: decide WHAT to show with a chain of conditions. Order matters: the first match wins.
  let content: ReactNode;
  if (status === "error" && error !== null) {
    // 1. FAILED
    content = (
      <StateMessage
        tone="error"
        icon="alert"
        title={getErrorTitle(error)}
        description={error.message}
        action={
          <Button variant="secondary" onClick={retry}>
            <Icon name="refresh" className="size-4" />
            Try again
          </Button>
        }
      />
    );
  } else if (data === null) {
    // 2. WAITING, and nothing to show yet
    content = <TableSkeleton />;
  } else if (data.products.length === 0) {
    // 3. SUCCEEDED, but there is nothing to list
    content = <StateMessage icon="inbox" title="No products found" description="There is nothing to show here yet." />;
  } else {
    // 4. SUCCEEDED. If a newer request is loading, keep showing the old table, dimmed.
    content = (
      <div aria-busy={isStale} className={isStale ? "opacity-60 transition-opacity" : "transition-opacity"}>
        <ProductTable products={data.products} />
      </div>
    );
  }

  return (
    <>
      <PageHeader title="Products" description={data !== null ? `${data.total} products in the catalog.` : "Loading the catalog..."} />
      <Card className="overflow-hidden">{content}</Card>
    </>
  );
}

export default ProductsPage;