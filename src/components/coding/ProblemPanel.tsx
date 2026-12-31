import { FileText } from "@gravity-ui/icons";
import { Button, Drawer } from "@heroui/react";

import MarkdownText from "@/components/MarkdownText";

/** The problem as text, for the panel and for phones. */
export function Problem({ children }: { children: string }) {
  return (
    <article className="flex flex-col gap-4">
      <MarkdownText language="en">{children}</MarkdownText>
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
