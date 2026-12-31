import type { useDownload } from "@amauryuh/data";
import type { ComponentType, SVGProps } from "react";

import { ArrowDownToLine } from "@gravity-ui/icons";
import { Button, ProgressBar } from "@heroui/react";

import { practiceCard } from "@/components/practice/practiceCard";

/** Before the file of an exercise is on the device: downloading it opens the exercise. */
export default function DownloadCard({
  file,
  icon: Icon,
  name,
  action,
  onDownload,
}: {
  file: Pick<
    ReturnType<typeof useDownload>,
    "downloading" | "progress" | "error"
  >;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** What the file is, such as "book". */
  name: string;
  /** What it's for, such as "read". */
  action: string;
  onDownload: () => void;
}) {
  return (
    <section className={practiceCard({ class: "flex flex-col gap-5" })}>
      <div className="flex items-start gap-3">
        <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-muted" />
        <div>
          <h2 className="font-semibold">Download the {name}</h2>
          <p className="text-sm text-muted">
            It stays on this device, so you can {action} offline.
          </p>
        </div>
      </div>
      {file.downloading ? (
        <ProgressBar
          aria-label={`Downloading the ${name}`}
          isIndeterminate={file.progress === undefined}
          maxValue={1}
          size="sm"
          value={file.progress ?? 0}
        >
          <ProgressBar.Track>
            <ProgressBar.Fill />
          </ProgressBar.Track>
        </ProgressBar>
      ) : (
        <Button className="self-start" onPress={onDownload}>
          <ArrowDownToLine />
          {file.error ? "Try again" : "Download"}
        </Button>
      )}
      {Boolean(file.error) && (
        <p className="text-sm text-danger" role="alert">
          The {name} couldn’t be downloaded. Check your connection.
        </p>
      )}
    </section>
  );
}
