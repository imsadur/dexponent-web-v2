"use client";

// Pill pager from the homepage Capabilities slider: a translucent track of 10px dots, the
// active one stretched to 33px. Each dot is a tab button.
export default function SliderDots({
  labels,
  active,
  onSelect,
  ariaLabel,
  className = "",
}: {
  labels: string[];
  active: number;
  onSelect: (i: number) => void;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div
      className={`flex h-[26px] w-fit items-center gap-[9px] rounded-[13px] bg-[#393b3e]/70 px-[12px] ${className}`}
      role="tablist"
      aria-label={ariaLabel}
    >
      {labels.map((label, i) => (
        <button
          key={label}
          type="button"
          role="tab"
          aria-selected={i === active}
          aria-label={label}
          onClick={() => onSelect(i)}
          className="relative h-[10px] rounded-[5px] transition-[width,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#7a7f7f]"
          style={{ width: i === active ? 33 : 10, backgroundColor: i === active ? "#a19999" : "#535858" }}
        />
      ))}
    </div>
  );
}
