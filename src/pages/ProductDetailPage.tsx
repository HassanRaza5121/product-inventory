import { useState } from "react";
import { useParams } from "react-router"; // DAY 6 RECAP: reads :productId from the URL
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Icon from "../components/ui/Icon";
import StateMessage from "../components/ui/StateMessage";
import { useGoBack } from "../hooks/useGoBack";
import { usePageTitle } from "../hooks/usePageTitle";
import { useProduct } from "../hooks/useProduct";
import { getErrorTitle } from "../utils/errors";
import { formatPrice } from "../utils/format";
import { formatCategory, getStockStatus, parseId } from "../utils/productHelpers";
import type { Product } from "../types/product";

// The part that DRAWS a loaded product. It has its own state (the selected picture).
function ProductDetails({ product }: { product: Product }) {
  const [selected, setSelected] = useState(0);
  const pictures = product.images.length > 0 ? product.images : product.thumbnail !== "" ? [product.thumbnail] : [];
  const stock = getStockStatus(product.stock);
  const finalPrice = product.price * (1 - product.discountPercentage / 100); // DERIVED, never stored
  const stars = Math.min(5, Math.max(0, Math.round(product.rating)));

  return (
    <div className="grid gap-8 p-6 lg:grid-cols-2">
      <div>
        <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-slate-100">
          {pictures.length > 0 ? (
            <img src={pictures[selected]} alt={product.title} className="size-full object-contain" />
          ) : (
            <Icon name="package" className="size-16 text-slate-300" />
          )}
        </div>
        {pictures.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto">
            {pictures.map((picture, index) => (
              <button key={picture} type="button" onClick={() => setSelected(index)} aria-label={`Show picture ${index + 1}`} aria-pressed={index === selected}
                className={`size-16 shrink-0 overflow-hidden rounded-lg border-2 bg-slate-100 ${index === selected ? "border-brand-600" : "border-transparent"}`}>
                <img src={picture} alt="" className="size-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{formatCategory(product.category)}</Badge>
          <Badge tone={stock.tone}>{stock.label}</Badge>
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">{product.title}</h1>
        <p className="mt-1 text-sm text-slate-500">{product.brand ?? "No brand"}</p>

        <p className="mt-3 text-amber-500" aria-label={`Rated ${product.rating.toFixed(1)} out of 5`}>
          {"★".repeat(stars)}{"☆".repeat(5 - stars)}
          <span className="ml-2 text-sm text-slate-600">{product.rating.toFixed(1)}</span>
        </p>

        <div className="mt-4 flex items-baseline gap-3">
          <span className="text-3xl font-bold">{formatPrice(finalPrice)}</span>
          {product.discountPercentage > 0 && (
            <>
              <span className="text-slate-400 line-through">{formatPrice(product.price)}</span>
              <Badge tone="emerald">-{Math.round(product.discountPercentage)}%</Badge>
            </>
          )}
        </div>

        <p className="mt-5 text-sm leading-6 text-slate-600">{product.description}</p>

        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-6 text-sm">
          <div><dt className="text-xs uppercase tracking-wide text-slate-500">In stock</dt><dd className="mt-1 font-medium">{product.stock} units</dd></div>
          <div><dt className="text-xs uppercase tracking-wide text-slate-500">Product id</dt><dd className="mt-1 font-medium">{product.id}</dd></div>
        </dl>
      </div>
    </div>
  );
}

// A grey placeholder shaped like the real page, shown while loading.
function DetailSkeleton() {
  return (
    <div role="status" aria-label="Loading product" className="grid gap-8 p-6 lg:grid-cols-2">
      <span className="sr-only">Loading product...</span>
      <div className="aspect-square animate-pulse rounded-xl bg-slate-200 motion-reduce:animate-none" />
      <div className="space-y-4">
        <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" />
        <div className="h-8 w-2/3 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" />
        <div className="h-24 animate-pulse rounded bg-slate-100 motion-reduce:animate-none" />
      </div>
    </div>
  );
}

function ProductDetailPage() {
  const { productId } = useParams<"productId">(); // always text (or undefined)
  const id = parseId(productId); // a valid number, or null
  const { status, product, error, retry } = useProduct(id);
  const goBack = useGoBack("/");
  usePageTitle(product !== null ? product.title : "Product");

  let content;
  if (status === "error" && error !== null) {
    const notFound = error.status === 404;
    content = (
      <StateMessage
        tone="error"
        icon={notFound ? "inbox" : "alert"}
        title={notFound ? "Product not found" : getErrorTitle(error)}
        description={notFound ? `There is no product with the id "${productId}".` : error.message}
        action={notFound ? <Button variant="secondary" onClick={goBack}>Go back</Button> : <Button variant="secondary" onClick={retry}><Icon name="refresh" className="size-4" />Try again</Button>}
      />
    );
  } else if (product === null) {
    content = <DetailSkeleton />;
  } else {
    // key={product.id}: a different product starts with a fresh picture selection
    content = <ProductDetails key={product.id} product={product} />;
  }

  return (
    <>
      <div className="mb-4">
        <Button variant="ghost" onClick={goBack}><Icon name="arrowLeft" className="size-4" />Back</Button>
      </div>
      <Card>{content}</Card>
    </>
  );
}

export default ProductDetailPage;