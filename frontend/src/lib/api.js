const BASE = import.meta.env.VITE_API_URL || "/api";

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

function fieldErrorsFrom(detail) {
  if (!Array.isArray(detail)) return null;
  const map = {};
  for (const item of detail) {
    const key = Array.isArray(item.loc) ? item.loc[item.loc.length - 1] : "form";
    const msg = String(item.msg || "Invalid value").replace(/^Value error,\s*/i, "");
    map[key] = msg.charAt(0).toUpperCase() + msg.slice(1);
  }
  return map;
}

async function request(path, { method = "GET", body, headers = {}, signal } = {}) {
  const init = {
    method,
    credentials: "include",
    headers: { Accept: "application/json", ...headers },
    signal,
  };
  if (body !== undefined) {
    if (body instanceof FormData) {
      init.body = body;
    } else {
      init.headers["Content-Type"] = "application/json";
      init.body = JSON.stringify(body);
    }
  }

  let response;
  try {
    response = await fetch(`${BASE}${path}`, init);
  } catch {
    throw new ApiError("Can't reach the server. Please check your connection and try again.", 0, null);
  }

  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json") ? await response.json() : await response.text();

  if (!response.ok) {
    if (response.status === 401 && !path.startsWith("/auth/login")) {
      window.dispatchEvent(new CustomEvent("portfolio:unauthorized"));
    }
    const message =
      typeof payload === "string"
        ? payload
        : response.status === 429
          ? "Too many attempts. Please wait a moment and try again."
          : payload?.detail && typeof payload.detail === "string"
            ? payload.detail
            : "Something went wrong. Please try again.";
    const error = new ApiError(message, response.status, payload);
    error.fieldErrors = fieldErrorsFrom(payload?.detail);
    error.retryAfter = response.headers.get("retry-after");
    throw error;
  }

  return payload;
}

export const api = {
  get: (path, options) => request(path, { ...options, method: "GET" }),
  post: (path, body, options) => request(path, { ...options, method: "POST", body }),
  put: (path, body, options) => request(path, { ...options, method: "PUT", body }),
  patch: (path, body, options) => request(path, { ...options, method: "PATCH", body }),
  remove: (path, options) => request(path, { ...options, method: "DELETE" }),
  upload: (file) => {
    const data = new FormData();
    data.append("file", file);
    return request("/admin/upload", { method: "POST", body: data });
  },
};

export function errorMessage(error) {
  if (!error) return "Something went wrong. Please try again.";
  if (error instanceof ApiError || error.name === "ApiError") {
    if (error.fieldErrors) return Object.values(error.fieldErrors).slice(0, 2).join(" ");
    return error.message;
  }
  if (error.name === "TypeError") return "Can't reach the server. Please check your connection.";
  return error.message || "Something went wrong. Please try again.";
}
