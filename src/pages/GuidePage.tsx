import { BrewTimer } from '../components/BrewTimer';
import { ChapterBridge } from '../components/ChapterBridge';
import { GuideSection } from '../components/GuideSection';
import { PageHeader } from '../components/PageHeader';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function GuidePage() {
  useDocumentTitle('Brew Guide & Timer');
  return (
    <>
      <PageHeader
        sectionNum="04 — Craft Fundamentals"
        title="Roast Spectrum &"
        accent="Grind Guide"
        description="Follow the watch-bezel brew timer with live stage chimes, explore roast chemistry, and match six precision grind sizes to every vessel."
        breadcrumb="Brew Guide"
      />
      <section className="pt-12 sm:pt-14">
        <div className="mx-auto w-[min(100%-32px,1240px)] sm:w-[min(100%-48px,1240px)]">
          <BrewTimer />
        </div>
      </section>
      <GuideSection hideHeader />
      <ChapterBridge
        prev={{ to: '/pairings', label: 'Previous Chapter', title: '03 · Combinations & Pairing Lab' }}
        next={{ to: '/discover', label: 'Next Chapter', title: '05 · Coffee Concierge Quiz' }}
      />
    </>
  );
}
