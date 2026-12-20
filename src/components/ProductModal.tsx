import React, { useEffect, useState } from 'react';
import { formatEGP, type Product } from '../data/catalog';
import { ArrowLeftIcon, CloseIcon } from './Icons';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, qty: number) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [size, setSize] = useState('L');
  const [qty, setQty] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  useEffect(() => {
    if (product) {
      setSize(product.sizes.includes('L') ? 'L' : product.sizes[0]);
      setQty(1);
      setShowSizeGuide(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-[120] bg-[#151919]/65 flex items-center justify-center p-4 sm:p-6 anim-fade"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div
        className="relative w-full max-w-[960px] max-h-[90vh] overflow-y-auto bg-[#ECEAE7] text-[#151919] grid grid-cols-1 md:grid-cols-12 anim-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="absolute top-3 left-3 z-20 w-9 h-9 bg-[#ECEAE7]/90 border border-[#151919]/20 flex items-center justify-center text-[#151919] hover:bg-[#151919] hover:text-[#ECEAE7] transition-colors cursor-pointer"
        >
          <CloseIcon className="w-4 h-4" />
        </button>

        {/* Product Image Column */}
        <div className="drop-card-frame md:col-span-6 bg-[#BFBAB6] flex items-center justify-center min-h-[280px] sm:min-h-[380px] overflow-hidden">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className={`drop-card-img ${product.dropSpriteClass} w-full aspect-[438/273]`}
              role="img"
              aria-label={product.name}
            />
          )}
        </div>

        {/* Product Details Column */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col">
          <div className="flex items-center gap-2 text-[12px] font-bold text-[#565957]">
            <span className="inline-block w-2 h-2 bg-[#4F7FAE]" aria-hidden="true" />
            <span>
              {product.categoryLabel} · {product.code} · {product.stockNote}
            </span>
          </div>

          <h2 id="pdp-title" className="ruqaa text-[36px] sm:text-[42px] leading-[1.08] mt-2">
            {product.name}
          </h2>

          <div className="mt-2 flex items-baseline gap-3 tabular-nums">
            <span className="text-[22px] font-bold text-[#151919]">
              {formatEGP(product.priceEGP)}
            </span>
            {product.compareAtEGP && (
              <span className="text-[15px] text-[#565957] line-through">
                {formatEGP(product.compareAtEGP)}
              </span>
            )}
            <span className="text-[12px] text-[#565957]">شامل الضريبة</span>
          </div>

          <p className="mt-4 text-[14px] leading-[1.75] text-[#151919]/80">
            {product.description}
          </p>

          {/* Color indicator */}
          <div className="mt-5 flex items-center gap-2.5 text-[13px]">
            <span className="text-[#565957] font-semibold">اللون:</span>
            <span
              className="inline-block w-4 h-4 border border-[#151919]/25"
              style={{ backgroundColor: product.colorHex }}
              aria-hidden="true"
            />
            <span className="font-bold text-[#151919]">{product.colorName}</span>
          </div>

          {/* Size Selection */}
          <div className="mt-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[12.5px] font-bold text-[#151919]">اختر المقاس</span>
              <button
                type="button"
                onClick={() => setShowSizeGuide((v) => !v)}
                className="text-[12px] font-semibold text-[#4F7FAE] underline underline-offset-4 cursor-pointer"
              >
                {showSizeGuide ? 'إخفاء دليل المقاسات' : 'دليل المقاسات'}
              </button>
            </div>

            <div
              dir={product.sizes.length === 1 ? 'rtl' : 'ltr'}
              className={`grid gap-2 ${
                product.sizes.length === 1 ? 'grid-cols-1' : 'grid-cols-5'
              }`}
            >
              {product.sizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSize(sz)}
                  className={`size-pill h-11 text-[13.5px] font-bold ${
                    size === sz ? 'on' : ''
                  }`}
                >
                  <span>{sz}</span>
                </button>
              ))}
            </div>

            {showSizeGuide && (
              <div className="mt-3 p-3.5 bg-[#E3E0DC] border border-[#151919]/10 text-[12px]">
                <table className="w-full text-right tabular-nums">
                  <thead>
                    <tr className="border-b border-[#151919]/15 text-[#565957]">
                      <th className="pb-1.5">المقاس</th>
                      <th className="pb-1.5">الطول (سم)</th>
                      <th className="pb-1.5">الوزن (كجم)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#151919]/10">
                    <tr>
                      <td className="py-1 font-bold">XS / S</td>
                      <td className="py-1">١٦٠ – ١٧٣</td>
                      <td className="py-1">٥٥ – ٦٧</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-bold">M</td>
                      <td className="py-1">١٧٢ – ١٨٠</td>
                      <td className="py-1">٦٦ – ٧٦</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-bold">L</td>
                      <td className="py-1">١٧٨ – ١٨٦</td>
                      <td className="py-1">٧٥ – ٨٦</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-bold">XL</td>
                      <td className="py-1">١٨٤ – ١٩٤</td>
                      <td className="py-1">٨٥ – ١٠٠</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Quantity + Add to Cart */}
          <div className="mt-6 flex items-stretch gap-3">
            <div className="flex items-center border border-[#151919]/25 shrink-0">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="تقليل الكمية"
                className="w-10 h-[52px] text-[18px] font-bold hover:bg-[#151919]/10 cursor-pointer"
              >
                −
              </button>
              <span className="w-9 text-center text-[15px] font-bold tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                aria-label="زيادة الكمية"
                className="w-10 h-[52px] text-[18px] font-bold hover:bg-[#151919]/10 cursor-pointer"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onAddToCart(product, size, qty);
                onClose();
              }}
              className="btn-cut flex-1 h-[52px] px-5 text-[14.5px] font-bold"
            >
              <span className="btn-lbl tabular-nums">
                أضف للسلة — {formatEGP(product.priceEGP * qty)}
              </span>
              <ArrowLeftIcon className="w-4 h-3.5" />
            </button>
          </div>

          {/* Specifications */}
          <dl className="mt-6 pt-5 border-t border-[#151919]/12 space-y-2 text-[12.5px]">
            <div className="flex justify-between gap-4">
              <dt className="text-[#565957]">الخامة</dt>
              <dd className="font-semibold text-[#151919] text-left">{product.fabric}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#565957]">الوزن</dt>
              <dd className="font-semibold text-[#151919] text-left">{product.gsm}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#565957]">القصّة</dt>
              <dd className="font-semibold text-[#151919] text-left">{product.fit}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#565957]">التصنيع</dt>
              <dd className="font-semibold text-[#151919] text-left">{product.origin}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#565957]">العناية</dt>
              <dd className="font-semibold text-[#151919] text-left">{product.care}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
};
