import type { SyntheticEvent } from "react";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { resumeAt, skipSeconds } from "@/utils/audio";

/** How often the place is saved during playback. */
const saveEveryMs = 5000;

type AudioEvent = SyntheticEvent<HTMLAudioElement>;

/**
 * Plays an <audio> element, which gets `audioProps`: starts it at the saved position, saves
 * the position as it changes, and listens to the keyboard.
 */
export function useAudioPlayer({
  savedPosition,
  wasPlaying,
  onPosition,
  onRemove,
}: {
  savedPosition: unknown;
  wasPlaying: unknown;
  onPosition: (position: number, playing: boolean) => void;
  onRemove: () => void;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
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

  const remove = () => {
    removing.current = true;
    onRemove();
  };

  const audioProps = {
    ref: audioRef,
    onDurationChange: (event: AudioEvent) =>
      setDuration(
        Number.isFinite(event.currentTarget.duration)
          ? event.currentTarget.duration
          : 0,
      ),
    onError: () => setFailed(true),
    onLoadedMetadata: (event: AudioEvent) => {
      const audio = event.currentTarget;

      audio.currentTime = resumeAt(savedPosition, audio.duration);
      setTime(audio.currentTime);
      // The browser may refuse without a press; then the player just waits at this place
      if (wasPlaying === true && audio.currentTime > 0)
        void audio.play().catch(() => undefined);
    },
    onPause: (event: AudioEvent) => {
      setPlaying(false);
      if (!event.currentTarget.ended)
        onPosition(event.currentTarget.currentTime, false);
    },
    onPlay: () => setPlaying(true),
    onTimeUpdate: (event: AudioEvent) =>
      setTime(event.currentTarget.currentTime),
  };

  return {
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
  };
}
