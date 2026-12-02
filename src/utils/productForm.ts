import type { Product } from "../types/product";

// What the form holds WHILE typing: everything is text, because inputs always give text (DAY 4 RECAP).
export interface ProductFormValues {
  title: string;
  description: string;
  category: string;
  price: string;
  stock: string;
  brand: string;
  thumbnail: string;
}

export type ProductFormErrors = Partial<Record<keyof ProductFormValues, string>>;

// What we SEND to the API: real numbers.
export interface ProductInput {
  title: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  brand?: string;
  thumbnail: string;
}

export const emptyFormValues: ProductFormValues = { title: "", description: "", category: "", price: "", stock: "", brand: "", thumbnail: "" };

// Product -> form values, for the Edit dialog (Step 7).
export function toFormValues(product: Product): ProductFormValues {
  return {
    title: product.title,
    description: product.description,
    category: product.category,
    price: String(product.price),
    stock: String(product.stock),
    brand: product.brand ?? "",
    thumbnail: product.thumbnail,
  };
}

// DAY 4 RECAP: validation is a pure function: values in, error messages out.
export function validateProductForm(values: ProductFormValues, categories: string[]): ProductFormErrors {
  const errors: ProductFormErrors = {};

  const title = values.title.trim();
  if (title === "") errors.title = "Enter a product name.";
  else if (title.length < 3) errors.title = "The name must be at least 3 characters.";
  else if (title.length > 80) errors.title = "The name must be 80 characters or fewer.";

  if (values.description.trim().length > 500) errors.description = "The description must be 500 characters or fewer.";

  if (values.category === "") errors.category = "Choose a category.";
  else if (!categories.includes(values.category)) errors.category = "Choose one of the listed categories.";

  const price = Number(values.price);
  if (values.price.trim() === "") errors.price = "Enter a price.";
  else if (!Number.isFinite(price) || price <= 0) errors.price = "The price must be greater than 0.";
  else if (price > 1000000) errors.price = "The price is too high.";

  const stock = Number(values.stock);
  if (values.stock.trim() === "") errors.stock = "Enter the stock quantity.";
  else if (!Number.isInteger(stock) || stock < 0) errors.stock = "Stock must be a whole number, 0 or more.";
  else if (stock > 100000) errors.stock = "That quantity is too high.";

  const thumbnail = values.thumbnail.trim();
  if (thumbnail !== "") {
    try {
      const url = new URL(thumbnail); // throws if it is not a valid address
      if (url.protocol !== "http:" && url.protocol !== "https:") errors.thumbnail = "Use an http or https address.";
    } catch {
      errors.thumbnail = "Enter a valid image address, like https://...";
    }
  }

  return errors;
}

// Valid form values -> the object we send. Call this only AFTER validation passes.
export function toProductInput(values: ProductFormValues): ProductInput {
  const brand = values.brand.trim();
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    category: values.category,
    price: Number(values.price), // text -> number
    stock: Number(values.stock),
    brand: brand === "" ? undefined : brand,
    thumbnail: values.thumbnail.trim(),
  };
}

// Which fields differ from the saved product? Used by Edit (Step 7) to send only what changed.
export function getChanges(product: Product, input: ProductInput): Partial<ProductInput> {
  const changes: Partial<ProductInput> = {};
  if (input.title !== product.title) changes.title = input.title;
  if (input.description !== product.description) changes.description = input.description;
  if (input.category !== product.category) changes.category = input.category;
  if (input.price !== product.price) changes.price = input.price;
  if (input.stock !== product.stock) changes.stock = input.stock;
  if ((input.brand ?? "") !== (product.brand ?? "")) changes.brand = input.brand;
  if (input.thumbnail !== product.thumbnail) changes.thumbnail = input.thumbnail;
  return changes;
}