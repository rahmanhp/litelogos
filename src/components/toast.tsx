"use client";

import { CheckCircleStrokeIcon, WarningCircleStrokeIcon } from "@liteds/icons-react";
import { Toast, ToastBody, ToastProvider, ToastTitle, ToastViewport } from "@liteds/react/toast";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { en as copy } from "@/content/en";

type Tone = "success" | "danger";
type Message = { id: number; text: string; tone: Tone };

const ToastContext = createContext<(text: string, tone?: Tone) => void>(() => {});

/** Shows a short confirmation ("SVG copied") in the Lite Toast, bottom right (full width on phones). */
export function useToast() {
  return { show: useContext(ToastContext) };
}

/** Wraps the site once: one toast at a time, replaced by the next. */
export function Toaster({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<Message | null>(null);
  const show = useCallback((text: string, tone: Tone = "success") => setMessage({ id: Date.now(), text, tone }), []);
  return (
    <ToastContext.Provider value={show}>
      <ToastProvider duration={2400} label={copy.toast.region}>
        {children}
        {message && (
          <Toast key={message.id} tone={message.tone} onOpenChange={(open) => !open && setMessage(null)}>
            {message.tone === "success" ? (
              <CheckCircleStrokeIcon aria-hidden="true" className="size-5 shrink-0 text-success" />
            ) : (
              <WarningCircleStrokeIcon aria-hidden="true" className="size-5 shrink-0 text-danger" />
            )}
            <ToastBody>
              <ToastTitle>{message.text}</ToastTitle>
            </ToastBody>
          </Toast>
        )}
        <ToastViewport label={copy.toast.region} />
      </ToastProvider>
    </ToastContext.Provider>
  );
}
