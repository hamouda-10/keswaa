import React, { useState } from 'react';
import { ArrowLeftIcon, StarIcon } from './Icons';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
  onOpenOrders: () => void;
  ordersCount: number;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenOrders,
  ordersCount,
}) => {
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneOrEmail.trim()) return;
    setSubscribed(true);
    setPhoneOrEmail('');
  };

  return (
    <footer className="bg-[#151919] text-[#ECEAE7] pt-16 pb-10 px-5 lg:px-12 border-t border-[#ECEAE7]/10">
      <div className="max-w-[1344px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-[#ECEAE7]/12">
          {/* Brand */}
          <div className="md:col-span-4">
            <div className="flex items-center gap-3">
              <StarIcon className="w-6 h-6 text-[#4F7FAE]" />
              <span className="ruqaa text-[42px] leading-none text-[#ECEAE7]">
                كسوة
              </span>
            </div>
            <p className="mt-4 text-[14px] leading-relaxed text-[#ECEAE7]/70 max-w-[34ch]">
              دار ستريت وير مصرية مستقلّة تصنع قطعاً خاماً بخط الرقعة العربي وهوية الشارع القاهري.
            </p>
            <p className="mt-3 text-[13px] text-[#ECEAE7]/55">
              الزمالك · القاهرة · يومياً ١٢ ظ – ١٠ م
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-2">
            <h3 className="text-[13px] font-bold text-[#ECEAE7]/55 mb-4">
              الأقسام
            </h3>
            <ul className="space-y-2.5 text-[14px]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('hero')}
                  className="hover:text-[#4F7FAE] transition-colors cursor-pointer"
                >
                  الرئيسية
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('runway')}
                  className="hover:text-[#4F7FAE] transition-colors cursor-pointer"
                >
                  منصة العرض
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('drop')}
                  className="hover:text-[#4F7FAE] transition-colors cursor-pointer"
                >
                  إصدار ٠١
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shop')}
                  className="hover:text-[#4F7FAE] transition-colors cursor-pointer"
                >
                  المتجر الكامل
                </button>
              </li>
            </ul>
          </div>

          {/* Customer care */}
          <div className="md:col-span-2">
            <h3 className="text-[13px] font-bold text-[#ECEAE7]/55 mb-4">
              خدمة العملاء
            </h3>
            <ul className="space-y-2.5 text-[14px]">
              <li>
                <button
                  type="button"
                  onClick={onOpenOrders}
                  className="hover:text-[#4F7FAE] transition-colors cursor-pointer"
                >
                  طلباتي السابقة {ordersCount > 0 ? `(${ordersCount})` : ''}
                </button>
              </li>
              <li className="text-[#ECEAE7]/75">خصم ترحيبي: KISWA10</li>
              <li className="text-[#ECEAE7]/75">شحن مجاني: CAIRO</li>
              <li className="text-[#ECEAE7]/75 tabular-nums" dir="ltr">
                +20 10 0000 4412
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="md:col-span-4">
            <h3 className="text-[13px] font-bold text-[#ECEAE7]/55 mb-3">
              إشعار الإصدارات القادمة
            </h3>
            <p className="text-[13.5px] text-[#ECEAE7]/70 mb-4">
              سجّل بريدك أو رقم واتساب ليصلك إشعار قبل نزول كل إصدار محدود من كسوة.
            </p>
            {subscribed ? (
              <p className="text-[14px] font-bold text-[#4F7FAE] py-2">
                تم التسجيل بنجاح — سنبلغك قبل الإصدار القادم.
              </p>
            ) : (
              <form onSubmit={handleSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={phoneOrEmail}
                  onChange={(e) => setPhoneOrEmail(e.target.value)}
                  placeholder="البريد الإلكتروني أو رقم الموبايل"
                  className="flex-1 min-w-0 bg-transparent border border-[#ECEAE7]/25 px-3.5 py-2.5 text-[13.5px] text-[#ECEAE7] placeholder:text-[#ECEAE7]/40 focus:border-[#4F7FAE] focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-[#ECEAE7] text-[#151919] px-4 py-2.5 text-[13px] font-bold hover:bg-[#4F7FAE] hover:text-white transition-colors cursor-pointer shrink-0 inline-flex items-center gap-1.5"
                >
                  <span>اشترك</span>
                  <ArrowLeftIcon className="w-3.5 h-3" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12.5px] text-[#ECEAE7]/55">
          <p>© ٢٠٢٦ كسوة (Kiswa Cairo). جميع الحقوق محفوظة.</p>
          <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>طرق الدفع المعتمدة:</span>
            <span>فودافون كاش</span>
            <span aria-hidden="true">·</span>
            <span>إنستاباي</span>
            <span aria-hidden="true">·</span>
            <span>فوري باي</span>
            <span aria-hidden="true">·</span>
            <span>ميزة / Visa</span>
            <span aria-hidden="true">·</span>
            <span>الدفع عند الاستلام</span>
          </p>
        </div>
      </div>
    </footer>
  );
};
