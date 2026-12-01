"use client";

import { Button } from "@/components/ui/button";

interface MuteButtonProps {
  isPlaying: boolean;
  onToggle: () => void;
}

/**
 * Fixed-position music toggle button.
 * Relies on the `.mute` CSS class in globals.css for all visual styling.
 * The shadcn Button base provides accessible focus ring and transition.
 */
export function MuteButton({ isPlaying, onToggle }: MuteButtonProps) {
  return (
    <Button
      className="mute mx-10 my-2"
      variant="ghost"
      size="none"
      aria-label={isPlaying ? "Pause music" : "Play music"}
      title="Play or pause wedding music"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
    >
      {isPlaying ? "♫" : "♪"}
      <span className={isPlaying ? "playing" : ""} />
    </Button>
  );
}
