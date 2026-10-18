type RollTextProps = {
  children: string;
  className?: string;
  /** "wide" rolls into an extended-width version of the word (variable width axis). */
  variant?: "same" | "wide";
};

/**
 * Hover text roll: the label slides up and an identical copy (or an
 * extended-width version) rises from below. Pure CSS, driven by the closest
 * link, button or `.roll-host` being hovered or focused.
 */
export default function RollText({ children, className = "", variant = "same" }: RollTextProps) {
  return (
    <span className={`roll ${variant === "wide" ? "roll--wide" : ""} ${className}`}>
      <span className="roll__track">
        <span className="roll__face">{children}</span>
        <span className="roll__face roll__face--alt" aria-hidden="true">
          {children}
        </span>
      </span>
    </span>
  );
}
