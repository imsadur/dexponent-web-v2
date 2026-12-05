// Outline pill link with a small up-right arrow (beta guide "Fees" / "Risks", homepage
// "Learn more"). Opens in a new tab: every use points at the external docs.
export default function PillLink({ href, label, className = "" }: { href: string; label: string; className?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`group/link flex w-fit items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-[15px] text-white transition-colors duration-300 hover:border-[#3dc486]/60 hover:bg-[#3dc486]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3dc486] ${className}`}
    >
      {label}
      <svg viewBox="0 0 16 16" className="size-[14px] transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" fill="none" aria-hidden>
        <path d="M5 11l6-6M6 5h5v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}
