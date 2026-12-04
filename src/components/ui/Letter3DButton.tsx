// Pill CTA whose label does a "letter 3D swap" on hover (fancycomponents.dev style): every
// letter is a tiny cube, and on hover the cubes roll forward one after another, bringing an
// identical copy of the letter up from underneath. Styles live in globals.css (.l3d-*).

export const Letter3DSwap = ({ text }: { text: string }) => (
  <span className="inline-flex [perspective:400px]" aria-hidden>
    {Array.from(text).map((char, i) => {
      const glyph = char === " " ? " " : char;
      return (
        <span key={i} className="l3d-cube relative inline-block" style={{ transitionDelay: `${i * 0.025}s` }}>
          <span className="l3d-face l3d-front block">{glyph}</span>
          <span className="l3d-face l3d-bottom absolute inset-0 block">{glyph}</span>
        </span>
      );
    })}
  </span>
);

export default function Letter3DButton({
  href,
  text,
  icon,
  className,
  textClassName,
  sizeClassName = "h-[48px] sm:w-[212px]",
  textSizeClassName = "text-[14px] sm:text-[16px]",
  iconClassName = "size-[20px] sm:size-[24px]",
  external = true,
}: {
  href: string;
  text: string;
  icon: string;
  className: string;
  textClassName: string;
  sizeClassName?: string;
  textSizeClassName?: string;
  iconClassName?: string;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      aria-label={text}
      className={`l3d-btn group flex min-w-0 flex-1 items-center justify-center gap-[6px] rounded-[110px] px-3 drop-shadow-[0px_2px_5px_rgba(0,0,0,0.35)] sm:flex-none sm:gap-[8px] sm:px-[24px] ${sizeClassName} ${className}`}
    >
      <span className={`whitespace-nowrap font-medium leading-[24px] ${textSizeClassName} ${textClassName}`}>
        <Letter3DSwap text={text} />
      </span>
      <img
        src={icon}
        alt=""
        className={`shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 ${iconClassName}`}
      />
    </a>
  );
}
