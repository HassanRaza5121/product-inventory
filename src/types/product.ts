// One product, as the API describes it.
// IMPORTANT: a TypeScript type is a PROMISE about the data, not a check. TypeScript is erased when
// the app runs, so it cannot stop the server from sending something different. We check for real below.
export interface Product {
  id: number; // the API's id: a number, not text
  title: string;
  description: string;
  category: string; // a slug like "smartphones"
  price: number; // in US dollars
  discountPercentage: number;
  rating: number;
  stock: number; // how many are in the warehouse
  brand?: string; // the "?" means optional: some products have no brand
  thumbnail: string; // a small image address
  images: string[]; // all the image addresses
  isLocal?:boolean; // optional: true if the product was added locally, not from the API
}

// The shape of a LIST response. The API wraps the products with paging information.
export interface ProductsResponse {
  products: Product[]; // this page of products
  total: number; // how many products exist in total (needed for pagination later)
  skip: number; // how many were skipped before this page
  limit: number; // the page size that was used
}