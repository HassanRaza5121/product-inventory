// The one place that knows the API's address. Change it here and everything follows.
export const BASE_URL = "https://dummyjson.com";

// NEW IN DAY 7: our own error type. Every failure in the app will be an ApiError,
// so the screens only have to handle ONE kind of error.
export class ApiError extends Error {
  status: number; // the HTTP status, or 0 when no response arrived at all

  constructor(message: string, status: number) {
    super(message); // sets the normal Error message
    this.name = "ApiError"; // makes it easy to recognize in the console
    this.status = status;
  }
}

// A type guard: is this value an object that has a text "message"? APIs often send { message: "..." } on errors.
function hasMessage(value: unknown): value is { message: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "message" in value &&
    typeof value.message === "string"
  );
}

// NEW IN DAY 7: one function for EVERY request. It returns "unknown" on purpose:
// we have not checked the data yet, so we must not pretend we know its type.
export async function request(path: string, options: RequestInit = {}): Promise<unknown> {
  // Only requests WITH a body need the JSON header. Adding it to a GET would trigger an extra
  // browser "preflight" request for nothing.
  const headers = new Headers(options.headers);
  if (options.body != null && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    // fetch() starts the request and resolves with a Response, once the server answers.
    response = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  } catch (error) {
    // A cancelled request is NOT a failure. Step 3 uses this. We pass it on untouched.
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    // FAILURE TYPE 1: the network. fetch() threw. There is no response and no status.
    throw new ApiError("Could not reach the server. Check your internet connection.", 0);
  }

  // FAILURE TYPE 2: an HTTP error. fetch() did NOT throw (see the lab), so we check ourselves.
  if (!response.ok) {
    let message = `Request failed with status ${response.status}.`; // a default message
    try {
      const body: unknown = await response.json(); // try to read the server's own message
      if (hasMessage(body)) message = body.message;
    } catch {
      // the error body was not JSON: keep the default message
    }
    throw new ApiError(message, response.status);
  }

  return response.json(); // success: parse the JSON text into a JavaScript value
}



// A cancelled request is not a failure. Callers use this to ignore it.
export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

// Whatever was thrown, hand the screen a real ApiError.
export function toApiError(error: unknown): ApiError {
  return error instanceof ApiError ? error : new ApiError("Something went wrong. Please try again.", 0);
}