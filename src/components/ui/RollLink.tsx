import type { AnchorHTMLAttributes } from "react";
import Link from "next/link";

// Letter-roll link, after nubo.framer.website's menu: each letter sits in a 1.2em-tall
// clipped box holding two stacked copies; on hover the copies slide up one after another so
// a fresh letter rolls into place, and the link dims. Styles live in globals.css (.roll-*).
export function RollText({ text }: { text: string }) {
  return (
    <span className="inline-flex whitespace-nowrap" aria-hidden>
      {Array.from(text).map((char, i) => {
        const glyph = char === " " ? " " : char;
        return (
          <span key={i} className="roll-box">
            <span className="roll-inner" style={{ transitionDelay: `${i * 0.018}s` }}>
              <span className="block">{glyph}</span>
              <span className="block">{glyph}</span>
            </span>
          </span>
        );
      })}
    </span>
  );
}

export default function RollLink({
  text,
  className = "",
  ...rest
}: { text: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  // Internal routes use next/link: client-side navigation, so the page loader doesn't replay
  // and the click responds at once. External / new-tab links stay plain anchors.
  const { href = "", target } = rest;
  if (href.startsWith("/") && !href.startsWith("//") && !target) {
    return (
      <Link aria-label={text} className={`roll-link ${className}`} {...rest} href={href}>
        <RollText text={text} />
      </Link>
    );
  }
  return (
    <a aria-label={text} className={`roll-link ${className}`} {...rest}>
      <RollText text={text} />
    </a>
  );
}
