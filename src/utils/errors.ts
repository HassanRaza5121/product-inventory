import type { ApiError } from "../api/client";

// A short, human title for each kind of failure. The detailed message comes from the ApiError itself.
export function getErrorTitle(error: ApiError): string {
  if (error.status === 0) return "Can't load the data"; // network failure or unexpected response
  if (error.status === 404) return "Not found";
  if (error.status >= 500) return "The server had a problem";
  return "Something went wrong";
}