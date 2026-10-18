import { Fragment, type HTMLAttributes, type ReactNode } from "react";
import { toWords } from "@/lib/dom";

type LineProps = HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode;
  innerClassName?: string;
};

/**
 * One line of display type, split at render time: an overflow mask with an
 * inner span that animations translate (110% -> 0). Server-rendered, so
 * there is no layout shift and no hydration mismatch.
 */
export function Line({ children, className = "", innerClassName = "", ...rest }: LineProps) {
  return (
    <span className={`line-mask ${className}`} data-mask {...rest}>
      <span className={`line-inner ${innerClassName}`}>{children}</span>
    </span>
  );
}

/** Splits a phrase into word spans (for reading-progress opacity scrubs). */
export function Words({ text }: { text: string }) {
  const words = toWords(text);
  return (
    <>
      {words.map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          <span className="word" data-word>
            {word}
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}
