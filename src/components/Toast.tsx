import { AnimatePresence, motion } from 'motion/react';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 14 }}
          transition={{ duration: 0.25 }}
          className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 whitespace-nowrap rounded-full border border-gold bg-ink px-5 py-3 text-[0.81rem] tracking-[0.03em] text-alabaster shadow-[0_14px_34px_rgba(30,27,24,0.22)]"
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
