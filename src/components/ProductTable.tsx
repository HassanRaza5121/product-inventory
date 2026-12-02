import { Link } from "react-router"; // DAY 6 RECAP
import Badge from "./ui/Badge";
import Button from "./ui/Button";
import Icon from "./ui/Icon";
import { formatPrice } from "../utils/format";
import { formatCategory, getStockStatus } from "../utils/productHelpers";
import type { Product } from "../types/product";

// DAY 2 RECAP: OPTIONAL function props. The Actions column appears only if a callback is passed.
interface ProductTableProps {
  products: Product[];
  onEdit?: (product: Product) => void;
  onDelete?: (product: Product) => void;
}

// A small image, or a placeholder when there is no picture.
function Thumb({ src }: { src: string }) {
  if (src === "") {
    return (
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
        <Icon name="package" />
      </span>
    );
  }
  // alt="" because the product name is right next to it: the image is decoration
  return <img src={src} alt="" loading="lazy" className="size-10 shrink-0 rounded-lg bg-slate-100 object-cover" />;
}

function ProductTable({ products, onEdit, onDelete }: ProductTableProps) {
  const hasActions = onEdit !== undefined || onDelete !== undefined;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Products</caption>
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">Product</th>
            <th scope="col" className="hidden px-4 py-3 font-medium md:table-cell">Category</th>
            <th scope="col" className="px-4 py-3 font-medium">Price</th>
            <th scope="col" className="px-4 py-3 font-medium">Stock</th>
            <th scope="col" className="hidden px-4 py-3 font-medium lg:table-cell">Rating</th>
            {hasActions && <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {/* DAY 4 RECAP: the key is the product id, unique and stable */}
          {products.map((product) => {
            const stock = getStockStatus(product.stock);
            return (
              <tr key={product.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Thumb src={product.thumbnail} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {/* A product created in this session has no record on the server, so it has no detail page */}
                        {product.isLocal ? (
                          <p className="truncate font-medium">{product.title}</p>
                        ) : (
                          <Link to={`/products/${product.id}`} className="block truncate font-medium hover:text-brand-700 hover:underline">
                            {product.title}
                          </Link>
                        )}
                        {product.isLocal && <Badge tone="sky">New</Badge>}
                      </div>
                      <p className="truncate text-xs text-slate-500">{product.brand ?? "No brand"}</p>
                    </div>
                  </div>
                </td>
                <td className="hidden px-4 py-3 md:table-cell"><Badge>{formatCategory(product.category)}</Badge></td>
                <td className="px-4 py-3 font-medium">{formatPrice(product.price)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Badge tone={stock.tone}>{stock.label}</Badge>
                    <span className="text-xs text-slate-500">{product.stock}</span>
                  </div>
                </td>
                <td className="hidden px-4 py-3 text-slate-600 lg:table-cell">{product.rating.toFixed(1)}</td>
                {hasActions && (
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      {onEdit && (
                        <Button variant="ghost" ariaLabel={`Edit ${product.title}`} onClick={() => onEdit(product)}>
                          <Icon name="pencil" className="size-4" />
                        </Button>
                      )}
                      {onDelete && (
                        <Button variant="danger" ariaLabel={`Delete ${product.title}`} onClick={() => onDelete(product)}>
                          <Icon name="trash" className="size-4" />
                        </Button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default ProductTable;