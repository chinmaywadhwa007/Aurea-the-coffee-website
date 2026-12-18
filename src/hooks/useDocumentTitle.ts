import { useEffect } from 'react';

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title
      ? `${title} — AURÉA Coffee Atlas`
      : 'AURÉA — The Atlas of Coffee, Beans & Drink Combinations';
  }, [title]);
}
