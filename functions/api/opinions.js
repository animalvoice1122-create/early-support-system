const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "public, max-age=60",
    "x-content-type-options": "nosniff"
  }
});

export async function onRequestGet({ env }) {
  if (!env.SIGNATURES) return json({ opinions: [] }, 503);
  try {
    const result = await env.SIGNATURES.prepare(
      "SELECT prefecture, opinion, created_at FROM submissions WHERE is_public = 1 AND TRIM(opinion) != '' ORDER BY id DESC LIMIT 100"
    ).all();
    return json({ opinions: result.results || [] });
  } catch {
    return json({ opinions: [] }, 503);
  }
}
