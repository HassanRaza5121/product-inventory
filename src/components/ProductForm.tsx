import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Button from "./ui/Button";
import FormField from "./ui/FormField";
import { inputClass } from "./ui/fieldStyles";
import { toApiError } from "../api/client";
import { emptyFormValues, toFormValues, toProductInput, validateProductForm } from "../utils/productForm";
import { formatCategory } from "../utils/productHelpers";
import type { ProductFormErrors, ProductFormValues, ProductInput } from "../utils/productForm";
import type { Product } from "../types/product";

// DAY 2 RECAP: typed props. onSubmit returns a PROMISE: the form waits for the server.
interface ProductFormProps {
  initial?: Product; // given when editing, missing when creating
  categories: string[];
  submitLabel: string;
  onSubmit: (input: ProductInput) => Promise<void>;
  onCancel: () => void;
}

// A helper for the accessibility attributes every field needs
function fieldProps(id: string, error?: string) {
  return {
    "aria-invalid": error ? true : undefined, // tells screen readers the value is wrong
    "aria-describedby": error ? `${id}-error` : undefined, // links the input to its error text
  };
}

function ProductForm({ initial, categories, submitLabel, onSubmit, onCancel }: ProductFormProps) {
  // DAY 4 RECAP: ONE state object for all the controlled fields
  const [values, setValues] = useState<ProductFormValues>(initial ? toFormValues(initial) : emptyFormValues);
  const [errors, setErrors] = useState<ProductFormErrors>({});
  const [submitting, setSubmitting] = useState(false); // true while we wait for the server
  const [serverError, setServerError] = useState(""); // a failure reported by the API

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value })); // DAY 3 RECAP: copy, replace one field
    setErrors((previous) => ({ ...previous, [name]: undefined })); // editing a field clears ITS error
    setServerError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateProductForm(values, categories);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first !== undefined) {
      document.getElementById(first)?.focus(); // jump to the first field that needs fixing
      return;
    }

    setSubmitting(true);
    setServerError("");
    try {
      await onSubmit(toProductInput(values)); // wait for the server. The parent closes the dialog on success.
    } catch (error) {
      setServerError(toApiError(error).message); // keep the dialog open and show what went wrong
    } finally {
      setSubmitting(false); // always re-enable the button
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4">
      {serverError && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {serverError} You can press the button to try again.
        </p>
      )}

      <FormField id="title" label="Product name" error={errors.title}>
        <input id="title" name="title" value={values.title} onChange={handleChange} maxLength={80} className={inputClass} {...fieldProps("title", errors.title)} />
      </FormField>

      <FormField id="description" label="Description (optional)" error={errors.description}>
        <textarea id="description" name="description" rows={3} value={values.description} onChange={handleChange} className={inputClass} {...fieldProps("description", errors.description)} />
      </FormField>

      <FormField id="category" label="Category" error={errors.category}>
        <select id="category" name="category" value={values.category} onChange={handleChange} disabled={categories.length === 0} className={inputClass} {...fieldProps("category", errors.category)}>
          <option value="">{categories.length === 0 ? "Categories unavailable" : "Select a category"}</option>
          {categories.map((slug) => (
            <option key={slug} value={slug}>{formatCategory(slug)}</option>
          ))}
        </select>
      </FormField>

      <div className="grid grid-cols-2 gap-4">
        <FormField id="price" label="Price (USD)" error={errors.price}>
          <input id="price" name="price" type="number" inputMode="decimal" step="0.01" min="0" value={values.price} onChange={handleChange} className={inputClass} {...fieldProps("price", errors.price)} />
        </FormField>
        <FormField id="stock" label="Stock" error={errors.stock}>
          <input id="stock" name="stock" type="number" inputMode="numeric" step="1" min="0" value={values.stock} onChange={handleChange} className={inputClass} {...fieldProps("stock", errors.stock)} />
        </FormField>
      </div>

      <FormField id="brand" label="Brand (optional)">
        <input id="brand" name="brand" value={values.brand} onChange={handleChange} className={inputClass} />
      </FormField>

      <FormField id="thumbnail" label="Image address (optional)" error={errors.thumbnail}>
        <input id="thumbnail" name="thumbnail" type="url" placeholder="https://..." value={values.thumbnail} onChange={handleChange} className={inputClass} {...fieldProps("thumbnail", errors.thumbnail)} />
      </FormField>

      <div className="mt-2 flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel} disabled={submitting}>Cancel</Button>
        <Button type="submit" disabled={submitting || categories.length === 0}>{submitting ? "Saving..." : submitLabel}</Button>
      </div>
    </form>
  );
}

export default ProductForm;