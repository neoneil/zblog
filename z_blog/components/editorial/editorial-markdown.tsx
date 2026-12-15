import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { editorialStyle, textRuns, type TextRange } from "@/lib/editorial-format";

type MarkdownNode = {
  type: string;
  value?: string;
  children?: MarkdownNode[];
  position?: { start: { offset?: number }; end: { offset?: number } };
  data?: { hName: string; hProperties: Record<string, unknown> };
};

function applyEditorialFormats(source: string, ranges: TextRange[]) {
  return () => (root: MarkdownNode) => {
    function visit(node: MarkdownNode) {
      if (!node.children) return;
      node.children = node.children.flatMap((child) => {
        const start = child.position?.start.offset;
        const end = child.position?.end.offset;
        if (child.type !== "text" || !child.value || start === undefined || end === undefined) {
          visit(child);
          return [child];
        }
        const relative = source.slice(start, end).indexOf(child.value);
        if (relative < 0) return [child];
        const offset = start + relative;
        const local: TextRange[] = ranges
          .filter(([from, to]) => from < offset + child.value!.length && to > offset)
          .map(([from, to, style]) => [Math.max(0, from - offset), Math.min(child.value!.length, to - offset), style]);
        if (!local.length) return [child];
        return textRuns(child.value, local).map(({ text, style }) => style
          ? { type: "editorialSpan", children: [{ type: "text", value: text }], data: { hName: "span", hProperties: { "data-element": "editorial", "data-editorial-style": String(style) } } }
          : { type: "text", value: text });
      });
    }
    visit(root);
  };
}

export function EditorialMarkdown({ content, ranges = [], allowLegacyHtml = false }: {
  content: string; ranges?: TextRange[]; allowLegacyHtml?: boolean;
}) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, applyEditorialFormats(content, ranges)]}
      rehypePlugins={allowLegacyHtml ? [rehypeRaw] : []}
      components={{
        span: ({ node, ...props }) => {
          const mask = Number(node?.properties?.["data-editorial-style"] ?? node?.properties?.dataEditorialStyle);
          if (!Number.isInteger(mask) || mask < 1 || mask > 159) return <span {...props} />;
          return <span {...props} data-element="editorial" style={editorialStyle(mask)} />;
        },
      }}
    >
      {content}
    </ReactMarkdown>
  );
}
