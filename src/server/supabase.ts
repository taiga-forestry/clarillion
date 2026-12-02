type SupabaseRequestOptions = {
  method?: string;
  body?: string;
  prefer?: string;
};

function projectConfig(): { url: string; secretKey: string } {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secretKey) throw new Error("Set SUPABASE_URL and SUPABASE_SECRET_KEY in the server environment.");
  return { url, secretKey };
}

export async function supabaseRequest<T>(path: string, options: SupabaseRequestOptions = {}): Promise<T> {
  const { url, secretKey } = projectConfig();
  const response = await fetch(`${url}/rest/v1/${path}`, {
    method: options.method ?? "GET",
    cache: "no-store",
    headers: {
      apikey: secretKey,
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
      ...(options.prefer ? { Prefer: options.prefer } : {}),
    },
    ...(options.body ? { body: options.body } : {}),
  });

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try { data = JSON.parse(text); }
    catch { data = text; }
  }
  if (!response.ok) {
    const detail = typeof data === "object" && data !== null && "message" in data
      ? String(data.message)
      : response.statusText;
    throw new Error(`Supabase request failed (${response.status}): ${detail}`);
  }
  return data as T;
}
