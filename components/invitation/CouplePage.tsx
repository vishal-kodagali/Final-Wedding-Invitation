import type { CountdownValues } from "@/hooks/useCountdown";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CouplePageProps {
  isActive: boolean;
  first: string;
  second: string;
  photoSrc: string;
  countdown: CountdownValues;
  calendarHref: string;
}

const COUNTDOWN_LABELS = ["Days", "Hours", "Mins", "Secs"] as const;
type Label = (typeof COUNTDOWN_LABELS)[number];
const KEY_MAP: Record<Label, keyof CountdownValues> = {
  Days: "days",
  Hours: "hours",
  Mins: "mins",
  Secs: "secs",
};

/**
 * Page 2 — couple photo, names, countdown and "Add to Calendar" CTA.
 */
export function CouplePage({
  isActive,
  first,
  second,
  photoSrc,
  countdown,
  calendarHref,
}: CouplePageProps) {
  return (
    <section className={cn("page", isActive && "active")}>
      <p className="eyebrow">With joyful hearts, we invite you</p>

      <div className="photoWrap">
        <div className="arch">
          <img
            alt={`${first} and ${second}`}
            src={photoSrc}
            width={480}
            height={640}
          />
        </div>
      </div>

      <h2 className="names">
        {first} <em>&amp;</em> {second}
      </h2>

      <div className="divider" />

      <p className="sub" style={{ marginBottom: 7 }}>
        We are getting married
      </p>
      <p className="date">Monday, January 4, 2027</p>
      <p className="time">12:32 PM</p>

      <div className="count">
        {COUNTDOWN_LABELS.map((label) => (
          <div key={label}>
            <b>{countdown[KEY_MAP[label]]}</b>
            <span>{label}</span>
          </div>
        ))}
      </div>

      {/* shadcn Button with asChild renders an accessible <a> with focus ring */}
      <Button asChild variant="ghost" size="none">
        <a className="btn" href={calendarHref} target="_blank" rel="noopener">
          Add to calendar
        </a>
      </Button>
    </section>
  );
}
