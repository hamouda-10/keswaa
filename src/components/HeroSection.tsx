import React from 'react';
import { ArrowLeftIcon, StarIcon } from './Icons';

interface HeroSectionProps {
  headlineRef: React.RefObject<HTMLHeadingElement | null>;
  line1Ref: React.RefObject<HTMLSpanElement | null>;
  line2Ref: React.RefObject<HTMLSpanElement | null>;
  onNavigate: (sectionId: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  headlineRef,
  line1Ref,
  line2Ref,
  onNavigate,
}) => {
  return (
    <section id="hero" className="hero-section w-full">
      <div className="hero-stage w-full h-full min-h-[max(100svh,580px)] relative px-5 pt-[84px] pb-8 lg:p-0">
        {/* UI Controls Block — right side in RTL */}
        <div
          className="relative z-10 flex flex-col items-start max-w-[260px] lg:absolute lg:right-[calc(48*var(--u))] lg:top-[calc(285*var(--u))] lg:w-[calc(270*var(--u))]"
        >
          <div className="flex items-center gap-3 mb-3">
            <StarIcon className="w-7 h-7 lg:w-[calc(32*var(--u))] lg:h-[calc(32*var(--u))] text-[#4F7FAE] shrink-0" />
            <span className="text-[13px] lg:text-[max(12px,calc(15.5*var(--u)))] font-bold text-[#151919]">
              إصدار ٠١ · القاهرة
            </span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('drop')}
            className="btn-cut w-[205px] h-[50px] lg:w-[calc(244*var(--u))] lg:h-[calc(60*var(--u))] px-5 lg:px-[calc(24*var(--u))] mt-3 text-[13.5px] lg:text-[max(12px,calc(15*var(--u)))] font-bold"
          >
            <span className="btn-lbl">تسوّق التشكيلة</span>
            <ArrowLeftIcon className="w-5 h-4 lg:w-[calc(22*var(--u))] lg:h-[calc(18*var(--u))]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('runway')}
            className="btn-cut btn-cut-outline w-[205px] h-[50px] lg:w-[calc(244*var(--u))] lg:h-[calc(60*var(--u))] mt-4 lg:mt-[calc(22*var(--u))] text-[13.5px] lg:text-[max(12px,calc(15*var(--u)))] font-bold"
          >
            <span className="btn-inner">
              <span className="btn-lbl">منصة العرض</span>
              <ArrowLeftIcon className="w-5 h-4 lg:w-[calc(22*var(--u))] lg:h-[calc(18*var(--u))]" />
            </span>
          </button>
        </div>

        {/* Transparent Skater Cut-out walking through the blended Ruq'ah headline */}
        <div
          className="hero-skater absolute z-[2] left-1/2 -translate-x-1/2 bottom-[95px] w-[min(92vw,420px)] h-[min(56svh,520px)] lg:left-[calc(386*var(--u))] lg:translate-x-0 lg:top-[calc(66*var(--u))] lg:bottom-auto lg:w-[calc(672*var(--u))] lg:h-[calc(840*var(--u))] pointer-events-none"
          role="img"
          aria-label="متزلج يرتدي تيشيرت رمادي واسع وبنطلون باجي جينز من تشكيلة كسوة"
        />

        {/* Monumental Ruq'ah Headline with mix-blend-mode: difference */}
        <h1
          ref={headlineRef}
          className="hero-headline-blend ruqaa absolute z-[3] inset-x-0 bottom-[22px] lg:inset-0 flex flex-col items-center justify-end lg:block text-center select-none will-change-transform"
        >
          <span
            ref={line1Ref}
            className="hero-ln-1 block lg:absolute lg:right-[calc(30*var(--u))] lg:top-[calc(685*var(--u))] text-[clamp(48px,13vw,92px)] lg:text-[calc(152*var(--u))] leading-[0.95] will-change-transform whitespace-nowrap"
          >
            <span className="hero-sc hero-sc-1 inline-block origin-[50%_25%]">
              شوارع المدينة
            </span>
          </span>

          <span
            ref={line2Ref}
            className="hero-ln-2 block lg:absolute lg:left-[calc(34*var(--u))] lg:top-[calc(685*var(--u))] text-[clamp(52px,14vw,98px)] lg:text-[calc(162*var(--u))] leading-[0.95] will-change-transform whitespace-nowrap"
          >
            <span className="hero-sc hero-sc-2 inline-block origin-[50%_25%]">
              على ذوقك
              <span className="hero-dot inline-block origin-center">.</span>
            </span>
          </span>
        </h1>
      </div>
    </section>
  );
};
