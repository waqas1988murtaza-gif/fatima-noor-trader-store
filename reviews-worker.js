const ALLOWED_ORIGINS = new Set([
  "https://fatima-noor-traders.pages.dev",
  "http://localhost:8000",
  "http://127.0.0.1:8000"
]);

function corsHeaders(request) {
  const origin = request.headers.get("Origin") || "";
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.has(origin) ? origin : "https://fatima-noor-traders.pages.dev",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

function json(request, data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders(request) }
  });
}

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(request) });

    if (request.method === "GET" && url.pathname === "/summary") {
      const { results } = await env.DB.prepare(
        "SELECT product_id, COUNT(*) AS count, AVG(rating) AS average FROM reviews GROUP BY product_id"
      ).all();
      return json(request, { summary: results || [] });
    }

    if (request.method === "GET" && url.pathname === "/reviews") {
      const productId = url.searchParams.get("product") || "";
      if (!/^\d{5,15}$/.test(productId)) return json(request, { error: "Invalid product" }, 400);
      const { results } = await env.DB.prepare(
        "SELECT name, rating, comment, created_at FROM reviews WHERE product_id = ? ORDER BY id DESC LIMIT 50"
      ).bind(productId).all();
      const reviews = results || [];
      const average = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
      return json(request, { reviews, count: reviews.length, average });
    }

    if (request.method === "POST" && url.pathname === "/reviews") {
      let body;
      try { body = await request.json(); } catch { return json(request, { error: "Invalid request" }, 400); }
      const productId = String(body.product_id || "");
      const name = String(body.name || "").trim().slice(0, 50);
      const comment = String(body.comment || "").trim().slice(0, 500);
      const rating = Number(body.rating);
      if (!/^\d{5,15}$/.test(productId)) return json(request, { error: "Invalid product" }, 400);
      if (!name || !comment) return json(request, { error: "Name and review are required" }, 400);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) return json(request, { error: "Rating must be 1 to 5 stars" }, 400);
      if (/https?:\/\/|www\./i.test(comment)) return json(request, { error: "Links are not allowed in reviews" }, 400);
      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      const ipHash = await sha256(ip + "|" + productId);
      const day = new Date().toISOString().slice(0, 10);
      try {
        await env.DB.prepare(
          "INSERT INTO reviews (product_id, name, rating, comment, ip_hash, day) VALUES (?, ?, ?, ?, ?, ?)"
        ).bind(productId, name, rating, comment, ipHash, day).run();
      } catch (e) {
        return json(request, { error: "You have already reviewed this product today" }, 409);
      }
      return json(request, { ok: true }, 201);
    }

    return json(request, { error: "Not found" }, 404);
  }
};
