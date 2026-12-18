interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  hideSubtitleOnMobile?: boolean;
}

export function BrandLogo({
  size = 'md',
  showWordmark = true,
  hideSubtitleOnMobile = false,
}: BrandLogoProps) {
  const markClass =
    size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-16 w-16' : 'h-11 w-11';
  const wordClass =
    size === 'sm'
      ? 'text-[1.32rem] tracking-[0.22em]'
      : size === 'lg'
        ? 'text-[2.15rem] tracking-[0.24em]'
        : 'text-[1.45rem] tracking-[0.22em]';
  const subClass =
    size === 'lg' ? 'text-[0.68rem] tracking-[0.3em]' : 'text-[0.55rem] tracking-[0.28em]';

  return (
    <span className="inline-flex items-center gap-2.5 select-none sm:gap-3">
      <span className={`relative shrink-0 ${markClass}`}>
        <img
          src="/assets/aurea-mark.png"
          alt="AURÉA Atlas of Coffee emblem"
          className="brand-mark-light h-full w-full object-contain"
          draggable={false}
        />
        <img
          src="/assets/aurea-mark-light.png"
          alt="AURÉA Atlas of Coffee emblem"
          className="brand-mark-dark h-full w-full object-contain"
          draggable={false}
        />
      </span>

      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className={`font-serif font-semibold text-ink ${wordClass}`}>AURÉA</span>
          <span
            className={`mt-1.5 uppercase text-gold-deep ${subClass} ${
              hideSubtitleOnMobile ? 'hidden sm:block' : 'block'
            }`}
          >
            Atlas of Coffee
          </span>
        </span>
      )}
    </span>
  );
}
