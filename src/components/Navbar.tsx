import React, { useState } from 'react';
import { BagIcon, CloseIcon, SearchIcon } from './Icons';

interface NavbarProps {
  scrolled: boolean;
  cartCount: number;
  onNavigate: (sectionId: string) => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { id: 'shop', label: 'المتجر' },
  { id: 'runway', label: 'المنصة' },
  { id: 'drop', label: 'إصدار ٠١' },
  { id: 'campaign', label: 'الحملة' },
];

export const Navbar: React.FC<NavbarProps> = ({
  scrolled,
  cartCount,
  onNavigate,
  onOpenSearch,
  onOpenCart,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLink = (id: string) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header className={`site-nav ${scrolled ? 'scrolled' : ''}`}>
        {/* Zone 1: Brand wordmark in professional Ruq'ah calligraphy */}
        <button
          type="button"
          onClick={() => handleLink('hero')}
          className="ruqaa text-[26px] md:text-[31px] leading-none text-[#151919] py-1 cursor-pointer whitespace-nowrap shrink-0 hover:text-[#4F7FAE] transition-colors"
          aria-label="العودة إلى الرئيسية — كسوة"
        >
          كسوة
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          className="hidden md:flex items-center gap-8 lg:gap-10"
          aria-label="التنقل الرئيسي"
        >
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleLink(link.id)}
              className="text-[14px] lg:text-[15px] font-semibold text-[#151919] hover:text-[#4F7FAE] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 relative after:content-[''] after:absolute after:bottom-0 after:right-0 after:w-0 after:h-[1.5px] after:bg-[#4F7FAE] hover:after:w-full after:transition-all after:duration-200"
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Search & Bag actions */}
        <div className="flex items-center gap-4 md:gap-7 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex items-center justify-center w-9 h-9 text-[#151919] hover:text-[#4F7FAE] transition-colors cursor-pointer"
            aria-label="بحث في المنتجات"
          >
            <SearchIcon className="w-[21px] h-[21px] md:w-[24px] md:h-[24px]" />
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="flex items-center gap-2 text-[#151919] hover:text-[#4F7FAE] transition-colors cursor-pointer whitespace-nowrap shrink-0 py-1"
            aria-label={`سلة التسوق (${cartCount} قطع)`}
          >
            <BagIcon className="w-[21px] h-[22px] md:w-[24px] md:h-[25px]" />
            <span className="text-[14px] md:text-[15px] font-bold tabular-nums tracking-wider">
              ({cartCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden flex flex-col items-center justify-center gap-1.5 w-9 h-9 text-[#151919] cursor-pointer"
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <CloseIcon className="w-5 h-5" />
            ) : (
              <>
                <span className="block w-5 h-[2px] bg-[#151919]" />
                <span className="block w-5 h-[2px] bg-[#151919]" />
              </>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Sheet */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 top-[60px] z-[75] bg-[#151919]/45 md:hidden anim-fade"
          onClick={() => setMobileMenuOpen(false)}
        >
          <nav
            className="bg-[#ECEAE7] border-b border-[#151919]/15 px-6 py-6 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
            aria-label="قائمة الجوال"
          >
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLink(link.id)}
                className="ruqaa text-right text-[28px] text-[#151919] hover:text-[#4F7FAE] py-1.5 border-b border-[#151919]/10 cursor-pointer"
              >
                {link.label}
              </button>
            ))}
          </nav>
        </div>
      )}
    </>
  );
};
