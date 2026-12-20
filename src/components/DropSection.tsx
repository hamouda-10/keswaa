import React from 'react';
import { formatEGP, PRODUCTS, type Product } from '../data/catalog';
import { ArrowLeftIcon } from './Icons';

interface DropSectionProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  trackRef: React.RefObject<HTMLDivElement | null>;
  fillRef: React.RefObject<HTMLDivElement | null>;
  onOpenProduct: (product: Product) => void;
  onQuickAdd: (product: Product, size: string) => void;
  onNavigateShop: () => void;
}

const DROP_PRODUCTS = PRODUCTS.filter((p) => p.isDrop01);

export const DropSection: React.FC<DropSectionProps> = ({
  sectionRef,
  trackRef,
  fillRef,
  onOpenProduct,
  onQuickAdd,
  onNavigateShop,
}) => {
  const handleMobileScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (window.innerWidth >= 960 && window.innerHeight >= 580) return;
    const el = e.currentTarget;
    const max = Math.max(1, el.scrollWidth - el.clientWidth);
    const p = Math.min(1, Math.max(0, Math.abs(el.scrollLeft) / max));
    if (fillRef.current) {
      fillRef.current.style.transform = `scaleX(${0.375 + 0.625 * p})`;
    }
  };

  return (
    <section
      id="drop"
      ref={sectionRef}
      className="relative bg-[#151919] text-[#ECEAE7] lg:min-h-screen"
    >
      <div className="lg:sticky lg:top-0 lg:h-screen lg:overflow-hidden flex flex-col justify-center py-20 lg:py-0">
        <div className="w-full max-w-[1440px] mx-auto px-5 lg:px-12">
          {/* Header Row */}
          <div className="flex items-end justify-between gap-4 mb-10 lg:mb-12">
            <div>
              <h2 className="ruqaa text-[46px] sm:text-[58px] lg:text-[74px] leading-[0.9] text-[#ECEAE7]">
                إصدار ٠١
              </h2>
            </div>

            <button
              type="button"
              onClick={onNavigateShop}
              className="flex items-center gap-2.5 text-[14px] lg:text-[16px] font-bold text-[#ECEAE7] hover:text-[#4F7FAE] transition-colors cursor-pointer whitespace-nowrap pb-2"
            >
              <span>تصفح كل المنتجات</span>
              <ArrowLeftIcon className="w-4 h-3.5" />
            </button>
          </div>

          {/* Horizontal Product Track */}
          <div
            ref={trackRef}
            onScroll={handleMobileScroll}
            dir="ltr"
            className="flex gap-4 lg:gap-5 overflow-x-auto lg:overflow-visible no-scrollbar snap-x snap-mandatory lg:snap-none pb-2 lg:pb-0 will-change-transform"
          >
            {DROP_PRODUCTS.map((product) => (
              <article
                key={product.id}
                dir="rtl"
                className="group shrink-0 w-[280px] sm:w-[330px] lg:w-[420px] snap-start flex flex-col"
              >
                <div
                  onClick={() => onOpenProduct(product)}
                  className="drop-card-frame relative w-full aspect-[438/273] bg-[#BFBAB6] overflow-hidden cursor-pointer"
                >
                  <div
                    className={`drop-card-img ${product.dropSpriteClass} w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.035]`}
                    role="img"
                    aria-label={product.name}
                  />
                  {/* Quick add bar on hover (desktop) */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="hidden lg:flex items-center justify-between gap-2 absolute inset-x-0 bottom-0 px-3 py-2.5 bg-[#151919]/92 translate-y-full group-hover:translate-y-0 transition-transform duration-200"
                  >
                    <span className="text-[11px] font-semibold text-[#ECEAE7]/80">
                      إضافة سريعة:
                    </span>
                    <div dir="ltr" className="flex items-center gap-1">
                      {['S', 'M', 'L', 'XL'].map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => onQuickAdd(product, sz)}
                          className="w-8 h-7 text-[11px] font-bold text-[#ECEAE7] border border-[#ECEAE7]/30 hover:bg-[#4F7FAE] hover:border-[#4F7FAE] transition-colors cursor-pointer"
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 px-1 flex flex-col flex-1">
                  <div className="flex items-center gap-2 text-[12px] font-semibold text-[#ECEAE7]/75">
                    <span className="inline-block w-2.5 h-2.5 bg-[#4F7FAE]" aria-hidden="true" />
                    <span>{product.dropIndex}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenProduct(product)}
                    className="text-right text-[21px] lg:text-[24px] font-bold text-[#ECEAE7] hover:text-[#4F7FAE] transition-colors mt-1.5 cursor-pointer"
                  >
                    {product.name}
                  </button>

                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-[15px] lg:text-[17px] font-bold text-[#ECEAE7]/90 tabular-nums">
                      {formatEGP(product.priceEGP)}
                    </span>
                    <span className="text-[12px] text-[#ECEAE7]/55">
                      {product.colorName}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Progress Line */}
          <div className="mt-10 lg:mt-14 w-full h-[4px] bg-[#3A3F3F] overflow-hidden">
            <div
              ref={fillRef}
              className="w-full h-full bg-[#4F7FAE] origin-right will-change-transform"
              style={{ transform: 'scaleX(0.375)' }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
