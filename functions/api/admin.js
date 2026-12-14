const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff"
  }
});

export async function onRequestGet({ request, env }) {
  if (!env.ADMIN_PASSWORD) return json({ error: "管理者パスワードが未設定です。" }, 503);
  const auth = request.headers.get("authorization") || "";
  const supplied = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!constantTimeEqual(supplied, env.ADMIN_PASSWORD)) {
    return json({ error: "パスワードが違います。" }, 401);
  }
  if (!env.SIGNATURES) return json({ error: "データベースが設定されていません。" }, 503);
  try {
    const result = await env.SIGNATURES.prepare(
      "SELECT id, stance, display_name, prefecture, areas, opinion, created_at FROM submissions ORDER BY id DESC LIMIT 500"
    ).all();
    return json({ submissions: result.results || [] });
  } catch {
    return json({ error: "回答を読み込めませんでした。" }, 500);
  }
}

function constantTimeEqual(a, b) {
  if (typeof a !== "string" || !a || typeof b !== "string" || !b) return false;
  let diff = a.length ^ b.length;
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}
