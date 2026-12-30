import clsx from "clsx";

/** The app's icon and name, sized by the font size. */
export default function Logo({ className }: { className?: string }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-[0.4em] font-semibold tracking-tight",
        className,
      )}
    >
      <img
        alt=""
        className="size-[1.3em]"
        src={`${import.meta.env.BASE_URL}logo/icon.svg`}
      />
      Ductor
    </span>
  );
}
