"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

export type ToastVariant = "success" | "error" | "info" | "warning";

type Toast = {
  id: string;
  message: string;
  variant: ToastVariant;
  duration: number;
  title?: string;
  persistent?: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
};

type ToastContextValue = {
  addToast: (message: string, variant?: ToastVariant, duration?: number, options?: Partial<Toast>) => void;
  success: (message: string, title?: string, duration?: number) => void;
  error: (message: string, title?: string, duration?: number) => void;
  info: (message: string, title?: string, duration?: number) => void;
  warning: (message: string, title?: string, duration?: number) => void;
  clearAll: () => void;
};

const MAX_TOASTS = 3;
const DEDUPE_WINDOW_MS = 1400;

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be inside <ToastProvider>");
  return ctx;
}

function ToastCard({ toast, onDismiss }: { toast: Toast; onDismiss: (id: string) => void }) {
  const [exiting, setExiting] = useState(false);
  const [progress, setProgress] = useState(100);
  const startRef = useRef(Date.now());

  useEffect(() => {
    if (toast.persistent) return;

    let raf = 0;
    const tick = () => {
      const elapsed = Date.now() - startRef.current;
      const pct = Math.max(0, 100 - (elapsed / toast.duration) * 100);
      setProgress(pct);
      if (pct > 0) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [toast.duration, toast.persistent]);

  useEffect(() => {
    if (toast.persistent) return;

    const timeout = setTimeout(() => {
      setExiting(true);
      setTimeout(() => onDismiss(toast.id), 350);
    }, toast.duration);
    return () => clearTimeout(timeout);
  }, [toast.id, toast.duration, toast.persistent, onDismiss]);

  const icons: Record<ToastVariant, string> = {
    success: "OK",
    error: "!",
    info: "i",
    warning: "!",
  };

  const handleDismiss = () => {
    setExiting(true);
    setTimeout(() => onDismiss(toast.id), 350);
  };

  return (
    <div
      className={`toast-card toast-${toast.variant} ${exiting ? "toast-exit" : "toast-enter"}`}
      role="alert"
    >
      <div className="toast-icon-wrap">
        <span className="toast-icon">{icons[toast.variant]}</span>
      </div>

      <div className="toast-content">
        {toast.title ? <div className="toast-title">{toast.title}</div> : null}
        <p className="toast-msg">{toast.message}</p>
        {toast.action ? (
          <button className="toast-action-btn" onClick={toast.action.onClick}>
            {toast.action.label}
          </button>
        ) : null}
      </div>

      <button className="toast-close" onClick={handleDismiss} aria-label="Dismiss notification">
        x
      </button>

      {!toast.persistent ? (
        <div className="toast-progress">
          <div className={`toast-progress-bar toast-progress-${toast.variant}`} style={{ width: `${progress}%` }} />
        </div>
      ) : null}
    </div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const lastToastRef = useRef<{ key: string; createdAt: number } | null>(null);

  const addToast = useCallback(
    (message: string, variant: ToastVariant = "info", duration = 4500, options: Partial<Toast> = {}) => {
      const dedupeKey = `${variant}:${options.title ?? ""}:${message}`;
      const lastToast = lastToastRef.current;
      if (lastToast && lastToast.key === dedupeKey && Date.now() - lastToast.createdAt < DEDUPE_WINDOW_MS) {
        return;
      }

      lastToastRef.current = {
        key: dedupeKey,
        createdAt: Date.now(),
      };

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev, { id, message, variant, duration, ...options }].slice(-MAX_TOASTS));
    },
    [],
  );

  const success = useCallback(
    (message: string, title?: string, duration?: number) => {
      addToast(message, "success", duration, { title });
    },
    [addToast],
  );

  const error = useCallback(
    (message: string, title?: string, duration?: number) => {
      addToast(message, "error", duration, { title });
    },
    [addToast],
  );

  const info = useCallback(
    (message: string, title?: string, duration?: number) => {
      addToast(message, "info", duration, { title });
    },
    [addToast],
  );

  const warning = useCallback(
    (message: string, title?: string, duration?: number) => {
      addToast(message, "warning", duration, { title });
    },
    [addToast],
  );

  const clearAll = useCallback(() => {
    setToasts([]);
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast, success, error, info, warning, clearAll }}>
      {children}

      <div className="toast-container" aria-live="polite">
        {toasts.map((t) => (
          <ToastCard key={t.id} toast={t} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
