/**
 * Lightweight, safe sanitizer for rich-text product descriptions.
 * Strips executable elements, inline event handlers, and unsafe URL schemes.
 */
export function sanitizeHtml(input: string | null | undefined): string {
  if (!input) return "";

  let cleaned = input
    // Remove script, style, iframe, object, embed, form, svg blocks
    .replace(/<(script|style|iframe|object|embed|form|svg|math)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|style|iframe|object|embed|form|input|button|link|meta)[^>]*\/?>/gi, "")
    // Strip inline event handlers like onclick="..."
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    // Strip javascript: / vbscript: / data: URIs in href/src
    .replace(/(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript|data):[^"']*\2/gi, '$1="#"');

  // If input looks like plain text without HTML tags, convert newlines to paragraphs
  if (!/<[a-z][\s\S]*>/i.test(cleaned)) {
    cleaned = cleaned
      .split(/\n{2,}/)
      .map((para) => {
        const escaped = para
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/\n/g, "<br />");
        return `<p>${escaped}</p>`;
      })
      .join("");
  }

  return cleaned;
}
