type ToastListener = (message: string | null) => void;

const listeners = new Set<ToastListener>();
let currentMessage: string | null = null;
let hideTimer: number | null = null;

export function emitToast(message: string, durationMs = 2600) {
  currentMessage = message;
  listeners.forEach((listener) => listener(currentMessage));

  if (hideTimer !== null) {
    window.clearTimeout(hideTimer);
  }
  hideTimer = window.setTimeout(() => {
    currentMessage = null;
    hideTimer = null;
    listeners.forEach((listener) => listener(null));
  }, durationMs);
}

export function subscribeToast(listener: ToastListener): () => void {
  listeners.add(listener);
  listener(currentMessage);
  return () => {
    listeners.delete(listener);
  };
}
