import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface VenuePageProps {
  isActive: boolean;
}

const DIRECTIONS_URL = "https://share.google/nx1ztsKptk2TpQNu4";
const MAP_EMBED_URL =
  "https://maps.google.com/maps?q=Shri%20Pramodatma%20Sabha%20Bhavana%20Uttaradi%20Matha%20Hubballi&t=&z=16&ie=UTF8&iwloc=&output=embed";

/**
 * Page 3 — venue name, embedded map and directions CTA.
 */
export function VenuePage({ isActive }: VenuePageProps) {
  return (
    <section className={cn("page", isActive && "active")}>
      <p className="eyebrow">The venue</p>
      <h1>Where our forever begins</h1>
      <div className="divider" />

      <h2 className="venueText">Shri Pramodatma Sabha Bhavana</h2>
      <p className="sub">Uttaradi Matha · Hubballi</p>

      <div className="venue-map">
        <iframe
          title="Wedding venue map"
          loading="lazy"
          src={MAP_EMBED_URL}
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>

      {/* shadcn Button with asChild renders an accessible <a> with focus ring */}
      <Button asChild variant="ghost" size="none">
        <a
          className="btn"
          href={DIRECTIONS_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          Get directions ↗
        </a>
      </Button>
    </section>
  );
}
