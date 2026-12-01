import { cn } from "@/lib/utils";

interface ClosingPageProps {
  isActive: boolean;
  family: string;
}

/**
 * Page 4 — closing message from the family.
 */
export function ClosingPage({ isActive, family }: ClosingPageProps) {
  return (
    <section className={cn("page", isActive && "active")}>
      <p className="eyebrow">With love</p>
      <h1>We welcome you</h1>
      <div className="divider" />
      <p className="script">Thank you</p>
      <h2>{family} Family</h2>
      <p className="sub">Your presence would mean the world to us.</p>
    </section>
  );
}
