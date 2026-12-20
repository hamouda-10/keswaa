import React, { useMemo, useState } from 'react';
import {
  CATEGORIES,
  formatEGP,
  PRODUCTS,
  type Product,
  type ProductCategory,
} from '../data/catalog';
import { ArrowLeftIcon } from './Icons';

interface ShopSectionProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  onOpenProduct: (product: Product) => void;
  onQuickAdd: (product: Product, size: string) => void;
}

type SortOption = 'featured' | 'price_asc' | 'price_desc';

export const ShopSection: React.FC<ShopSectionProps> = ({
  sectionRef,
  onOpenProduct,
  onQuickAdd,
}) => {
  const [category, setCategory] = useState<ProductCategory>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filtered = useMemo(() => {
    const list =
      category === 'all' ? [...PRODUCTS] : PRODUCTS.filter((p) => p.category === category);
    if (sortBy === 'price_asc') list.sort((a, b) => a.priceEGP - b.priceEGP);
    if (sortBy === 'price_desc') list.sort((a, b) => b.priceEGP - a.priceEGP);
    return list;
  }, [category, sortBy]);

  return (
    <section
      id="shop"
      ref={sectionRef}
      className="bg-[#ECEAE7] text-[#151919] py-20 lg:py-28 px-5 lg:px-12"
    >
      <div className="max-w-[1344px] mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#151919]/15">
          <div>
            <div className="flex items-center gap-2.5 text-[12.5px] font-bold text-[#565957] mb-2">
              <span className="inline-block w-2.5 h-2.5 bg-[#4F7FAE]" aria-hidden="true" />
              <span>التشكيلة الكاملة · أسعار بالجنيه المصري</span>
            </div>
            <h2 className="ruqaa text-[44px] lg:text-[62px] leading-[0.95] text-[#151919]">
              المتجر
            </h2>
          </div>

          <div className="flex items-center gap-4 text-[13.5px] text-[#565957]">
            <span className="tabular-nums font-semibold">
              {filtered.length} {filtered.length === 1 ? 'قطعة' : 'قطع'}
            </span>
            <span aria-hidden="true">·</span>
            <label className="flex items-center gap-2">
              <span className="sr-only">ترتيب المنتجات</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent border border-[#151919]/25 px-3 py-2 text-[13px] font-semibold text-[#151919] cursor-pointer hover:border-[#151919] transition-colors"
              >
                <option value="featured">الترتيب: المختارات</option>
                <option value="price_asc">السعر: من الأقل للأعلى</option>
                <option value="price_desc">السعر: من الأعلى للأقل</option>
              </select>
            </label>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar py-6"
          role="tablist"
          aria-label="تصنيفات المنتجات"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat.id)}
                className={`px-4 py-2.5 text-[13.5px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                  active
                    ? 'bg-[#151919] text-[#ECEAE7] border-[#151919]'
                    : 'bg-transparent text-[#151919]/75 border-[#151919]/20 hover:border-[#151919] hover:text-[#151919]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* 3-Column Uniform Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12 mt-2">
          {filtered.map((product) => (
            <article key={product.id} className="group flex flex-col">
              {/* Uniform #BFBAB6 Product Frame */}
              <div
                onClick={() => onOpenProduct(product)}
                className="drop-card-frame relative w-full aspect-[4/3] bg-[#BFBAB6] overflow-hidden cursor-pointer flex items-center justify-center"
              >
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                ) : (
                  <div
                    className={`drop-card-img ${product.dropSpriteClass} w-full aspect-[438/273] transition-transform duration-500 ease-out group-hover:scale-[1.04]`}
                    role="img"
                    aria-label={product.name}
                  />
                )}

                {/* Quick Add Size Strip on Hover */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute inset-x-0 bottom-0 bg-[#151919]/92 px-3 py-2.5 flex items-center justify-between gap-2 translate-y-full group-hover:translate-y-0 transition-transform duration-200"
                >
                  <span className="text-[11px] font-semibold text-[#ECEAE7]/80 whitespace-nowrap">
                    أضف سريعاً
                  </span>
                  <div dir="ltr" className="flex items-center gap-1 flex-wrap justify-end">
                    {product.sizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => onQuickAdd(product, sz)}
                        className="min-w-[28px] h-7 px-1.5 text-[11px] font-bold text-[#ECEAE7] border border-[#ECEAE7]/30 hover:bg-[#4F7FAE] hover:border-[#4F7FAE] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Unboxed Clean Product Metadata */}
              <div className="pt-4 flex flex-col flex-1">
                <div className="flex items-center justify-between text-[12px] text-[#565957]">
                  <span>
                    {product.categoryLabel} · {product.stockNote}
                  </span>
                  <span className="tabular-nums">{product.code}</span>
                </div>

                <div className="mt-1.5 flex items-baseline justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product)}
                    className="text-right text-[18px] font-bold text-[#151919] hover:text-[#4F7FAE] transition-colors cursor-pointer"
                  >
                    {product.name}
                  </button>

                  <div className="flex items-baseline gap-2 shrink-0 tabular-nums">
                    {product.compareAtEGP && (
                      <span className="text-[13px] text-[#565957] line-through">
                        {formatEGP(product.compareAtEGP)}
                      </span>
                    )}
                    <span className="text-[16px] font-bold text-[#151919]">
                      {formatEGP(product.priceEGP)}
                    </span>
                  </div>
                </div>

                <div className="mt-1 flex items-center justify-between text-[13px] text-[#565957]">
                  <span>{product.subtitle}</span>
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product)}
                    className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#151919] hover:text-[#4F7FAE] transition-colors cursor-pointer"
                  >
                    <span>التفاصيل</span>
                    <ArrowLeftIcon className="w-3.5 h-3" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Store Service & Local Payment Strip */}
        <div className="mt-20 pt-10 border-t border-[#151919]/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="ruqaa text-[24px] text-[#151919]">دفع مصري مرن</p>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#565957]">
              فودافون كاش، إنستاباي، فوري باي، بطاقات ميزة وفيزا، أو الدفع كاش عند الاستلام.
            </p>
          </div>
          <div>
            <p className="ruqaa text-[24px] text-[#151919]">توصيل لكل مصر</p>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#565957]">
              شحن سريع لـ ٢٧ محافظة. توصيل خلال ٢٤–٤٨ ساعة داخل القاهرة والجيزة ومجاني فوق ٢,٥٠٠ ج.م.
            </p>
          </div>
          <div>
            <p className="ruqaa text-[24px] text-[#151919]">عاين قبل الدفع</p>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#565957]">
              مع طلبات الدفع عند الاستلام يمكنك فحص الخامة والمقاس مع المندوب قبل إتمام السداد.
            </p>
          </div>
          <div>
            <p className="ruqaa text-[24px] text-[#151919]">استبدال خلال ١٤ يوم</p>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#565957]">
              استبدال مقاس سهل وسريع داخل مصر طالما القطعة بحالتها الأصلية.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
