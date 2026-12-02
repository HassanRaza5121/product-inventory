import type { ReactNode } from "react";
import { useSearchParams } from "react-router"; // DAY 6 RECAP: state that lives in the URL
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Icon from "../components/ui/Icon";
import PageHeader from "../components/ui/PageHeader";
import StateMessage from "../components/ui/StateMessage";
import Pagination from "../components/Pagination";
import ProductTable from "../components/ProductTable";
import TableSkeleton from "../components/TableSkeleton";
import { useProducts } from "../hooks/useProducts";
import { usePageTitle } from "../hooks/usePageTitle";
import { getErrorTitle } from "../utils/errors";
import { PAGE_SIZE, parsePage } from "../utils/productQuery";

function ProductsPage() {
  usePageTitle("Products");
  const [searchParams, setSearchParams] = useSearchParams();

  // The URL is the source of truth for the page: /?page=3
  const page = parsePage(searchParams.get("page"));

  const goToPage = (nextPage: number) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous); // DAY 3 RECAP: copy, never mutate
      if (nextPage === 1) next.delete("page"); // keep the URL clean on page 1
      else next.set("page", String(nextPage));
      return next;
    });
  };

  const { status, data, error, isStale, retry } = useProducts({ search: "", category: "all", sort: "default", page });

  // DERIVED: if the URL asks for a page beyond the end, we can detect it from the total.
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
    content = <StateMessage icon="inbox" title="No products found" description="There is nothing to show here yet." />;
  } else {
    content = (
      <div aria-busy={isStale} className={isStale ? "opacity-60 transition-opacity" : "transition-opacity"}>
        <ProductTable products={data.products} />
      </div>
    );
  }

  return (
    <>
      <PageHeader title="Products" description={data !== null ? `${data.total} products in the catalog.` : "Loading the catalog..."} />
      <Card className="overflow-hidden">
        {content}
        {/* The pagination bar needs the total, so it appears once we have data */}
        {data !== null && !isOutOfRange && <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={goToPage} />}
      </Card>
    </>
  );
}

export default ProductsPage;