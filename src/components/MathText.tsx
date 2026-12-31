import "katex/dist/katex.min.css";

import Markdown, { type Components } from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

/** Markdown with formulas. Use MarkdownText, which loads this when a text has any. */
export default function MathText({
  children,
  components,
}: {
  children: string;
  components: Components;
}) {
  return (
    <Markdown
      components={components}
      rehypePlugins={[rehypeKatex]}
      remarkPlugins={[remarkGfm, remarkMath]}
    >
      {children}
    </Markdown>
  );
}
