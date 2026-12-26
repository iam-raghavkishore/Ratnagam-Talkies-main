async function parseJsonResponse<T extends { error?: string }>(response: Response, fallbackError: string): Promise<T> {
  const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
  const result = contentType.includes("application/json") ? (await response.json() as T) : null;
  if (!response.ok) {
    throw new Error(result?.error || (response.status === 413 ? "The uploaded files are too large." : fallbackError));
  }
  if (!result) throw new Error(fallbackError);
  return result;
}

export async function postAdminForm<T extends { error?: string }>(form: FormData, fallbackError: string): Promise<T> {
  const response = await fetch("/api/admin", { method: "POST", body: form });
  return parseJsonResponse<T>(response, fallbackError);
}

export async function fetchAdminPreview(url: string) {
  const response = await fetch("/api/admin/preview", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  return parseJsonResponse<{ error?: string; title?: string; description?: string; image?: string }>(
    response,
    "Could not fetch page preview.",
  );
}
