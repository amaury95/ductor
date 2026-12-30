import type { ReactNode } from "react";

import { Bars } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import { Layout, useLayout } from "@amauryuh/ui";

import ThemeMenu from "@/components/ThemeMenu";

/** Top bar of a page. On mobile it starts with a button that opens the sidebar. */
export default function PageNavigation({
  title,
  leading,
  children,
}: {
  title?: ReactNode;
  /** Replaces the menu button, e.g. with a close button on the study screen. */
  leading?: ReactNode;
  /** Shown at the end of the bar. */
  children?: ReactNode;
}) {
  const { setSidebarOpen } = useLayout();

  return (
    <Layout.Navigation>
      <div className="flex h-16 w-full items-center gap-2 bg-background/80 px-3 backdrop-blur-md sm:px-6">
        {leading ?? (
          // Not Layout.SidebarAction: HeroUI buttons stop the click from bubbling to it.
          <Button
            isIconOnly
            aria-label="Open menu"
            className="md:hidden max-md:size-12"
            variant="ghost"
            onPress={() => setSidebarOpen(true)}
          >
            <Bars className="max-md:size-6" />
          </Button>
        )}
        <div className="min-w-0 flex-1 truncate text-base font-semibold max-md:text-lg">
          {title}
        </div>
        {children}
        <ThemeMenu />
      </div>
    </Layout.Navigation>
  );
}
