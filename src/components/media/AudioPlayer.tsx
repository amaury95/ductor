import type { Audio } from "@amauryuh/data";

import { useState } from "react";
import {
  ArrowRotateLeftNumber5,
  ArrowRotateRightNumber5,
  PauseFill,
  PlayFill,
} from "@gravity-ui/icons";
import { Button, Slider } from "@heroui/react";

import DeleteButton from "@/components/media/DeleteButton";
import { practiceCard } from "@/components/practice/practiceCard";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { formatClock, skipSeconds } from "@/utils/audio";

/** A hidden <audio> element driven by the app's own controls. */
export default function AudioPlayer({
  title,
  media,
  savedPosition,
  wasPlaying,
  onPosition,
  onFinish,
  onRemove,
}: {
  title: string;
  media: Audio;
  savedPosition: unknown;
  wasPlaying: unknown;
  onPosition: (position: number, playing: boolean) => void;
  onFinish: () => void;
  onRemove: () => void;
}) {
  const {
    audioProps,
    playing,
    time,
    duration,
    failed,
    ready,
    toggle,
    seek,
    skip,
    remove,
  } = useAudioPlayer({ savedPosition, wasPlaying, onPosition, onRemove });
  // The position while the thumb is dragged, so playback doesn't move it meanwhile
  const [dragged, setDragged] = useState<number>();

  return (
    <section className={practiceCard({ class: "flex flex-col gap-6" })}>
      {/* eslint-disable-next-line jsx-a11y/media-has-caption -- Listening practice, so no text version */}
      <audio
        {...audioProps}
        preload="metadata"
        src={media.url}
        onEnded={onFinish}
      />

      <div className="flex items-center justify-between gap-3">
        <h2 className="min-w-0 truncate text-lg font-semibold">{title}</h2>
        <DeleteButton action="listen" name="recording" onDelete={remove} />
      </div>

      {failed && (
        <p className="text-sm text-danger" role="alert">
          This recording can’t be played. Delete it and download it again.
        </p>
      )}

      <Slider
        aria-label="Position in the recording"
        className="w-full gap-1"
        isDisabled={!ready}
        maxValue={duration || 1}
        minValue={0}
        step={0.1}
        value={dragged ?? time}
        onChange={(value) => setDragged(value as number)}
        onChangeEnd={(value) => {
          seek(value as number);
          setDragged(undefined);
        }}
      >
        <Slider.Track>
          <Slider.Fill />
          <Slider.Thumb />
        </Slider.Track>
      </Slider>
      <div className="-mt-5 flex justify-between text-xs text-muted tabular-nums">
        <span>{formatClock(dragged ?? time)}</span>
        <span>{formatClock(duration)}</span>
      </div>

      <div className="flex items-center justify-center gap-3">
        <Button
          isIconOnly
          aria-label={`Back ${skipSeconds} seconds`}
          isDisabled={!ready}
          size="lg"
          variant="ghost"
          onPress={() => skip(-skipSeconds)}
        >
          <ArrowRotateLeftNumber5 className="size-6" />
        </Button>
        <Button
          isIconOnly
          aria-label={playing ? "Pause" : "Play"}
          className="size-16 rounded-full"
          isDisabled={!ready}
          onPress={toggle}
        >
          {playing ? (
            <PauseFill className="size-7" />
          ) : (
            <PlayFill className="size-7" />
          )}
        </Button>
        <Button
          isIconOnly
          aria-label={`Forward ${skipSeconds} seconds`}
          isDisabled={!ready}
          size="lg"
          variant="ghost"
          onPress={() => skip(skipSeconds)}
        >
          <ArrowRotateRightNumber5 className="size-6" />
        </Button>
      </div>
    </section>
  );
}
