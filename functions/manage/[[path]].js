export async function onRequest({ request, env, next }) {
  const requestUrl = new URL(request.url);

  if (!requestUrl.hostname.endsWith(".pages.dev")) {
    return next();
  }

  if (!env.CUSTOM_DOMAIN) {
    return new Response("Editor available only through the configured custom domain.", {
      status: 404,
      headers: { "Cache-Control": "no-store" }
    });
  }

  const customDomain = env.CUSTOM_DOMAIN.replace(/^https?:\/\//, "").replace(/\/+$/, "");
  requestUrl.protocol = "https:";
  requestUrl.hostname = customDomain;
  requestUrl.port = "";

  return Response.redirect(requestUrl.toString(), 302);
}
