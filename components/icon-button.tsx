import type { LucideIcon } from "lucide-react";

type Props = {
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
  variant?: "tint" | "white";
  pressed?: boolean;
  className?: string;
  iconClassName?: string;
};

/** 40px round button used across the app (SF Symbol buttons in the Figma file). */
export function IconButton({
  icon: Icon,
  label,
  onClick,
  variant = "tint",
  pressed,
  className = "",
  iconClassName = "",
}: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={`flex size-10 items-center justify-center rounded-full transition-[transform,background-color] duration-150 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
        variant === "tint"
          ? "bg-black/5 hover:bg-black/10"
          : "bg-white hover:bg-white/80"
      } ${className}`}
    >
      <Icon className={`size-[17px] ${iconClassName}`} strokeWidth={1.6} />
    </button>
  );
}
