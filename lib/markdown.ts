// Renders the Markdown used in content (Prose, MediaText, Faq answers, bios).
// Runs on the server only, so the parser never ships to the browser.
// Raw HTML in content is escaped, never rendered.
import "server-only";
import { Marked, type Tokens } from "marked";

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const marked = new Marked({
  gfm: true,
  breaks: true, // a single new line inside a paragraph is a line break (addresses)
  renderer: {
    html(token: Tokens.HTML | Tokens.Tag) {
      return escape(token.text);
    },
    link(token: Tokens.Link) {
      const inner = this.parser.parseInline(token.tokens);
      const external = /^https?:\/\//.test(token.href) || /\.(pdf|docx?)$/i.test(token.href);
      const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : "";
      return `<a href="${escape(token.href)}"${attrs}>${inner}</a>`;
    },
  },
});

export function renderMarkdown(source: string): string {
  // Wide tables scroll sideways inside their own box on small screens.
  return marked
    .parse(source, { async: false })
    .replaceAll("<table>", '<div class="table-scroll" tabindex="0"><table>')
    .replaceAll("</table>", "</table></div>");
}
