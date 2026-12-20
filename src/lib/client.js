/** Small fetch helper for client components using the API response convention. */
export async function apiFetch(url, { method = "GET", body, headers } = {}) {
  const res = await fetch(url, {
    method,
    headers: body && !(body instanceof FormData) ? { "Content-Type": "application/json", ...headers } : headers,
    body: body ? (body instanceof FormData ? body : JSON.stringify(body)) : undefined,
  });
  let json = {};
  try {
    json = await res.json();
  } catch {
    /* empty body */
  }
  if (!res.ok || json.success === false) {
    const err = new Error(json.message || "Request failed");
    err.status = res.status;
    err.errors = json.errors || {};
    throw err;
  }
  return json.data;
}
