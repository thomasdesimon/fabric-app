"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { LucideIcon } from "lucide-react";

type ToastOptions = {
  /** Optional Lucide icon shown before the message. */
  icon?: LucideIcon;
  /** How long the toast stays on screen, in ms. */
  duration?: number;
};

type ToastItem = ToastOptions & { id: number; message: string };

type ToastContextValue = {
  show: (message: string, options?: ToastOptions) => void;
  dismiss: () => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const DEFAULT_DURATION = 2500;

/**
 * Provides `useToast()` to its children and renders the toast at the bottom of
 * its nearest positioned ancestor (here: the phone screen). One toast at a
 * time: a new one replaces the current one and restarts the timer.
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastItem | null>(null);
  const nextId = useRef(0);

  const show = useCallback((message: string, options: ToastOptions = {}) => {
    nextId.current += 1;
    setToast({ id: nextId.current, message, ...options });
  }, []);

  const dismiss = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(dismiss, toast.duration ?? DEFAULT_DURATION);
    return () => clearTimeout(timer);
  }, [toast, dismiss]);

  return (
    <ToastContext.Provider value={{ show, dismiss }}>
      {children}
      <ToastViewport toast={toast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

function ToastViewport({ toast }: { toast: ToastItem | null }) {
  const reduce = useReducedMotion();
  const hidden = reduce
    ? { opacity: 0 }
    : { opacity: 0, y: 24, scale: 0.96, filter: "blur(4px)" };

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none absolute inset-x-0 bottom-6 z-50 flex justify-center px-5"
    >
      <AnimatePresence mode="popLayout">
        {toast && (
          <motion.div
            key={toast.id}
            initial={hidden}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98, filter: "blur(2px)" }}
            transition={
              reduce
                ? { duration: 0.15 }
                : { type: "spring", stiffness: 420, damping: 32, mass: 0.8 }
            }
            className="flex h-10 items-center gap-2 rounded-full bg-black px-4 text-[15px] tracking-[-0.15px] text-white shadow-[0_8px_24px_-8px_rgba(0,0,0,0.35)]"
          >
            {toast.icon && (
              <toast.icon className="size-[15px]" strokeWidth={1.8} aria-hidden />
            )}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
