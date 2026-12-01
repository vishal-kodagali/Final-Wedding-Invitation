"use client";

import { useRef, useState, useCallback, useEffect } from "react";

export interface AudioControls {
  /** Ref to attach to the `<audio>` element. */
  audioRef: React.RefObject<HTMLAudioElement | null>;
  /** Whether the audio is currently playing. */
  isPlaying: boolean;
  /**
   * Mark music as user-initiated.  Call this once (e.g. on envelope open)
   * to allow autoplay to proceed.
   */
  start: () => void;
  /** Toggle play/pause; flips the user preference flag. */
  toggle: () => void;
}

/**
 * Manages background music playback following browser autoplay policies:
 * - Pauses when the page is hidden or the window loses focus.
 * - Resumes when the page becomes visible and focused again (if the user
 *   has not manually paused).
 * - Cleans up all listeners on unmount via AbortController.
 */
export function useAudio(): AudioControls {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Mutable flags — not reactive, no re-render needed.
  const startedRef = useRef(false);
  const preferenceRef = useRef(true); // true = user wants music
  const pageAwayRef = useRef(false);

  const reflect = useCallback(() => {
    setIsPlaying(!(audioRef.current?.paused ?? true));
  }, []);

  const canPlay = useCallback(
    () =>
      startedRef.current &&
      preferenceRef.current &&
      !pageAwayRef.current &&
      !document.hidden &&
      document.hasFocus(),
    [],
  );

  const sync = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!canPlay()) {
      audio.pause();
      return;
    }
    if (audio.paused) {
      audio
        .play()
        .then(() => {
          if (!canPlay()) audio.pause();
          reflect();
        })
        .catch(() => {
          /* Autoplay blocked — silent fail */
        });
    }
  }, [canPlay, reflect]);

  const start = useCallback(() => {
    startedRef.current = true;
    preferenceRef.current = true;
    sync();
  }, [sync]);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      startedRef.current = true;
      preferenceRef.current = true;
      sync();
    } else {
      preferenceRef.current = false;
      audio.pause();
    }
    reflect();
  }, [sync, reflect]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const audio = audioRef.current;
    if (!audio) return;

    audio.addEventListener(
      "play",
      () => {
        if (!canPlay()) audio.pause();
        reflect();
      },
      { signal },
    );
    audio.addEventListener("pause", reflect, { signal });
    document.addEventListener("visibilitychange", sync, { signal });
    window.addEventListener("blur", () => audio.pause(), { signal });
    window.addEventListener("focus", sync, { signal });
    window.addEventListener(
      "pagehide",
      () => {
        pageAwayRef.current = true;
        audio.pause();
      },
      { signal },
    );
    window.addEventListener(
      "pageshow",
      () => {
        pageAwayRef.current = false;
        sync();
      },
      { signal },
    );

    return () => {
      controller.abort();
      audio.pause();
    };
  }, [canPlay, sync, reflect]);

  return { audioRef, isPlaying, start, toggle };
}
