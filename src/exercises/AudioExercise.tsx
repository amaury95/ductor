import type { Audio } from "@amauryuh/data";
import type { ExerciseProps } from "@/content/types";
import type { Audio as AudioContent } from "@/gen/exercises/study/v1/audio_pb";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowDownToLine,
  ArrowRotateLeftNumber5,
  ArrowRotateRightNumber5,
  CircleCheckFill,
  Headphones,
  PauseFill,
  PlayFill,
  TrashBin,
} from "@gravity-ui/icons";
import { AlertDialog, Button, ProgressBar, Slider } from "@heroui/react";
import { timestampDate, timestampNow } from "@bufbuild/protobuf/wkt";
import { useDownload } from "@amauryuh/data";
import { Layout } from "@amauryuh/ui";
import { useParams } from "react-router-dom";

import { appendLog, logEntry } from "./log";
import { useProgress } from "./useProgress";

import { AudioProgressSchema } from "@/gen/exercises/study/v1/audio_progress_pb";
import { LogOutcome } from "@/gen/exercises/progress/v1/progress_pb";
import LoadingBody from "@/components/LoadingBody";
import CopyLog from "@/components/practice/CopyLog";
import NextButton from "@/components/practice/NextButton";
import { practiceCard } from "@/components/practice/practiceCard";
import { mediaUrl } from "@/content/storage";
import { findExercise } from "@/data/course";

const skipSeconds = 5;

/** How often the place is saved during playback. */
const saveEveryMs = 5000;

const finishedDate = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
});

