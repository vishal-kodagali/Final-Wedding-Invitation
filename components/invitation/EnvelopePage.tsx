import { cn } from "@/lib/utils";

interface EnvelopePageProps {
  isActive: boolean;
  isOpen: boolean;
  bride: boolean;
  tip: string;
  envelopeRef: React.RefObject<HTMLDivElement | null>;
  onOpen: () => void;
}

/**
 * Page 1 — the interactive envelope that reveals the invitation.
 * All animation is driven by the `.env.open` CSS class.
 */
export function EnvelopePage({
  isActive,
  isOpen,
  bride,
  tip,
  envelopeRef,
  onOpen,
}: EnvelopePageProps) {
  return (
    <section className={cn("page", isActive && "active")}>
      <p className="eyebrow">You are invited</p>

      <div
        ref={envelopeRef}
        className={cn("env", isOpen && "open")}
        role="button"
        tabIndex={0}
        aria-label="Open wedding invitation"
        onClick={(e) => {
          e.stopPropagation();
          onOpen();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpen();
          }
        }}
      >
        <div className="back" />
        <div className="letter">
          <p className="eyebrow">We welcome you to our</p>
          <div className="script">Wedding</div>
        </div>
        <div className="front" />
        <div className="flap" />
        <div className="seal">{bride ? "S&V" : "V&S"}</div>
      </div>

      <p className="tip">{tip}</p>

      <p className={cn("sub", isOpen && "revealed")} id="welcomeSub">
        And so, our forever begins
      </p>
    </section>
  );
}
