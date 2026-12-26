export type Result<T> = { ok: true; data: T } | { ok: false; status: number; error: string };

export async function postJson<T>(url: string, body: unknown = {}): Promise<Result<T>> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    return res.ok ? { ok: true, data } : { ok: false, status: res.status, error: data.error ?? "Something went wrong. Please try again." };
  } catch {
    return { ok: false, status: 0, error: "We couldn't reach the server. Check your connection and try again." };
  }
}
