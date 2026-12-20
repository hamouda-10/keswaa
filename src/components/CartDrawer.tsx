import React, { useEffect, useState } from 'react';
import {
  formatEGP,
  FREE_SHIPPING_THRESHOLD,
  getProductById,
  PROMO_CODES,
  type CartItem,
} from '../data/catalog';
import { ArrowLeftIcon, CloseIcon } from './Icons';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  promoCode: string | null;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onApplyPromo: (code: string | null) => void;
  onCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  promoCode,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onApplyPromo,
  onCheckout,
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const detailed = items
    .map((item) => {
      const product = getProductById(item.productId);
      return product ? { ...item, product } : null;
    })
    .filter(Boolean) as Array<CartItem & { product: NonNullable<ReturnType<typeof getProductById>> }>;

  const subtotal = detailed.reduce((sum, i) => sum + i.product.priceEGP * i.quantity, 0);
  const promo = promoCode ? PROMO_CODES[promoCode] : undefined;
  const discount =
    promo && promo.type === 'percent' ? Math.round((subtotal * promo.value) / 100) : 0;
  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shipProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) return;
    if (PROMO_CODES[cleaned]) {
      onApplyPromo(cleaned);
      setPromoError('');
      setPromoInput('');
    } else {
      setPromoError('كود الخصم غير صحيح. جرّب KISWA10 أو CAIRO');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[125] bg-[#151919]/55 flex justify-end anim-fade"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="سلة التسوق"
    >
      {/* In RTL, justify-end places the drawer on the left side cleanly */}
      <aside
        className="w-full max-w-[440px] h-full bg-[#ECEAE7] text-[#151919] flex flex-col anim-drawer-rtl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#151919]/12 flex items-center justify-between">
          <div className="flex items-baseline gap-2.5">
            <h2 className="ruqaa text-[30px] leading-none">سلة التسوق</h2>
            <span className="text-[13px] font-bold text-[#565957] tabular-nums">
              ({detailed.reduce((s, i) => s + i.quantity, 0)})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق السلة"
            className="w-9 h-9 flex items-center justify-center hover:text-[#4F7FAE] cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping progress */}
        {detailed.length > 0 && (
          <div className="px-6 py-3 bg-[#E3E0DC] border-b border-[#151919]/10">
            <p className="text-[12.5px] font-semibold text-[#151919]">
              {remainingForFreeShip === 0 || promo?.type === 'shipping' ? (
                <span>تم تفعيل الشحن المجاني لطلبك داخل مصر.</span>
              ) : (
                <span className="tabular-nums">
                  أضف منتجات بقيمة {formatEGP(remainingForFreeShip)} للحصول على شحن مجاني
                </span>
              )}
            </p>
            <div className="mt-2 h-1.5 bg-[#C8C3BD] overflow-hidden">
              <div
                className="h-full bg-[#4F7FAE] transition-all duration-300"
                style={{ width: `${promo?.type === 'shipping' ? 100 : shipProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {detailed.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <p className="ruqaa text-[32px] text-[#151919]">السلة فارغة حالياً</p>
              <p className="mt-2 text-[14px] text-[#565957] max-w-[26ch]">
                تصفح تشكيلة إصدار ٠١ وأضف قطعك المفضلة بالمقاس المناسب.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="btn-cut w-[200px] h-[48px] px-5 mt-6 text-[14px] font-bold"
              >
                <span className="btn-lbl">متابعة التسوق</span>
                <ArrowLeftIcon className="w-4 h-3.5" />
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#151919]/12">
              {detailed.map(({ key, product, size, quantity }) => (
                <li key={key} className="py-4 first:pt-0 flex gap-4">
                  <div className="w-[74px] h-[74px] bg-[#BFBAB6] shrink-0 overflow-hidden">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className={`garment-thumb ${product.thumbSpriteClass} !w-[74px] !h-[74px]`}
                        style={{ '--tw': '74px' } as React.CSSProperties}
                      />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[14.5px] font-bold text-[#151919] leading-snug">
                          {product.name}
                        </p>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(key)}
                          aria-label={`حذف ${product.name}`}
                          className="text-[#565957] hover:text-[#151919] cursor-pointer p-0.5"
                        >
                          <CloseIcon className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[12px] text-[#565957] mt-0.5">
                        {product.colorName} · المقاس {size}
                      </p>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#151919]/25">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(key, -1)}
                          aria-label="تقليل"
                          className="w-7 h-7 text-[15px] font-bold hover:bg-[#151919]/10 cursor-pointer"
                        >
                          −
                        </button>
                        <span className="w-7 text-center text-[13px] font-bold tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(key, 1)}
                          aria-label="زيادة"
                          className="w-7 h-7 text-[15px] font-bold hover:bg-[#151919]/10 cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-[14.5px] font-bold text-[#151919] tabular-nums">
                        {formatEGP(product.priceEGP * quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Summary */}
        {detailed.length > 0 && (
          <div className="px-6 py-5 border-t border-[#151919]/15 bg-[#E6E3DF]">
            {/* Promo Code */}
            {promo ? (
              <div className="flex items-center justify-between py-2 px-3 bg-[#ECEAE7] border border-[#4F7FAE]/40 text-[12.5px] mb-4">
                <span className="font-bold text-[#151919]">
                  تم تطبيق {promoCode} — {promo.label}
                </span>
                <button
                  type="button"
                  onClick={() => onApplyPromo(null)}
                  className="text-[#565957] hover:text-[#151919] font-bold cursor-pointer"
                >
                  إزالة
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyPromo} className="mb-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value);
                      setPromoError('');
                    }}
                    placeholder="كود الخصم (مثال: KISWA10)"
                    className="flex-1 min-w-0 bg-[#ECEAE7] border border-[#151919]/20 px-3 py-2 text-[13px] focus:border-[#4F7FAE] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 border border-[#151919] text-[12.5px] font-bold hover:bg-[#151919] hover:text-[#ECEAE7] transition-colors cursor-pointer shrink-0"
                  >
                    تطبيق
                  </button>
                </div>
                {promoError && (
                  <p className="mt-1.5 text-[11.5px] text-red-700 font-semibold">
                    {promoError}
                  </p>
                )}
              </form>
            )}

            <div className="space-y-1.5 text-[14px]">
              <div className="flex justify-between">
                <span className="text-[#565957]">المجموع الفرعي</span>
                <span className="font-bold tabular-nums">{formatEGP(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#4F7FAE]">
                  <span>الخصم ({promoCode})</span>
                  <span className="font-bold tabular-nums">− {formatEGP(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[12.5px] text-[#565957]">
                <span>الشحن</span>
                <span>يُحسب حسب المحافظة عند الدفع</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="btn-cut w-full h-[54px] px-6 mt-5 text-[15px] font-bold"
            >
              <span className="btn-lbl tabular-nums">
                إتمام الطلب — {formatEGP(subtotal - discount)}
              </span>
              <ArrowLeftIcon className="w-5 h-4" />
            </button>

            <p className="mt-2.5 text-center text-[11.5px] text-[#565957]">
              فودافون كاش · إنستاباي · فوري · ميزة/Visa · الدفع عند الاستلام
            </p>
          </div>
        )}
      </aside>
    </div>
  );
};
