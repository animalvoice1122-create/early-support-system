const json = (data, status=200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

export async function onRequestGet({ env }) {
  if (!env.SIGNATURES) return json({ error: "Database is not configured." }, 503);
  try {
    const row = await env.SIGNATURES.prepare("SELECT COUNT(*) AS count FROM submissions").first();
    return json({ count: row?.count ?? 0 });
  } catch {
    return json({ error: "Could not read submissions." }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.SIGNATURES) return json({ error: "Database is not configured." }, 503);
  const contentType = request.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) return json({ error: "Invalid request." }, 415);

  let data;
  try { data = await request.json(); } catch { return json({ error: "入力内容を確認してください。" }, 400); }

  // Honeypot: bots that fill this hidden field receive a fake success response.
  if (typeof data.website === "string" && data.website.trim()) return json({ ok: true });

  const stance = clean(data.stance, 80);
  const displayName = clean(data.display_name, 80);
  const email = clean(data.email, 254);
  const prefecture = clean(data.prefecture, 30);
  const opinion = clean(data.opinion, 3000);
  const areas = Array.isArray(data.areas) ? data.areas.map(x => clean(x, 100)).filter(Boolean).slice(0, 8) : [];

  if (!["賛同する", "趣旨に賛同し、意見も伝えたい", "まずは内容を確認したい"].includes(stance)) {
    return json({ error: "賛同について選択してください。" }, 400);
  }
  if (email && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) return json({ error: "メールアドレスの形式を確認してください。" }, 400);
  if (data.consent !== true) return json({ error: "同意欄をご確認ください。" }, 400);

  try {
    await env.SIGNATURES.prepare(
      `INSERT INTO submissions (stance, display_name, email, prefecture, areas, opinion, created_at)
       VALUES (?, ?, ?, ?, ?, ?, datetime('now'))`
    ).bind(stance, displayName, email, prefecture, JSON.stringify(areas), opinion).run();
    return json({ ok: true });
  } catch {
    return json({ error: "保存できませんでした。時間をおいて再度お試しください。" }, 500);
  }
}

function clean(value, max) {
  if (typeof value !== "string") return "";
    return value.trim().slice(0, max);
}
