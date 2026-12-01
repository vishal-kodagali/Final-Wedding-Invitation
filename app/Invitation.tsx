"use client";

import { useRef, useState, useCallback, useEffect, useMemo } from "react";
import { useAudio } from "@/hooks/useAudio";
import { useCountdown } from "@/hooks/useCountdown";
import { useCouplePhoto } from "@/hooks/useCouplePhoto";
import { useParticles } from "@/hooks/useParticles";
import { MuteButton } from "@/components/invitation/MuteButton";
import { NavDots } from "@/components/invitation/NavDots";
import { EnvelopePage } from "@/components/invitation/EnvelopePage";
import { CouplePage } from "@/components/invitation/CouplePage";
import { VenuePage } from "@/components/invitation/VenuePage";
import { ClosingPage } from "@/components/invitation/ClosingPage";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const WEDDING_DATE = new Date("2027-01-04T12:32:00+05:30");
const PAGE_COUNT = 4;

function buildCalendarHref(first: string, second: string): string {
  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const start = WEDDING_DATE;
  const end = new Date(+start + 4 * 36e5); // +4 hours
  return (
    "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" +
    encodeURIComponent(`${first} & ${second} Wedding`) +
    "&dates=" +
    fmt(start) +
    "/" +
    fmt(end) +
    "&location=" +
    encodeURIComponent("Shri Pramodatma Sabha Bhavana, Hubballi")
  );
}

function computeHint(page: number, isOpen: boolean): string {
  if (page === 0 && !isOpen) return "Tap anywhere to open";
  if (page === PAGE_COUNT - 1) return "With love, always";
  return "Tap anywhere to continue";
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface InvitationProps {
  /** When true the bride's name appears first. */
  bride?: boolean;
}

export default function Invitation({ bride = false }: InvitationProps) {
  const first = bride ? "Sahana" : "Vishal";
  const second = bride ? "Vishal" : "Sahana";
  const family = bride ? "Araksali" : "Kodagali";

  // ---- Hooks ---------------------------------------------------------------
  const { bgCanvasRef, fgCanvasRef, burst, shower, resetSparks } =
    useParticles();
  const {
    audioRef,
    isPlaying,
    start: startMusic,
    toggle: toggleMusic,
  } = useAudio();
  const countdown = useCountdown(WEDDING_DATE);
  const photoSrc = useCouplePhoto();

  // ---- State ---------------------------------------------------------------
  const [currentPage, setCurrentPage] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  // Mutable refs — no re-render needed.
  const openedAtRef = useRef(0);
  const envelopeRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLElement | null>(null);

  // Keep stable refs to state so event-listener closures always read fresh values.
  const currentPageRef = useRef(currentPage);
  currentPageRef.current = currentPage;
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;

  // ---- Computed ------------------------------------------------------------
  const calendarHref = useMemo(
    () => buildCalendarHref(first, second),
    [first, second],
  );
  const hint = useMemo(
    () => computeHint(currentPage, isOpen),
    [currentPage, isOpen],
  );

  // ---- Callbacks -----------------------------------------------------------
  const goToPage = useCallback(
    (n: number) => {
      if (n > 0 && !isOpenRef.current) return;
      const clamped = Math.max(0, Math.min(PAGE_COUNT - 1, n));
      setCurrentPage((prev) => {
        if (clamped === 1 && prev !== 1) shower();
        return clamped;
      });
    },
    [shower],
  );

  const openEnvelope = useCallback(() => {
    if (isOpenRef.current) return;
    setIsOpen(true);
    openedAtRef.current = Date.now();
    startMusic();
    const env = envelopeRef.current;
    if (env) {
      const r = env.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height * 0.5, 85);
    }
  }, [startMusic, burst]);

  const replay = useCallback(() => {
    resetSparks();
    setIsOpen(false);
    setCurrentPage(0);
  }, [resetSparks]);

  // ---- Keyboard / touch / stage-click effects ------------------------------
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    // Stage tap — advance pages or open envelope.
    const stage = stageRef.current;
    if (stage) {
      stage.addEventListener(
        "click",
        (e: Event) => {
          const me = e as MouseEvent;
          if ((me.target as Element).closest("a,button")) return;
          const page = currentPageRef.current;
          const open = isOpenRef.current;
          if (page === 0 && !open) {
            openEnvelope();
            return;
          }
          if (Date.now() - openedAtRef.current < 700) return;
          if (page === PAGE_COUNT - 1) replay();
          else goToPage(page + 1);
        },
        { signal },
      );
    }

    // Swipe navigation.
    let touchX: number | null = null;
    window.addEventListener(
      "touchstart",
      (e) => {
        touchX = e.touches[0].clientX;
      },
      { passive: true, signal },
    );
    window.addEventListener(
      "touchend",
      (e) => {
        if (touchX == null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 85) {
          const open = isOpenRef.current;
          const page = currentPageRef.current;
          if (!open) openEnvelope();
          else if (dx < 0 && page === PAGE_COUNT - 1) replay();
          else goToPage(page + (dx < 0 ? 1 : -1));
        }
        touchX = null;
      },
      { passive: true, signal },
    );

    // Keyboard navigation.
    window.addEventListener(
      "keydown",
      (e) => {
        const page = currentPageRef.current;
        const open = isOpenRef.current;
        if (e.key === "ArrowRight") {
          if (!open) openEnvelope();
          else if (page === PAGE_COUNT - 1) replay();
          else goToPage(page + 1);
        }
        if (e.key === "ArrowLeft") goToPage(page - 1);
      },
      { signal },
    );

    return () => controller.abort();
  }, [goToPage, openEnvelope, replay]);

  // ---- Render --------------------------------------------------------------
  return (
    <>
      {/* Background audio */}
      <audio ref={audioRef} src="/music.mp3" loop preload="auto" />

      {/* Layered canvas effects */}
      <div className="bg" />
      <canvas ref={bgCanvasRef} aria-hidden="true" />
      <canvas
        ref={fgCanvasRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 8,
        }}
      />

      {/* Music toggle */}
      <MuteButton isPlaying={isPlaying} onToggle={toggleMusic} />

      {/* Invitation pages */}
      <main ref={stageRef} className="stage relative isolate">
        <EnvelopePage
          isActive={currentPage === 0}
          isOpen={isOpen}
          bride={bride}
          tip={isOpen ? "Welcome ✨" : "Tap the seal to open"}
          envelopeRef={envelopeRef}
          onOpen={openEnvelope}
        />
        <CouplePage
          isActive={currentPage === 1}
          first={first}
          second={second}
          photoSrc={photoSrc}
          countdown={countdown}
          calendarHref={calendarHref}
        />
        <VenuePage isActive={currentPage === 2} />
        <ClosingPage isActive={currentPage === 3} family={family} />
      </main>

      {/* Bottom navigation */}
      <NavDots
        count={PAGE_COUNT}
        current={currentPage}
        isOpen={isOpen}
        hint={hint}
        onNavigate={goToPage}
        onOpenEnvelope={openEnvelope}
      />
    </>
  );
}
