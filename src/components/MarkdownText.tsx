import { lazy, Suspense } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { markdownComponents } from "@/components/markdownComponents";

// Loaded only for texts with formulas: KaTeX is large
const MathText = lazy(() => import("@/components/MathText"));

/** Markdown with code blocks, and with formulas between dollar signs. */
export default function MarkdownText({
  children,
  language,
}: {
  children: string;
  language: string;
}) {
  const components = markdownComponents(language);
  const text = (
    <Markdown components={components} remarkPlugins={[remarkGfm]}>
      {children}
    </Markdown>
  );

  if (!children.includes("$")) return text;

  return (
    <Suspense fallback={text}>
      <MathText components={components}>{children}</MathText>
    </Suspense>
  );
}
