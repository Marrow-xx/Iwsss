/**
 * Text that rolls up to reveal a duplicate line on hover (pure CSS,
 * so it costs nothing). Used for nav links and buttons.
 */
export function RollText({ children, className = "" }: { children: string; className?: string }) {
  return (
    <span className={`group/roll relative inline-flex overflow-hidden align-top ${className}`}>
      <span className="block transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/roll:-translate-y-full group-focus-visible/roll:-translate-y-full">
        {children}
      </span>
      <span
        aria-hidden
        className="absolute left-0 top-full block italic transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/roll:-translate-y-full group-focus-visible/roll:-translate-y-full"
      >
        {children}
      </span>
    </span>
  );
}
