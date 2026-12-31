/** How far the skip buttons jump. */
export const skipSeconds = 5;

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
