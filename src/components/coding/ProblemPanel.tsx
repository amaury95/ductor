import type { Components } from "react-markdown";

import { FileText } from "@gravity-ui/icons";
import { Button, Drawer } from "@heroui/react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { markdownComponents } from "@/components/markdownComponents";

const components: Components = {
  ...markdownComponents("en"),
  pre: ({ children }) => (
    <pre className="overflow-x-auto rounded-xl bg-surface-secondary px-4 py-3 font-mono text-sm [&_code]:bg-transparent [&_code]:p-0">
      {children}
    </pre>
  ),
  code: ({ children }) => (
    <code className="rounded bg-surface-secondary px-1 py-0.5 font-mono text-[0.9em]">
      {children}
    </code>
  ),
};

/** The problem as text, for the panel and for phones. */
export function Problem({ children }: { children: string }) {
  return (
    <article className="flex flex-col gap-4">
      <Markdown components={components} remarkPlugins={[remarkGfm]}>
        {children}
      </Markdown>
    </article>
  );
}

/** A button that opens the problem in a panel at the side. */
export default function ProblemPanel({
  problem,
  defaultOpen,
}: {
  problem: string;
  defaultOpen: boolean;
}) {
  return (
    <Drawer defaultOpen={defaultOpen}>
      <Button size="sm" variant="secondary">
        <FileText />
        Problem
      </Button>
      <Drawer.Backdrop variant="transparent">
        <Drawer.Content placement="right">
          <Drawer.Dialog aria-label="Problem" className="w-xl max-w-[90vw]">
            <Drawer.CloseTrigger />
            <Drawer.Body className="text-foreground">
              <Problem>{problem}</Problem>
            </Drawer.Body>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}
