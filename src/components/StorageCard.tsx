import { useState } from "react";
import { HardDrive } from "@gravity-ui/icons";
import { Disclosure, Label, Meter } from "@heroui/react";
import { formatBytes, useDownloads } from "@amauryuh/data";
import { Layout } from "@amauryuh/ui";
import { Link } from "react-router-dom";

/** Space the downloaded contents take, out of what the browser allows this app. */
function StorageMeter() {
  const { usage, quota } = useDownloads();
  const free = quota === undefined ? undefined : Math.max(quota - usage, 0);
  const share = quota ? usage / quota : 0;

  return (
    <Meter
      className="gap-1.5"
      color={share > 0.95 ? "danger" : share > 0.8 ? "warning" : "accent"}
      maxValue={quota ?? 1}
      size="sm"
      value={usage}
      valueLabel={
        free === undefined
          ? `${formatBytes(usage)} used`
          : `${formatBytes(free)} free`
      }
    >
      <Label className="text-xs text-muted max-md:text-sm">
        Offline storage
      </Label>
      <Meter.Output className="text-xs text-muted max-md:text-sm" />
      <Meter.Track>
        <Meter.Fill />
      </Meter.Track>
    </Meter>
  );
}

const expandedKey = "storage-card-expanded";

/** Collapsed by default; the choice is saved per device, like the theme. */
function useExpanded() {
  const [expanded, setExpanded] = useState(() => {
    try {
      return localStorage.getItem(expandedKey) === "true";
    } catch {
      return false;
    }
  });

  const choose = (next: boolean) => {
    try {
      if (next) localStorage.setItem(expandedKey, "true");
      else localStorage.removeItem(expandedKey);
    } catch {
      // Storage blocked: the choice still applies until the page reloads
    }
    setExpanded(next);
  };

  return [expanded, choose] as const;
}

/** The sidebar footer: where progress is kept, and below it what can be collapsed. */
export default function StorageCard() {
  const [expanded, setExpanded] = useExpanded();

  return (
    <Disclosure isExpanded={expanded} onExpandedChange={setExpanded}>
      <div className="flex items-center gap-2 rounded-xl bg-surface p-3 max-md:p-2 max-md:pl-4">
        <HardDrive className="size-4 shrink-0 text-muted max-md:size-5" />
        <div className="min-w-0 flex-1 truncate text-sm font-medium max-md:text-base">
          Saved on this device
        </div>
        <Disclosure.Heading>
          <Disclosure.Trigger
            aria-label={expanded ? "Hide storage" : "Show storage"}
            className="flex size-7 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-default max-md:size-11"
          >
            <Disclosure.Indicator className="ms-0 max-md:size-5" />
          </Disclosure.Trigger>
        </Disclosure.Heading>
      </div>
      <Disclosure.Content>
        <div className="flex flex-col gap-2 pt-2">
          <div className="rounded-xl bg-surface p-3 max-md:p-4">
            <StorageMeter />
          </div>
          <div className="flex justify-center gap-4 text-xs text-muted max-md:text-sm">
            {/* A link's click reaches SidebarAction, which closes the sidebar on mobile */}
            <Layout.SidebarAction>
              <Link className="hover:text-foreground max-md:py-2" to="/privacy">
                Privacy
              </Link>
            </Layout.SidebarAction>
            <Layout.SidebarAction>
              <Link className="hover:text-foreground max-md:py-2" to="/terms">
                Terms
              </Link>
            </Layout.SidebarAction>
          </div>
        </div>
      </Disclosure.Content>
    </Disclosure>
  );
}
