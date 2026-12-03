export class ApiError extends Error {
  constructor(message, status, fieldErrors) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export async function api(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  // FormData (file uploads) sets its own Content-Type, so only JSON gets one here
  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) headers["Content-Type"] = "application/json";
  const token = localStorage.getItem("token");
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Can't reach the server. Is the backend running?", 0);
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 401 && auth) {
      window.dispatchEvent(new Event("auth:expired"));
      throw new ApiError("Your session expired. Please sign in again.", 401);
    }
    const firstFieldError = data?.errors && Object.values(data.errors)[0];
    throw new ApiError(
      firstFieldError || data?.message || "Something went wrong.",
      res.status,
      data?.errors,
    );
  }
  return data;
}

// Downloads a protected file. A plain <a href> can't send the login token,
// so the file is fetched with the token and then saved through a temporary link.
export async function apiDownload(path, fileName) {
  const token = localStorage.getItem("token");
  let res;
  try {
    res = await fetch(`/api${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  } catch {
    throw new ApiError("Can't reach the server. Is the backend running?", 0);
  }

  if (!res.ok) {
    if (res.status === 401) {
      window.dispatchEvent(new Event("auth:expired"));
      throw new ApiError("Your session expired. Please sign in again.", 401);
    }
    const data = await res.json().catch(() => null);
    throw new ApiError(data?.message || "Could not download the file.", res.status);
  }

  const url = URL.createObjectURL(await res.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName || "download";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}