/** A time as m:ss, or h:mm:ss for long recordings. */
export function formatClock(seconds: number) {
  const total = Number.isFinite(seconds) ? Math.max(Math.floor(seconds), 0) : 0;
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  const rest = String(total % 60).padStart(2, "0");

  return hours
    ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}`
    : `${minutes}:${rest}`;
}

/** Where to continue: the saved position, or the start if it's invalid or at the very end. */
export function resumeAt(position: unknown, duration: number) {
  return typeof position === "number" &&
    position > 0 &&
    position < duration - skipSeconds
    ? position
    : 0;
}

/** Before the file is on the device: downloading it unlocks the player. */
function DownloadCard({
  file,
  onDownload,
}: {
  file: ReturnType<typeof useDownload<Audio>>;
  onDownload: () => void;
}) {
  return (
    <section className={practiceCard({ class: "flex flex-col gap-5" })}>
      <div className="flex items-start gap-3">
        <Headphones aria-hidden className="mt-0.5 size-5 shrink-0 text-muted" />
        <div>
          <h2 className="font-semibold">Download the recording</h2>
          <p className="text-sm text-muted">
            It stays on this device, so you can listen offline.
          </p>
        </div>
      </div>
      {file.downloading ? (
        <ProgressBar
          aria-label="Downloading the recording"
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
          The recording couldn’t be downloaded. Check your connection.
        </p>
      )}
    </section>
  );
}

/** A hidden <audio> element driven by the app's own controls. */
function Player({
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
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  // The position while the thumb is dragged, so playback doesn't move it meanwhile
  const [dragged, setDragged] = useState<number>();
  const [failed, setFailed] = useState(false);
  const ready = duration > 0 && !failed;

  const toggle = () => {
    const audio = audioRef.current;

    if (!audio) return;
    if (audio.paused) void audio.play().catch(() => setFailed(true));
    else audio.pause();
  };

  const seek = (to: number) => {
    const audio = audioRef.current;

    if (!audio) return;
    audio.currentTime = Math.min(Math.max(to, 0), duration);
    setTime(audio.currentTime);
    // While playing, the next save picks it up
    if (audio.paused) onPosition(audio.currentTime, false);
  };

  const skip = (by: number) => seek((audioRef.current?.currentTime ?? 0) + by);

  const savePosition = useRef(onPosition);
  const removing = useRef(false);

  savePosition.current = onPosition;

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      if (audioRef.current)
        savePosition.current(audioRef.current.currentTime, true);
    }, saveEveryMs);

    return () => clearInterval(timer);
  }, [playing]);

  // Leaving the exercise stops the audio, without a pause event to save from.
  // A layout effect: it runs before the element is removed, while it still reports playing.
  useLayoutEffect(() => {
    const audio = audioRef.current;

    return () => {
      if (audio?.currentTime && !audio.ended)
        savePosition.current(
          audio.currentTime,
          !audio.paused && !removing.current,
        );
    };
  }, []);

  // Keys work unless a control has focus, which handles them itself
  useEffect(() => {
    if (!ready) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.target !== document.body) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const action = {
        " ": toggle,
        ArrowLeft: () => skip(-skipSeconds),
        ArrowRight: () => skip(skipSeconds),
      }[event.key];

      if (action) {
        event.preventDefault();
        action();
      }
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <section className={practiceCard({ class: "flex flex-col gap-6" })}>
      {/* eslint-disable-next-line jsx-a11y/media-has-caption -- Listening practice, so no text version */}
      <audio
        ref={audioRef}
        preload="metadata"
        src={media.url}
        onDurationChange={(event) =>
          setDuration(
            Number.isFinite(event.currentTarget.duration)
              ? event.currentTarget.duration
              : 0,
          )
        }
        onEnded={onFinish}
        onError={() => setFailed(true)}
        onLoadedMetadata={(event) => {
          const audio = event.currentTarget;

          audio.currentTime = resumeAt(savedPosition, audio.duration);
          setTime(audio.currentTime);
          // The browser may refuse without a press; then the player just waits at this place
          if (wasPlaying === true && audio.currentTime > 0)
            void audio.play().catch(() => undefined);
        }}
        onPause={(event) => {
          setPlaying(false);
          if (!event.currentTarget.ended)
            onPosition(event.currentTarget.currentTime, false);
        }}
        onPlay={() => setPlaying(true)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
      />

      <div className="flex items-center justify-between gap-3">
        <h2 className="min-w-0 truncate text-lg font-semibold">{title}</h2>
        <AlertDialog>
          <Button
            isIconOnly
            aria-label="Delete recording"
            className="-mr-2 shrink-0 text-muted"
            size="sm"
            variant="ghost"
          >
            <TrashBin />
          </Button>
          <AlertDialog.Backdrop>
            <AlertDialog.Container>
              <AlertDialog.Dialog className="sm:max-w-100">
                <AlertDialog.Header>
                  <AlertDialog.Heading>
                    Delete this recording?
                  </AlertDialog.Heading>
                </AlertDialog.Header>
                <AlertDialog.Body>
                  <p>
                    It will be removed from this device, and you’ll need to
                    download it again to listen. Your place is kept.
                  </p>
                </AlertDialog.Body>
                <AlertDialog.Footer>
                  <Button slot="close" variant="tertiary">
                    Cancel
                  </Button>
                  <Button
                    slot="close"
                    variant="danger"
                    onPress={() => {
                      removing.current = true;
                      onRemove();
                    }}
                  >
                    Delete
                  </Button>
                </AlertDialog.Footer>
              </AlertDialog.Dialog>
            </AlertDialog.Container>
          </AlertDialog.Backdrop>
        </AlertDialog>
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

/** Download a recording, then listen with the app's own controls, as often as needed. */
export default function AudioExercise({
  content,
}: ExerciseProps<AudioContent>) {
  const { audio, intro } = content;
  const progress = useProgress(AudioProgressSchema);
  const file = useDownload<Audio>(mediaUrl(audio));
  const title = findExercise(useParams()["*"] ?? "")?.exercise.title;
  const finishedAt = progress.value.finishedAt;
  // The store keeps a removed file in memory, so its data doesn't go away by itself
  const [removed, setRemoved] = useState(false);
  const media = removed ? undefined : file.data;

  const finish = () =>
    progress.update((current) => {
      current.position = undefined;
      current.playing = false;
      current.finishedAt = timestampNow();
      current.log = appendLog(current.log, logEntry(LogOutcome.LISTENED));
    });

  if (progress.status === "loading" || !file.checked) return <LoadingBody />;

  return (
    <Layout.Body className="flex-col">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pt-2 pb-10 sm:px-8 md:pt-6">
        {progress.status === "error" && (
          <p className="rounded-xl bg-default px-4 py-3 text-sm" role="alert">
            Progress could not be loaded, so your place may not be saved.
          </p>
        )}
        {intro && <p className="px-1 text-sm text-muted">{intro}</p>}

        {media ? (
          <Player
            media={media}
            savedPosition={progress.value.position}
            title={title ?? progress.storeKey}
            wasPlaying={progress.value.playing}
            onFinish={finish}
            onPosition={(position, playing) =>
              progress.update((current) => {
                current.position = position;
                current.playing = playing;
              })
            }
            onRemove={() => {
              setRemoved(true);
              file.remove();
            }}
          />
        ) : (
          <DownloadCard
            file={file}
            onDownload={() => {
              setRemoved(false);
              file.download();
            }}
          />
        )}

        {finishedAt && (
          <section
            aria-live="polite"
            className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-surface-secondary px-6 py-5 sm:flex-row sm:items-center"
          >
            <p className="flex items-center gap-2 font-semibold">
              <CircleCheckFill aria-hidden className="size-5 text-success" />
              Listened on {finishedDate.format(timestampDate(finishedAt))}
            </p>
            <div className="flex flex-wrap gap-2 sm:justify-end">
              <CopyLog entries={progress.value.log} variant="ghost" />
              <NextButton />
            </div>
          </section>
        )}
      </div>
    </Layout.Body>
  );
}
