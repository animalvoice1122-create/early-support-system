const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff"
  }
});

function authorized(request, env) {
  const auth = request.headers.get("authorization") || "";
  const supplied = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  return constantTimeEqual(supplied, env.ADMIN_PASSWORD || "");
}

export async function onRequestGet({ request, env }) {
  if (!env.ADMIN_PASSWORD) return json({ error: "管理者パスワードが未設定です。" }, 503);
  if (!authorized(request, env)) return json({ error: "パスワードが違います。" }, 401);
  if (!env.SIGNATURES) return json({ error: "データベースが設定されていません。" }, 503);
  try {
    const result = await env.SIGNATURES.prepare(
      "SELECT id, stance, display_name, prefecture, areas, opinion, created_at, is_public FROM submissions ORDER BY id DESC LIMIT 500"
    ).all();
    return json({ submissions: result.results || [] });
  } catch {
    return json({ error: "回答を読み込めませんでした。必要なデータベース更新が未実施の可能性があります。" }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_PASSWORD) return json({ error: "管理者パスワードが未設定です。" }, 503);
  if (!authorized(request, env)) return json({ error: "パスワードが違います。" }, 401);
  if (!env.SIGNATURES) return json({ error: "データベースが設定されていません。" }, 503);
  let data;
  try { data = await request.json(); } catch { return json({ error: "入力内容を確認してください。" }, 400); }
  const id = Number(data.id);
  if (!Number.isSafeInteger(id) || id < 1 || typeof data.is_public !== "boolean") {
    return json({ error: "公開設定を確認してください。" }, 400);
  }
  try {
    const result = await env.SIGNATURES.prepare(
      "UPDATE submissions SET is_public = ? WHERE id = ?"
    ).bind(data.is_public ? 1 : 0, id).run();
    if (!result.meta?.changes) return json({ error: "対象の回答が見つかりません。" }, 404);
    return json({ ok: true, id, is_public: data.is_public });
  } catch {
    return json({ error: "公開設定を保存できませんでした。" }, 500);
  }
}

function constantTimeEqual(a, b) {
  if (typeof a !== "string" || !a || typeof b !== "string" || !b) return false;
  let diff = a.length ^ b.length;
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}
