"use client";

interface NavDotsProps {
  count: number;
  current: number;
  isOpen: boolean;
  hint: string;
  onNavigate: (index: number) => void;
  onOpenEnvelope: () => void;
}

/**
 * Bottom navigation dots and hint text.
 * Styled entirely by the `.nav`, `.dots`, `.hint` CSS classes in globals.css.
 */
export function NavDots({
  count,
  current,
  isOpen,
  hint,
  onNavigate,
  onOpenEnvelope,
}: NavDotsProps) {
  return (
    <nav className="nav select-none">
      <div className="dots">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            aria-label={`Page ${i + 1}`}
            className={i === current ? "on" : ""}
            onClick={(e) => {
              e.stopPropagation();
              if (i > 0 && !isOpen) onOpenEnvelope();
              onNavigate(i);
            }}
          />
        ))}
      </div>
      <p className="hint">{hint}</p>
    </nav>
  );
}
