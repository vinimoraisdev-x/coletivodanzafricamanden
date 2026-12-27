import { marked } from "marked";

marked.setOptions({ breaks: true });

export function renderMarkdown(source: string) {
  const html = marked.parse(source ?? "", { async: false }) as string;
  return (
    <div
      className="prose-manden"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
