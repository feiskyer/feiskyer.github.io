/* Agent-readiness edge layer for feisky.xyz (origin: GitHub Pages).
 *
 * 1. Markdown negotiation: GET/HEAD with "Accept: text/markdown" on a page URL
 *    is answered with the Markdown twin Hugo already builds at <page>/index.md.
 *    The home page has no twin, so it gets /llms.txt (also Markdown).
 *    Pages without a twin (tag lists, archive) fall back to HTML.
 * 2. Every HTML/Markdown response carries "Vary: Accept".
 * 3. The home page advertises machine-readable resources in a Link header (RFC 8288).
 * Everything else passes through untouched. */

const CONTENT_SIGNAL = "search=yes, ai-input=yes, ai-train=yes";

const HOME_LINKS = [
  '</llms.txt>; rel="describedby"; type="text/markdown"',
  '</.well-known/agent-skills/index.json>; rel="describedby"; type="application/json"',
  '</index.json>; rel="alternate"; type="application/json"',
  '</index.xml>; rel="alternate"; type="application/rss+xml"',
  '</sitemap.xml>; rel="sitemap"; type="application/xml"',
].join(", ");

function wantsMarkdown(request) {
  return /(^|[\s,])text\/markdown\b/i.test(request.headers.get("Accept") || "");
}

function addVary(headers) {
  const vary = headers.get("Vary");
  if (!vary || !/\baccept\b/i.test(vary)) {
    headers.set("Vary", vary ? vary + ", Accept" : "Accept");
  }
}

async function markdownTwin(request, url) {
  const twin = new URL(url);
  twin.pathname = url.pathname === "/" ? "/llms.txt" : url.pathname + "index.md";
  twin.search = "";
  const origin = await fetch(twin, { method: request.method, headers: { "Accept": "*/*" } });
  if (!origin.ok) return null;
  const res = new Response(origin.body, origin);
  res.headers.set("Content-Type", "text/markdown; charset=utf-8");
  res.headers.set("Content-Signal", CONTENT_SIGNAL);
  res.headers.set("Content-Location", twin.pathname);
  addVary(res.headers);
  return res;
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const isRead = request.method === "GET" || request.method === "HEAD";
    const isPage = isRead && url.pathname.endsWith("/");

    if (isPage && wantsMarkdown(request)) {
      const md = await markdownTwin(request, url);
      if (md) return md;
    }

    const origin = await fetch(request);
    if (!isPage || !origin.ok || !(origin.headers.get("Content-Type") || "").startsWith("text/html")) {
      return origin;
    }
    const res = new Response(origin.body, origin);
    addVary(res.headers);
    if (url.pathname === "/") res.headers.append("Link", HOME_LINKS);
    return res;
  },
};
