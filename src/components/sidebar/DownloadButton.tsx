import type { Exercise } from "@/data/course";

import clsx from "clsx";
import { ArrowDownToLine, TrashBin } from "@gravity-ui/icons";
import { Button, Spinner } from "@heroui/react";
import { useDownload } from "@amauryuh/data";

import { contentUrl } from "@/utils/urls";

/** Downloads the exercise's content for offline use, or removes it from the device. */
export default function DownloadButton({ exercise }: { exercise: Exercise }) {
  const { checked, downloaded, downloading, error, download, remove } =
    useDownload(contentUrl(exercise.route));
  // Phones get a full-size tap target
  const className =
    "size-7 min-w-7 shrink-0 text-muted max-md:size-11 max-md:min-w-11";

  // Same size while checking the cache, so the row doesn't shift
  if (!checked)
    return <span aria-hidden className="size-7 shrink-0 max-md:size-11" />;

  if (downloading)
    return (
      <span
        aria-label={`Downloading ${exercise.title}`}
        className="flex size-7 shrink-0 items-center justify-center max-md:size-11"
        role="status"
      >
        <Spinner color="current" size="sm" />
      </span>
    );

  // Outside SidebarAction: managing downloads keeps the sidebar open
  return downloaded ? (
    <Button
      isIconOnly
      aria-label={`Remove ${exercise.title} from this device`}
      className={className}
      size="sm"
      variant="ghost"
      onPress={remove}
    >
      <TrashBin className="size-3.5 max-md:size-4.5" />
    </Button>
  ) : (
    <Button
      isIconOnly
      aria-label={
        error
          ? `Download of ${exercise.title} failed. Try again`
          : `Download ${exercise.title}`
      }
      className={clsx(className, Boolean(error) && "text-danger")}
      size="sm"
      variant="ghost"
      onPress={download}
    >
      <ArrowDownToLine className="size-3.5 max-md:size-4.5" />
    </Button>
  );
}
