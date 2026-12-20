import React, { useState } from 'react';
import { getProductById, type Product } from '../data/catalog';
import { ArrowLeftIcon, CloseIcon, StarIcon } from './Icons';

interface CampaignSectionProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  line1Ref: React.RefObject<HTMLSpanElement | null>;
  line2Ref: React.RefObject<HTMLSpanElement | null>;
  onOpenProduct: (product: Product) => void;
  onNavigateShop: () => void;
}

export const CampaignSection: React.FC<CampaignSectionProps> = ({
  sectionRef,
  line1Ref,
  line2Ref,
  onOpenProduct,
  onNavigateShop,
}) => {
  const [hotspotOpen, setHotspotOpen] = useState(true);
  const [zoomed, setZoomed] = useState(false);

  const featuredTee = getProductById('boxy-tee');

  return (
    <section
      id="campaign"
      ref={sectionRef}
      className="campaign-section relative bg-[#151919] text-[#ECEAE7] -mt-[1px] py-20 lg:py-24 px-5 lg:px-12 overflow-hidden"
    >
      <div className="w-full max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Copy Block (comes first on mobile, right side in RTL desktop) */}
        <div className="lg:col-span-6 order-1 flex flex-col items-start">
          <div className="flex items-center gap-3 text-[13px] lg:text-[15px] font-bold text-[#ECEAE7]/85">
            <span className="inline-block w-3 h-3 bg-[#4F7FAE]" aria-hidden="true" />
            <span>حملة ٠٢ · وسط البلد</span>
          </div>

          <h2 className="ruqaa mt-6 lg:mt-8 text-[#ECEAE7] leading-[1.02] overflow-visible">
            <span
              ref={line1Ref}
              className="block text-[clamp(48px,8vw,86px)] will-change-transform"
            >
              كسوة على
            </span>
            <span
              ref={line2Ref}
              className="block text-[clamp(56px,9.5vw,106px)] text-[#ECEAE7] will-change-transform"
            >
              الأسفلت.
            </span>
          </h2>

          <p className="mt-6 max-w-[44ch] text-[15px] lg:text-[16px] leading-[1.75] text-[#ECEAE7]/75">
            خامات قطنية مصرية ثقيلة وجينز مغسول صُمّمت لتتحمّل إيقاع الشارع وحركة المدينة طوال اليوم، بدون زخرفة زائدة وبقصّة تمنحك حضوراً واضحاً.
          </p>

          <button
            type="button"
            onClick={onNavigateShop}
            className="btn-cut btn-cut-light w-[220px] h-[56px] lg:w-[244px] lg:h-[60px] px-6 mt-8 text-[15px] font-bold"
          >
            <span className="btn-lbl">تسوّق الحملة</span>
            <ArrowLeftIcon className="w-5 h-4" />
          </button>
        </div>

        {/* Poster Block (Left side in RTL desktop) */}
        <div className="lg:col-span-6 order-2 flex justify-center lg:justify-end">
          <div
            className={`relative w-full max-w-[530px] aspect-square bg-[#2A2D2D] overflow-hidden ${
              zoomed ? 'poster-zoomed' : ''
            }`}
          >
            <div
              className="poster-img"
              role="img"
              aria-label="حملة كسوة ٠٢: متزلج يعبر ممر المشاة وسط حركة المدينة"
            />
            {/* Measured subtle scrim for bottom wordmark legibility */}
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/55 via-black/15 to-transparent pointer-events-none" />

            {/* Accent Star */}
            <StarIcon className="absolute top-[4%] left-[4%] w-[8%] h-[8%] text-[#4F7FAE] pointer-events-none" />

            {/* Close / Toggle Hotspot & Zoom Chip */}
            <button
              type="button"
              onClick={() => {
                if (hotspotOpen) {
                  setHotspotOpen(false);
                  setZoomed(true);
                } else {
                  setHotspotOpen(true);
                  setZoomed(false);
                }
              }}
              aria-label={hotspotOpen ? 'إخفاء العلامة وتكبير الصورة' : 'إظهار علامة المنتج'}
              className="absolute top-[4%] right-[4%] w-8 h-8 bg-[#F4F3F1] text-[#151919] flex items-center justify-center hover:bg-[#4F7FAE] hover:text-white transition-colors cursor-pointer"
            >
              <CloseIcon
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  hotspotOpen ? '' : 'rotate-45'
                }`}
              />
            </button>

            {/* Interactive Chest Hotspot Box */}
            {hotspotOpen && featuredTee && (
              <button
                type="button"
                onClick={() => onOpenProduct(featuredTee)}
                className="group absolute left-[36%] top-[35%] w-[25%] h-[16%] border-[1.5px] border-[#4F7FAE] bg-[#4F7FAE]/10 hover:bg-[#4F7FAE]/25 transition-colors cursor-pointer"
                aria-label="تسوّق تيشيرت بوكسي ثقيل"
              >
                <span className="absolute left-full -top-[18%] ml-2 bg-[#4F7FAE] text-white text-[11px] sm:text-[13px] font-bold px-2.5 py-1 whitespace-nowrap shadow-sm group-hover:bg-[#151919] transition-colors">
                  تيشيرت بوكسي
                </span>
              </button>
            )}

            {/* Poster Wordmark in Ruq'ah */}
            <div className="ruqaa absolute inset-x-0 bottom-[5%] text-center text-[44px] sm:text-[56px] leading-none text-[#EFEDEA] pointer-events-none select-none">
              كسوة
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
