import type { Components } from "react-markdown";

import { lazy, Suspense } from "react";

// Loaded only for texts with Python: the code editor is large
const PythonBlock = lazy(() => import("@/components/coding/PythonBlock"));

/**
 * Markdown elements in the app's type styles. Inline `code` is a word in the language being learned,
 * except in English, the language of the explanations: there it is code.
 */
export function markdownComponents(language: string): Components {
  return {
    h1: ({ children }) => (
      <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="mt-6 text-xl font-semibold tracking-tight">{children}</h2>
    ),
    h3: ({ children }) => <h3 className="mt-3 font-semibold">{children}</h3>,
    p: ({ children }) => <p className="leading-relaxed">{children}</p>,
    ul: ({ children }) => (
      <ul className="flex list-disc flex-col gap-1.5 pl-5 leading-relaxed marker:text-muted">
        {children}
      </ul>
    ),
    ol: ({ children, start }) => (
      <ol
        className="flex list-decimal flex-col gap-1.5 pl-5 leading-relaxed marker:text-muted"
        start={start}
      >
        {children}
      </ol>
    ),
    a: ({ children, href }) => (
      <a
        className="text-link underline underline-offset-2"
        href={href}
        rel="noreferrer"
        target="_blank"
      >
        {children}
      </a>
    ),
    blockquote: ({ children }) => (
      <blockquote className="flex flex-col gap-2 rounded-r-2xl border-l-3 border-accent bg-surface-secondary py-3 pr-4 pl-4">
        {children}
      </blockquote>
    ),
    pre: ({ node }) => {
      const block = node?.children[0];

      if (block?.type !== "element") return null;
      const text = block.children[0];
      const code = text?.type === "text" ? text.value.trimEnd() : "";
      const plain = (
        <pre className="overflow-x-auto rounded-xl bg-surface-secondary px-4 py-3 font-mono text-sm">
          {code}
        </pre>
      );

      if (!String(block.properties.className).includes("language-python"))
        return plain;

      return (
        <Suspense fallback={plain}>
          <PythonBlock code={code} />
        </Suspense>
      );
    },
    code: ({ children }) =>
      language === "en" ? (
        <code className="rounded bg-surface-secondary px-1 py-0.5 font-mono text-[0.9em]">
          {children}
        </code>
      ) : (
        <span className="font-word text-[1.05em] font-medium" lang={language}>
          {children}
        </span>
      ),
    hr: () => <hr className="my-2 border-separator" />,
    table: ({ children }) => (
      <div className="overflow-x-auto rounded-2xl border border-separator">
        <table className="w-full text-left text-sm">{children}</table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="bg-surface-secondary text-xs font-semibold tracking-wide text-muted uppercase">
        {children}
      </thead>
    ),
    th: ({ children }) => <th className="px-4 py-2.5">{children}</th>,
    td: ({ children }) => (
      <td className="border-t border-separator px-4 py-2.5">{children}</td>
    ),
  };
}
