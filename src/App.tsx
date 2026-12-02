import { useEffect, useState } from "react"; // DAY 3 and 5 RECAP: state and effects
import { getProducts } from "./api/products";
import { formatPrice } from "./utils/format";
import type { ProductsResponse } from "./types/product";

function App() {
  // DAY 3 RECAP: typed state. null means "nothing has arrived yet".
  const [data, setData] = useState<ProductsResponse | null>(null);

  // DAY 5 RECAP: fetching is a SIDE EFFECT (it talks to the outside world), so it lives in useEffect.
  useEffect(() => {
    // NEW IN DAY 7: the effect function itself cannot be async, so we define an async
    // function inside it and call it.
    async function load() {
      const result = await getProducts({ limit: 10, skip: 0 }); // wait for the products
      console.log("response:", result); // TEMPORARY: look at it in the console
      setData(result); // store it, so React re-renders
    }
    load();
  }, []); // [] = run once, when the component first appears

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-3xl font-bold tracking-tight">Product Inventory</h1>

      {/* DAY 3 RECAP: a ternary picks between two screens */}
      {data === null ? (
        <p className="mt-4 text-slate-600">Loading...</p>
      ) : (
        <>
          <p className="mt-4 text-slate-600">
            Loaded {data.products.length} of {data.total} products.
          </p>
          <ul className="mt-4 divide-y divide-slate-200 rounded-lg border border-slate-300">
            {/* DAY 4 RECAP: .map() with a stable key. The id comes from the API. */}
            {data.products.map((product) => (
              <li key={product.id} className="flex items-center justify-between gap-4 p-3">
                <div>
                  <p className="font-medium">{product.title}</p>
                  <p className="text-xs text-slate-500">{product.category}</p>
                </div>
                <p className="font-semibold">{formatPrice(product.price)}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}

export default App;