"use client";

import { useState, useEffect } from "react";

/** Lightweight SVG placeholder shown while the real photo loads. */
const PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='640' viewBox='0 0 480 640'%3E%3Crect width='480' height='640' fill='%236a7071'/%3E%3Ccircle cx='190' cy='215' r='55' fill='%23c9b7a0'/%3E%3Ccircle cx='294' cy='238' r='49' fill='%23c9b7a0'/%3E%3Cpath d='M80 550V360q35-76 110-76t106 76V550Z' fill='%23f1f0ed'/%3E%3Cpath d='M240 550V364q35-70 80-68t80 68V550Z' fill='%23f4f1ea'/%3E%3Cpath d='M80 550h320v90H80z' fill='%23262b2c'/%3E%3Ctext x='240' y='602' fill='%23d4bfa5' font-family='Georgia' font-size='18' text-anchor='middle'%3EOriginal photo loads when online%3C/text%3E%3C/svg%3E";

const REMOTE_URL =
  "https://raw.githubusercontent.com/rohan142003/Wedding_Invitation/main/index.html";

const BASE64_RE =
  /<div class="photoWrap">\s*<div class="arch">\s*<img src="(data:image\/jpeg;base64,[^"]+)"/;

/**
 * Tries `/couple.jpg` first, then falls back to extracting the base-64 portrait
 * embedded in the original public repository.  Returns the placeholder while
 * loading or if both sources are unavailable.
 */
export function useCouplePhoto(): string {
  const [src, setSrc] = useState<string>(PLACEHOLDER);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    (async () => {
      try {
        // 1. Try local asset first
        const local = await fetch("/couple.jpg", { method: "HEAD", signal });
        if (
          local.ok &&
          local.headers.get("content-type")?.startsWith("image/")
        ) {
          if (!signal.aborted) setSrc("/couple.jpg");
          return;
        }

        // 2. Fall back to the original public repository
        const res = await fetch(REMOTE_URL, { signal });
        if (!res.ok) throw new Error("remote photo unavailable");
        const html = await res.text();
        const match = html.match(BASE64_RE);
        if (match && !signal.aborted) setSrc(match[1]);
      } catch {
        if (!signal.aborted) {
          console.info(
            "Couple photo unavailable offline — showing placeholder.",
          );
        }
      }
    })();

    return () => controller.abort();
  }, []);

  return src;
}
