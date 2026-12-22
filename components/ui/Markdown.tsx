import { renderMarkdown } from "@/lib/markdown";

// Server component: Markdown from content, styled by .prose-content in tokens.css.
export function Markdown({ source, className = "", lang }: { source: string; className?: string; lang?: string }) {
  return (
    <div
      data-component="Markdown"
      lang={lang}
      className={`prose-content ${className}`}
      dangerouslySetInnerHTML={{ __html: renderMarkdown(source) }}
    />
  );
}
