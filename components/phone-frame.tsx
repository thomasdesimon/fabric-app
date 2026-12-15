"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { TapCursor } from "./tap-cursor";

const SCREEN_W = 393;
const SCREEN_H = 852;
const BEZEL = 10;
const MARGIN = 32;

/**
 * Presentation layer only: on desktop/tablet it shows the prototype inside a
 * minimal phone frame scaled to fit the window; on phones it goes fullscreen.
 */
export function PhoneFrame({ children }: { children: React.ReactNode }) {
  const screenRef = useRef<HTMLDivElement>(null);
  const [framed, setFramed] = useState(true);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    const update = () => {
      setFramed(mq.matches);
      const fit = Math.min(
        (window.innerHeight - MARGIN * 2) / (SCREEN_H + BEZEL * 2),
        (window.innerWidth - MARGIN * 2) / (SCREEN_W + BEZEL * 2),
      );
      setScale(Math.min(1, fit));
    };
    update();
    window.addEventListener("resize", update);
    mq.addEventListener("change", update);
    return () => {
      window.removeEventListener("resize", update);
      mq.removeEventListener("change", update);
    };
  }, []);

  if (!framed) {
    return (
      <div className="phone-screen fixed inset-0 overflow-hidden bg-white">
        {children}
      </div>
    );
  }

  return (
    <main className="flex h-dvh w-full items-center justify-center overflow-hidden bg-[#e6e6e6]">
      <div
        className="shrink-0 rounded-[62px] bg-[#111] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.35)]"
        style={{
          padding: BEZEL,
          transform: `scale(${scale})`,
          transformOrigin: "center",
        }}
      >
        <div
          ref={screenRef}
          className="phone-screen relative overflow-hidden rounded-[52px] bg-white"
          style={{ width: SCREEN_W, height: SCREEN_H }}
        >
          {children}
          <TapCursor targetRef={screenRef} scale={scale} />
        </div>
      </div>
    </main>
  );
}
