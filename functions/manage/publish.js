const fileUrl = "https://api.github.com/repos/infotathangla/tekbirmagar/contents/travel-data.js";
const reply = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const decode = (value) => Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));

async function authorized(request, env) {
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token) return false;
  try {
    const [header, payload, signature] = token.split(".");
    const metadata = JSON.parse(new TextDecoder().decode(decode(header)));
    const claims = JSON.parse(new TextDecoder().decode(decode(payload)));
    const issuer = "https://" + env.ACCESS_TEAM_DOMAIN;
    if (metadata.alg !== "RS256" || claims.iss !== issuer || claims.exp <= Date.now() / 1000 ||
        (claims.nbf && claims.nbf > Date.now() / 1000) ||
        ![].concat(claims.aud).includes(env.ACCESS_AUD)) return false;
    const response = await fetch(issuer + "/cdn-cgi/access/certs");
    const { keys } = await response.json();
    const jwk = keys.find(key => key.kid === metadata.kid);
    if (!jwk) return false;
    const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    return crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, decode(signature), new TextEncoder().encode(header + "." + payload));
  } catch { return false; }
}

export async function onRequest({ request, env }) {
  if (!env.GITHUB_TOKEN || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) {
    return reply({ error: "Publishing needs configuration in Cloudflare. Contact the site owner." }, 503);
  }
  if (!await authorized(request, env)) return reply({ error: "Sign in with your authorized owner email to publish." }, 401);
  if (!["GET", "POST"].includes(request.method)) return reply({ error: "Method not allowed." }, 405);
  const headers = { Authorization: "Bearer " + env.GITHUB_TOKEN, "User-Agent": "Tathangla-editor", Accept: "application/vnd.github+json" };
  try {
    if (request.method === "POST" && request.headers.get("Origin") !== new URL(request.url).origin) {
      return reply({ error: "Invalid request origin." }, 403);
    }
    const current = await fetch(fileUrl + "?ref=main", { headers });
    if (!current.ok) return reply({ error: "Unable to read the stories from GitHub." }, 502);
    const file = await current.json();
    const source = new TextDecoder().decode(decode(file.content.replace(/\s/g, "")));
    const data = JSON.parse(source.replace(/^\s*window\.TRAVEL_DATA\s*=\s*/, "").replace(/;\s*$/, ""));
    if (request.method === "GET") return reply({ sha: file.sha, data });
    const input = await request.json();
    if (input.sha !== file.sha) return reply({ error: "Stories changed since you opened this editor. Reload before publishing to avoid overwriting them." }, 409);
    if (!Array.isArray(input.data?.trips) || typeof input.data.featuredTripId !== "string") return reply({ error: "Invalid story data." }, 400);
    const ids = new Set();
    for (const trip of input.data.trips) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(trip.id) || ids.has(trip.id) ||
          !["title", "place", "date", "description", "image", "imageAlt", "category"].every(key => typeof trip[key] === "string") ||
          !Array.isArray(trip.stops) || !trip.stops.every(stop => typeof stop.place === "string" && typeof stop.note === "string") ||
          !Array.isArray(trip.photos || []) || !(trip.photos || []).every(photo => ["src", "alt", "caption"].every(key => typeof photo[key] === "string"))) {
        return reply({ error: "Invalid story fields." }, 400);
      }
      ids.add(trip.id);
    }
    const output = "window.TRAVEL_DATA = " + JSON.stringify(input.data, null, 2) + ";\n";
    const bytes = new TextEncoder().encode(output);
    if (bytes.length > 20000000) return reply({ error: "Stories are too large. Use smaller images or image URLs." }, 413);
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    const saved = await fetch(fileUrl, { method: "PUT", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify({
      message: "Publish travel stories", branch: "main", sha: file.sha, content: btoa(binary)
    }) });
    if (!saved.ok) return reply({ error: saved.status === 409 ? "Another update was published. Reload and try again." : "GitHub could not save the story. Check publishing permissions." }, saved.status === 409 ? 409 : 502);
    const result = await saved.json();
    return reply({ sha: result.content.sha });
  } catch { return reply({ error: "Publishing failed. Your draft is still available. Try again." }, 502); }
}
