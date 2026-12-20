import React, { useEffect, useMemo, useRef, useState } from 'react';
import { formatEGP, PRODUCTS, type Product } from '../data/catalog';
import { CloseIcon, SearchIcon } from './Icons';

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

const SUGGESTIONS = ['هودي', 'باجي', 'دينيم', 'تيشيرت', 'كارغو', 'جاكيت'];

export const SearchOverlay: React.FC<SearchOverlayProps> = ({
  open,
  onClose,
  onSelectProduct,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 6);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.colorName.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q)
    );
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[130] bg-[#151919]/60 flex items-start justify-center pt-16 sm:pt-24 px-4 anim-fade"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="البحث في منتجات كسوة"
    >
      <div
        className="w-full max-w-[740px] bg-[#ECEAE7] text-[#151919] shadow-2xl anim-up overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#151919]/15">
          <SearchIcon className="w-5 h-5 text-[#565957] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن هودي، باجي جينز، تيشيرت، كارغو..."
            className="flex-1 bg-transparent text-[16px] text-[#151919] placeholder:text-[#565957]/70 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق البحث"
            className="w-8 h-8 flex items-center justify-center text-[#151919] hover:text-[#4F7FAE] cursor-pointer"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Suggestions */}
        <div className="px-5 py-3 flex items-center gap-2 flex-wrap border-b border-[#151919]/10 text-[12.5px]">
          <span className="text-[#565957] font-semibold">بحث سريع:</span>
          {SUGGESTIONS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="px-2.5 py-1 border border-[#151919]/20 hover:bg-[#151919] hover:text-[#ECEAE7] transition-colors cursor-pointer font-semibold"
            >
              {term}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="max-h-[55vh] overflow-y-auto p-5">
          {results.length === 0 ? (
            <div className="py-10 text-center text-[#565957]">
              <p className="ruqaa text-[26px] text-[#151919]">لا توجد نتائج مطابقة</p>
              <p className="mt-1 text-[13.5px]">جرّب البحث باسم آخر مثل "هودي" أو "دينيم".</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {results.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => {
                    onSelectProduct(product);
                    onClose();
                  }}
                  className="flex items-center gap-3.5 text-right p-2 hover:bg-[#E2DFDB] transition-colors cursor-pointer"
                >
                  <div className="w-16 h-16 bg-[#BFBAB6] shrink-0 overflow-hidden">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className={`garment-thumb ${product.thumbSpriteClass} !w-16 !h-16`}
                        style={{ '--tw': '64px' } as React.CSSProperties}
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[14.5px] font-bold text-[#151919] truncate">
                      {product.name}
                    </p>
                    <p className="text-[12px] text-[#565957] truncate">
                      {product.categoryLabel} · {product.colorName}
                    </p>
                    <p className="text-[13.5px] font-bold text-[#151919] tabular-nums mt-0.5">
                      {formatEGP(product.priceEGP)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
