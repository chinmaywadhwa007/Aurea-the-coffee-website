import { useEffect } from 'react';
import { useLocation, useOutletContext } from 'react-router';
import { ChapterBridge } from '../components/ChapterBridge';
import { EspressoTonicSection } from '../components/EspressoTonicSection';
import type { AppOutletContext } from '../components/Layout';
import { PageHeader } from '../components/PageHeader';
import { PairingLabSection } from '../components/PairingLabSection';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function PairingsPage() {
  useDocumentTitle('Pairing Lab & Espresso Tonics');
  const { lab, setLab, notify } = useOutletContext<AppOutletContext>();
  const { hash } = useLocation();

  useEffect(() => {
    if (hash === '#labSection' || hash === '#espresso-tonics') {
      const id = hash.slice(1);
      const target = document.getElementById(id);
      if (target) {
        window.setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
      }
    }
  }, [hash]);

  return (
    <>
      <PageHeader
        sectionNum="03 — The Art of Harmony"
        title="Drink Combinations &"
        accent="Pairing Lab"
        description="Compose your own signature pour across bases, beans, milks, spices, and ice—plus all 18 sparkling Espresso Tonic combinations and the food pairing matrix."
        breadcrumb="Combinations"
      />
      <PairingLabSection lab={lab} onChangeLab={setLab} onNotify={notify} hideHeader />
      <div className="pairings-band-tint pb-20">
        <div className="mx-auto w-[min(100%-32px,1240px)] sm:w-[min(100%-48px,1240px)]">
          <div className="mb-2 flex items-center justify-center gap-4" aria-hidden="true">
            <span className="gold-divider-line h-px flex-1" />
            <span className="h-[7px] w-[7px] rotate-45 border border-gold bg-alabaster" />
            <span className="gold-divider-line h-px flex-1" />
          </div>
          <EspressoTonicSection onNotify={notify} />
        </div>
      </div>
      <ChapterBridge
        prev={{ to: '/atlas', label: 'Previous Chapter', title: '02 · Coffee Atlas (21 Pours)' }}
        next={{ to: '/guide', label: 'Next Chapter', title: '04 · Brew Guide & Timer' }}
      />
    </>
  );
}
