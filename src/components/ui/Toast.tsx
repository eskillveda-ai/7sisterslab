import React, { useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { cn } from '../../lib/cn';
import { ToastContext, type ToastItem, type ToastType } from '../../context/ToastContext';

export type { ToastType, ToastItem };

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({
      type = 'info',
      title,
      message,
      durationMs = 4000,
    }: {
      type?: ToastType;
      title: string;
      message?: string;
      durationMs?: number;
    }) => {
      const id = `toast-${toasts.length + 1}-${Math.random().toString(36).substring(2, 6)}`;
      const newToast: ToastItem = { id, type, title, message, durationMs };
      setToasts((prev) => [...prev, newToast]);

      if (durationMs > 0) {
        setTimeout(() => {
          dismiss(id);
        }, durationMs);
      }
    },
    [dismiss, toasts.length]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Toast Render Container */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4"
      >
        {toasts.map((toast) => {
          const isSuccess = toast.type === 'success';
          const isWarning = toast.type === 'warning';
          const isError = toast.type === 'error';

          return (
            <div
              key={toast.id}
              role="status"
              className={cn(
                'pointer-events-auto flex items-start gap-3 p-4 rounded-2xl shadow-xl border backdrop-blur-md animate-slide-up transition-all',
                isSuccess && 'bg-(--bg-surface) border-(--success) text-(--text-primary)',
                isWarning && 'bg-(--bg-surface) border-(--warning) text-(--text-primary)',
                isError && 'bg-(--bg-surface) border-(--danger) text-(--text-primary)',
                toast.type === 'info' && 'bg-(--bg-surface) border-(--info) text-(--text-primary)'
              )}
            >
              <div className="shrink-0 mt-0.5">
                {isSuccess && <CheckCircle2 size={18} className="text-(--success)" />}
                {isWarning && <AlertTriangle size={18} className="text-(--warning)" />}
                {isError && <AlertTriangle size={18} className="text-(--danger)" />}
                {toast.type === 'info' && <Info size={18} className="text-(--info)" />}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-bold leading-tight">{toast.title}</h4>
                {toast.message && (
                  <p className="text-[11px] text-(--text-secondary) mt-0.5 leading-relaxed">
                    {toast.message}
                  </p>
                )}
              </div>
              <button
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className="shrink-0 p-1 text-(--text-muted) hover:text-(--text-primary) rounded-lg cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
