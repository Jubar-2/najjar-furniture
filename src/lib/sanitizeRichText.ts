const ALLOWED_TAGS = new Set([
  "p", "br", "h1", "h2", "h3", "h4", "strong", "b", "em", "i", "u", "s",
  "ul", "ol", "li", "blockquote", "a", "img", "hr", "code", "pre", "mark", "sub", "sup",
]);
const VOID_TAGS = new Set(["br", "hr", "img"]);

function escapeAttribute(value: string) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function safeUrl(value: string, isLink: boolean) {
  const url = value.trim();
  if (!url || url.startsWith("//") || /[\u0000-\u0020]/.test(url)) return false;
  if (url.startsWith("/") || url.startsWith("#")) return true;
  try {
    const parsed = new URL(url);
    return isLink
      ? parsed.protocol === "https:" || parsed.protocol === "http:" || parsed.protocol === "mailto:" || parsed.protocol === "tel:"
      : parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function sanitizeTag(token: string) {
  const match = token.match(/^<\s*(\/?)\s*([a-z0-9]+)([\s\S]*?)>$/i);
  if (!match) return "";
  const [, closing, rawName, rawAttributes] = match;
  const name = rawName.toLowerCase();
  if (!ALLOWED_TAGS.has(name)) return "";
  if (closing) return VOID_TAGS.has(name) ? "" : `</${name}>`;

  const attributes: string[] = [];
  const attrPattern = /([a-zA-Z][\w:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  for (const attribute of rawAttributes.matchAll(attrPattern)) {
    const key = attribute[1].toLowerCase();
    const value = attribute[2] ?? attribute[3] ?? attribute[4] ?? "";
    if (key === "href" && name === "a" && safeUrl(value, true)) attributes.push(`href="${escapeAttribute(value)}"`);
    if (key === "src" && name === "img" && safeUrl(value, false)) attributes.push(`src="${escapeAttribute(value)}"`);
    if (key === "alt" && name === "img") attributes.push(`alt="${escapeAttribute(value)}"`);
    if (key === "title" && (name === "a" || name === "img")) attributes.push(`title="${escapeAttribute(value)}"`);
    if (key === "target" && name === "a" && value === "_blank") attributes.push('target="_blank"');
  }
  if (name === "a" && attributes.includes('target="_blank"')) attributes.push('rel="noopener noreferrer"');
  return `<${name}${attributes.length ? ` ${attributes.join(" ")}` : ""}${VOID_TAGS.has(name) ? " /" : ""}>`;
}

export function sanitizeRichText(html: string) {
  return html.replace(/<!--[\s\S]*?-->|<\/?[a-z][^>]*>/gi, sanitizeTag);
}
