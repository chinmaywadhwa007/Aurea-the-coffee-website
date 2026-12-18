import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { subscribeToast } from '../utils/toastBus';

interface ToastProps {
  message?: string | null;
}

export function Toast({ message }: ToastProps) {
  const [busMessage, setBusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (message !== undefined) return;
    return subscribeToast(setBusMessage);
  }, [message]);

  const activeMessage = message !== undefined ? message : busMessage;

  return (
    <AnimatePresence>
      {activeMessage && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 18, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.97 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-[calc(78px+env(safe-area-inset-bottom))] left-1/2 z-[80] w-max max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-full border border-gold bg-ink px-4 py-2.5 text-center text-[0.79rem] leading-snug tracking-[0.02em] text-alabaster shadow-[0_14px_34px_rgba(0,0,0,0.24)] lg:bottom-6 lg:px-5 lg:py-3"
        >
          {activeMessage}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
