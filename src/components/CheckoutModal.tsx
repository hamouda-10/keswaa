import React, { useMemo, useState } from 'react';
import {
  COD_FEE_EGP,
  formatEGP,
  FREE_SHIPPING_THRESHOLD,
  getProductById,
  GOVERNORATES,
  PAYMENT_METHODS,
  PROMO_CODES,
  type CartItem,
  type PaymentMethodId,
  type SavedOrder,
} from '../data/catalog';
import { ArrowLeftIcon, CloseIcon } from './Icons';
import { Check, Copy, CreditCard, Landmark, Smartphone, Banknote, Receipt } from 'lucide-react';

interface CheckoutModalProps {
  open: boolean;
  items: CartItem[];
  promoCode: string | null;
  onClose: () => void;
  onCompleteOrder: (order: SavedOrder) => void;
}

const WALLET_NUMBER = '01024889912';
const INSTAPAY_IPA = 'kiswa@instapay';

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  open,
  items,
  promoCode,
  onClose,
  onCompleteOrder,
}) => {
  const [step, setStep] = useState<'shipping' | 'payment' | 'done'>('shipping');

  // Shipping state
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [governorateName, setGovernorateName] = useState('القاهرة');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('vodafone_cash');
  const [walletSender, setWalletSender] = useState('');
  const [instaHandle, setInstaHandle] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  // Completed order receipt
  const [completedOrder, setCompletedOrder] = useState<SavedOrder | null>(null);

  const detailed = useMemo(
    () =>
      items
        .map((it) => {
          const p = getProductById(it.productId);
          return p ? { ...it, product: p } : null;
        })
        .filter(Boolean) as Array<
        CartItem & { product: NonNullable<ReturnType<typeof getProductById>> }
      >,
    [items]
  );

  const gov = useMemo(
    () => GOVERNORATES.find((g) => g.name === governorateName) || GOVERNORATES[0],
    [governorateName]
  );

  const subtotal = detailed.reduce((s, i) => s + i.product.priceEGP * i.quantity, 0);
  const promo = promoCode ? PROMO_CODES[promoCode] : undefined;
  const discount =
    promo && promo.type === 'percent' ? Math.round((subtotal * promo.value) / 100) : 0;
  const shipping =
    subtotal >= FREE_SHIPPING_THRESHOLD || promo?.type === 'shipping' ? 0 : gov.shippingEGP;
  const codFee = paymentMethod === 'cod' ? COD_FEE_EGP : 0;
  const total = Math.max(0, subtotal - discount) + shipping + codFee;

  if (!open) return null;

  const handleCopy = async (val: string, field: string) => {
    try {
      await navigator.clipboard.writeText(val);
    } catch {
      // ignore
    }
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 1800);
  };

  const formatCardNumber = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiry = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  };

  const detectCardBrand = (num: string) => {
    const d = num.replace(/\D/g, '');
    if (d.startsWith('507803') || d.startsWith('507808') || d.startsWith('507809') || d.startsWith('507810'))
      return 'ميزة (Meeza)';
    if (d.startsWith('4')) return 'Visa';
    if (/^(5[1-5]|2[2-7])/.test(d)) return 'Mastercard';
    return 'بطاقة بنكية';
  };

  const handleNextToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/\s|-/g, '');
    if (customerName.trim().length < 3) {
      setFormError('من فضلك أدخل الاسم بالكامل.');
      return;
    }
    if (!/^01[0125]\d{8}$/.test(cleanedPhone)) {
      setFormError('أدخل رقم موبايل مصري صحيح مكوّن من ١١ رقماً (يبدأ بـ 010/011/012/015).');
      return;
    }
    if (city.trim().length < 2 || address.trim().length < 5) {
      setFormError('من فضلك أدخل المنطقة والعنوان بالتفصيل لتسهيل التوصيل.');
      return;
    }
    setFormError('');
    setStep('payment');
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === 'vodafone_cash' && !/^01[0125]\d{8}$/.test(walletSender.replace(/\s/g, ''))) {
      setFormError('من فضلك أدخل رقم المحفظة المصرية المحوَّل منها (١١ رقم).');
      return;
    }
    if (paymentMethod === 'instapay' && instaHandle.trim().length < 3) {
      setFormError('من فضلك أدخل عنوان إنستاباي أو رقم المرجع للتحويل.');
      return;
    }
    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 16 || cardExpiry.length < 5 || cardCvv.length < 3 || cardName.trim().length < 2) {
        setFormError('يرجى إكمال بيانات البطاقة البنكية بشكل صحيح.');
        return;
      }
    }

    setFormError('');
    setProcessing(true);

    window.setTimeout(() => {
      const orderNum = `KSW-${Math.floor(1000 + Math.random() * 9000)}`;
      const fawryCode =
        paymentMethod === 'fawry'
          ? `98${Math.floor(10000000 + Math.random() * 89999999)}`
          : undefined;
      const pmMeta = PAYMENT_METHODS.find((m) => m.id === paymentMethod)!;

      const order: SavedOrder = {
        orderNumber: orderNum,
        createdAt: new Date().toLocaleDateString('ar-EG', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
        customerName: customerName.trim(),
        phone: phone.trim(),
        governorate: governorateName,
        city: city.trim(),
        address: address.trim(),
        paymentMethod,
        paymentLabel: pmMeta.title,
        paymentRef:
          paymentMethod === 'vodafone_cash'
            ? walletSender.trim()
            : paymentMethod === 'instapay'
              ? instaHandle.trim()
              : paymentMethod === 'card'
                ? `${detectCardBrand(cardNumber)} •••• ${cardNumber.replace(/\D/g, '').slice(-4)}`
                : undefined,
        fawryCode,
        items: detailed.map((i) => ({
          name: i.product.name,
          size: i.size,
          quantity: i.quantity,
          unitPriceEGP: i.product.priceEGP,
          colorName: i.product.colorName,
        })),
        subtotalEGP: subtotal,
        discountEGP: discount,
        shippingEGP: shipping,
        codFeeEGP: codFee,
        totalEGP: total,
        eta: gov.eta,
      };

      setCompletedOrder(order);
      onCompleteOrder(order);
      setProcessing(false);
      setStep('done');
    }, 650);
  };

  const resetAndClose = () => {
    setStep('shipping');
    setFormError('');
    setCompletedOrder(null);
    onClose();
  };

  const renderPaymentIcon = (id: PaymentMethodId) => {
    switch (id) {
      case 'vodafone_cash':
        return <Smartphone className="w-5 h-5" />;
      case 'instapay':
        return <Landmark className="w-5 h-5" />;
      case 'card':
        return <CreditCard className="w-5 h-5" />;
      case 'fawry':
        return <Receipt className="w-5 h-5" />;
      case 'cod':
        return <Banknote className="w-5 h-5" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-[140] bg-[#151919]/70 flex items-center justify-center p-3 sm:p-6 anim-fade"
      onClick={step === 'done' ? resetAndClose : onClose}
      role="dialog"
      aria-modal="true"
      aria-label="إتمام الطلب والدفع"
    >
      <div
        className="relative w-full max-w-[920px] max-h-[92vh] overflow-y-auto bg-[#ECEAE7] text-[#151919] anim-up shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 bg-[#ECEAE7] px-6 py-4 border-b border-[#151919]/15 flex items-center justify-between">
          <div>
            <h2 className="ruqaa text-[28px] sm:text-[32px] leading-none">
              {step === 'done' ? 'تم تأكيد طلبك' : 'إتمام الطلب والدفع'}
            </h2>
            {step !== 'done' && (
              <div className="mt-2 flex items-center gap-3 text-[12px] font-bold">
                <span className={step === 'shipping' ? 'text-[#4F7FAE]' : 'text-[#565957]'}>
                  ١. بيانات التوصيل
                </span>
                <span className="text-[#151919]/30">/</span>
                <span className={step === 'payment' ? 'text-[#4F7FAE]' : 'text-[#565957]'}>
                  ٢. طريقة الدفع (ج.م)
                </span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={step === 'done' ? resetAndClose : onClose}
            aria-label="إغلاق"
            className="w-9 h-9 flex items-center justify-center hover:text-[#4F7FAE] cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Step 3: Confirmation Receipt */}
        {step === 'done' && completedOrder ? (
          <div className="p-6 sm:p-10 max-w-[640px] mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-10 h-10 bg-[#4F7FAE] text-white flex items-center justify-center shrink-0">
                <Check className="w-5 h-5" />
              </span>
              <div>
                <p className="text-[13px] font-bold text-[#565957]">
                  شكراً لطلبك من كسوة يا {completedOrder.customerName}
                </p>
                <p className="text-[18px] font-bold text-[#151919] tabular-nums" dir="ltr">
                  #{completedOrder.orderNumber}
                </p>
              </div>
            </div>

            {completedOrder.fawryCode && (
              <div className="my-5 p-4 bg-[#151919] text-[#ECEAE7]">
                <p className="text-[12.5px] text-[#ECEAE7]/75">
                  كود دفع فوري (صالح لمدة ٤٨ ساعة في أي منفذ فوري):
                </p>
                <div className="mt-2 flex items-center justify-between gap-4">
                  <span
                    className="text-[26px] font-bold tracking-widest tabular-nums text-[#4F7FAE]"
                    dir="ltr"
                  >
                    {completedOrder.fawryCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(completedOrder.fawryCode!, 'fawry')}
                    className="px-3 py-1.5 border border-[#ECEAE7]/30 text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#ECEAE7] hover:text-[#151919] transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedField === 'fawry' ? 'تم النسخ' : 'نسخ'}</span>
                  </button>
                </div>
              </div>
            )}

            <div className="border-t border-b border-[#151919]/15 py-5 space-y-2.5 text-[14px]">
              <div className="flex justify-between">
                <span className="text-[#565957]">الموعد المتوقع للتوصيل</span>
                <span className="font-bold">{completedOrder.eta}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#565957]">عنوان التوصيل</span>
                <span className="font-semibold text-left">
                  {completedOrder.governorate} · {completedOrder.city}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#565957]">طريقة الدفع</span>
                <span className="font-bold">{completedOrder.paymentLabel}</span>
              </div>
              {completedOrder.paymentRef && (
                <div className="flex justify-between">
                  <span className="text-[#565957]">مرجع الدفع</span>
                  <span className="font-semibold tabular-nums" dir="ltr">
                    {completedOrder.paymentRef}
                  </span>
                </div>
              )}
            </div>

            <div className="py-5 space-y-2 text-[13.5px]">
              {completedOrder.items.map((it, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>
                    {it.name} ({it.size}) × {it.quantity}
                  </span>
                  <span className="font-bold tabular-nums">
                    {formatEGP(it.unitPriceEGP * it.quantity)}
                  </span>
                </div>
              ))}
              <div className="pt-3 mt-3 border-t border-[#151919]/15 flex justify-between text-[17px] font-bold">
                <span>الإجمالي النهائي</span>
                <span className="tabular-nums">{formatEGP(completedOrder.totalEGP)}</span>
              </div>
            </div>

            <p className="text-[12.5px] text-[#565957] leading-relaxed">
              هذا الإيصال محفوظ في "طلباتي السابقة" أسفل الموقع. سنتواصل معك عبر واتساب على الرقم{' '}
              <span className="font-bold tabular-nums" dir="ltr">
                {completedOrder.phone}
              </span>{' '}
              لتأكيد موعد الشحن.
            </p>

            <button
              type="button"
              onClick={resetAndClose}
              className="btn-cut w-full h-[52px] px-6 mt-6 text-[15px] font-bold"
            >
              <span className="btn-lbl">العودة للمتجر</span>
              <ArrowLeftIcon className="w-4 h-3.5" />
            </button>
          </div>
        ) : (
          /* Steps 1 & 2 Grid with live Order Summary */
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Form Column */}
            <div className="lg:col-span-7 p-6 sm:p-8">
              {step === 'shipping' ? (
                <form onSubmit={handleNextToPayment} className="space-y-4">
                  <div>
                    <label className="block text-[12.5px] font-bold mb-1.5">
                      الاسم بالكامل
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="مثال: أحمد محمد حسن"
                      className="w-full bg-white border border-[#151919]/20 px-3.5 py-2.5 text-[14px] focus:border-[#4F7FAE] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12.5px] font-bold mb-1.5">
                        رقم الموبايل المصري
                      </label>
                      <input
                        type="tel"
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="010 1234 5678"
                        className="w-full bg-white border border-[#151919]/20 px-3.5 py-2.5 text-[14px] text-left tabular-nums focus:border-[#4F7FAE] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[12.5px] font-bold mb-1.5">
                        المحافظة
                      </label>
                      <select
                        value={governorateName}
                        onChange={(e) => setGovernorateName(e.target.value)}
                        className="w-full bg-white border border-[#151919]/20 px-3.5 py-2.5 text-[14px] focus:border-[#4F7FAE] focus:outline-none cursor-pointer"
                      >
                        {GOVERNORATES.map((g) => (
                          <option key={g.name} value={g.name}>
                            {g.name} ({g.shippingEGP} ج.م)
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-bold mb-1.5">
                      المدينة / الحي / المنطقة
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="مثال: مدينة نصر، المعادي، سموحة..."
                      className="w-full bg-white border border-[#151919]/20 px-3.5 py-2.5 text-[14px] focus:border-[#4F7FAE] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-bold mb-1.5">
                      العنوان بالتفصيل (الشارع، رقم العمارة، الدور/الشقة)
                    </label>
                    <textarea
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="مثال: ١٢ شارع عباس العقاد، عمارة ٥، الدور الرابع، شقة ٩"
                      className="w-full bg-white border border-[#151919]/20 px-3.5 py-2.5 text-[14px] focus:border-[#4F7FAE] focus:outline-none resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-bold mb-1.5">
                      ملاحظات للمندوب (اختياري)
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="علامة مميزة أو وقت مناسب للتسليم"
                      className="w-full bg-white border border-[#151919]/20 px-3.5 py-2.5 text-[14px] focus:border-[#4F7FAE] focus:outline-none"
                    />
                  </div>

                  {formError && (
                    <p className="text-[12.5px] font-bold text-red-700">{formError}</p>
                  )}

                  <button
                    type="submit"
                    className="btn-cut w-full h-[54px] px-6 mt-2 text-[15px] font-bold"
                  >
                    <span className="btn-lbl">المتابعة لاختيار طريقة الدفع</span>
                    <ArrowLeftIcon className="w-5 h-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleConfirmOrder} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-[13.5px] font-bold text-[#151919]">
                      اختر طريقة الدفع المناسبة (بالجنيه المصري)
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setFormError('');
                        setStep('shipping');
                      }}
                      className="text-[12.5px] font-bold text-[#4F7FAE] underline underline-offset-4 cursor-pointer"
                    >
                      تعديل العنوان
                    </button>
                  </div>

                  {/* Payment Options */}
                  <div className="space-y-2.5">
                    {PAYMENT_METHODS.map((pm) => {
                      const active = paymentMethod === pm.id;
                      return (
                        <div
                          key={pm.id}
                          className={`border transition-colors ${
                            active
                              ? 'border-[#151919] bg-white'
                              : 'border-[#151919]/20 bg-transparent hover:border-[#151919]/50'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setPaymentMethod(pm.id);
                              setFormError('');
                            }}
                            className="w-full p-3.5 flex items-center gap-3.5 text-right cursor-pointer"
                          >
                            <span
                              className={`w-9 h-9 flex items-center justify-center shrink-0 ${
                                active
                                  ? 'bg-[#151919] text-[#ECEAE7]'
                                  : 'bg-[#E2DFDB] text-[#151919]'
                              }`}
                            >
                              {renderPaymentIcon(pm.id)}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className="text-[14px] font-bold text-[#151919]">
                                {pm.title}
                              </p>
                              <p className="text-[12px] text-[#565957]">{pm.subtitle}</p>
                            </div>
                            {pm.badgeText && (
                              <span className="text-[11px] font-bold text-[#4F7FAE] shrink-0">
                                {pm.badgeText}
                              </span>
                            )}
                          </button>

                          {/* Dynamic payment method details */}
                          {active && pm.id === 'vodafone_cash' && (
                            <div className="px-4 pb-4 pt-1 border-t border-[#151919]/10 space-y-3 text-[13px]">
                              <div className="flex items-center justify-between bg-[#ECEAE7] px-3 py-2.5">
                                <div>
                                  <span className="block text-[11.5px] text-[#565957]">
                                    حوّل المبلغ ({formatEGP(total)}) إلى رقم المحفظة:
                                  </span>
                                  <span className="font-bold text-[16px] tabular-nums" dir="ltr">
                                    {WALLET_NUMBER}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleCopy(WALLET_NUMBER, 'wallet')}
                                  className="px-2.5 py-1.5 border border-[#151919]/25 text-[11.5px] font-bold inline-flex items-center gap-1 cursor-pointer hover:bg-[#151919] hover:text-white"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>{copiedField === 'wallet' ? 'تم النسخ' : 'نسخ'}</span>
                                </button>
                              </div>
                              <div>
                                <label className="block text-[12px] font-bold mb-1">
                                  رقم المحفظة المحوَّل منها
                                </label>
                                <input
                                  type="tel"
                                  dir="ltr"
                                  value={walletSender}
                                  onChange={(e) => setWalletSender(e.target.value)}
                                  placeholder="010xxxxxxxx"
                                  className="w-full bg-[#ECEAE7] border border-[#151919]/20 px-3 py-2 text-[13.5px] text-left tabular-nums focus:border-[#4F7FAE] focus:outline-none"
                                />
                              </div>
                            </div>
                          )}

                          {active && pm.id === 'instapay' && (
                            <div className="px-4 pb-4 pt-1 border-t border-[#151919]/10 space-y-3 text-[13px]">
                              <div className="flex items-center justify-between bg-[#ECEAE7] px-3 py-2.5">
                                <div>
                                  <span className="block text-[11.5px] text-[#565957]">
                                    عنوان إنستاباي الرسمي لتحويل {formatEGP(total)}:
                                  </span>
                                  <span className="font-bold text-[16px]" dir="ltr">
                                    {INSTAPAY_IPA}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleCopy(INSTAPAY_IPA, 'ipa')}
                                  className="px-2.5 py-1.5 border border-[#151919]/25 text-[11.5px] font-bold inline-flex items-center gap-1 cursor-pointer hover:bg-[#151919] hover:text-white"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>{copiedField === 'ipa' ? 'تم النسخ' : 'نسخ'}</span>
                                </button>
                              </div>
                              <div>
                                <label className="block text-[12px] font-bold mb-1">
                                  عنوان إنستاباي الخاص بك أو رقم المرجع
                                </label>
                                <input
                                  type="text"
                                  dir="ltr"
                                  value={instaHandle}
                                  onChange={(e) => setInstaHandle(e.target.value)}
                                  placeholder="username@instapay"
                                  className="w-full bg-[#ECEAE7] border border-[#151919]/20 px-3 py-2 text-[13.5px] text-left focus:border-[#4F7FAE] focus:outline-none"
                                />
                              </div>
                            </div>
                          )}

                          {active && pm.id === 'card' && (
                            <div className="px-4 pb-4 pt-2 border-t border-[#151919]/10 space-y-3 text-[13px]">
                              <div>
                                <div className="flex justify-between mb-1">
                                  <label className="text-[12px] font-bold">رقم البطاقة</label>
                                  <span className="text-[11.5px] font-bold text-[#4F7FAE]">
                                    {detectCardBrand(cardNumber)}
                                  </span>
                                </div>
                                <input
                                  type="text"
                                  dir="ltr"
                                  inputMode="numeric"
                                  value={cardNumber}
                                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                                  placeholder="5078 0300 0000 0000"
                                  className="w-full bg-[#ECEAE7] border border-[#151919]/20 px-3 py-2 text-[14px] text-left tabular-nums focus:border-[#4F7FAE] focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[12px] font-bold mb-1">
                                  الاسم على البطاقة
                                </label>
                                <input
                                  type="text"
                                  value={cardName}
                                  onChange={(e) => setCardName(e.target.value)}
                                  placeholder="AHMED HASSAN"
                                  className="w-full bg-[#ECEAE7] border border-[#151919]/20 px-3 py-2 text-[13.5px] focus:border-[#4F7FAE] focus:outline-none"
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-3" dir="ltr">
                                <div>
                                  <label className="block text-[12px] font-bold mb-1 text-right">
                                    تاريخ الانتهاء
                                  </label>
                                  <input
                                    type="text"
                                    inputMode="numeric"
                                    value={cardExpiry}
                                    onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                                    placeholder="MM/YY"
                                    className="w-full bg-[#ECEAE7] border border-[#151919]/20 px-3 py-2 text-[13.5px] tabular-nums focus:border-[#4F7FAE] focus:outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[12px] font-bold mb-1 text-right">
                                    CVV
                                  </label>
                                  <input
                                    type="password"
                                    inputMode="numeric"
                                    maxLength={4}
                                    value={cardCvv}
                                    onChange={(e) =>
                                      setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))
                                    }
                                    placeholder="123"
                                    className="w-full bg-[#ECEAE7] border border-[#151919]/20 px-3 py-2 text-[13.5px] tabular-nums focus:border-[#4F7FAE] focus:outline-none"
                                  />
                                </div>
                              </div>
                            </div>
                          )}

                          {active && pm.id === 'fawry' && (
                            <p className="px-4 pb-3.5 pt-2 border-t border-[#151919]/10 text-[12.5px] text-[#565957]">
                              سيتم إصدار كود دفع فوري خاص بك فور تأكيد الطلب، ويمكنك سداده من أي فرع أو ماكينة فوري خلال ٤٨ ساعة.
                            </p>
                          )}

                          {active && pm.id === 'cod' && (
                            <p className="px-4 pb-3.5 pt-2 border-t border-[#151919]/10 text-[12.5px] text-[#565957]">
                              يمكنك معاينة الخامة والتأكد من المقاس عند وصول المندوب ثم دفع إجمالي{' '}
                              <span className="font-bold text-[#151919] tabular-nums">
                                {formatEGP(total)}
                              </span>{' '}
                              نقداً.
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {formError && (
                    <p className="text-[12.5px] font-bold text-red-700">{formError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={processing}
                    className="btn-cut w-full h-[54px] px-6 mt-2 text-[15px] font-bold disabled:opacity-70"
                  >
                    <span className="btn-lbl tabular-nums">
                      {processing
                        ? 'جاري تأكيد الطلب...'
                        : `تأكيد الطلب — ${formatEGP(total)}`}
                    </span>
                    <ArrowLeftIcon className="w-5 h-4" />
                  </button>
                </form>
              )}
            </div>

            {/* Live Order Summary Column */}
            <div className="lg:col-span-5 bg-[#E3E0DC] p-6 sm:p-8 border-t lg:border-t-0 lg:border-r border-[#151919]/12 flex flex-col">
              <h3 className="text-[14px] font-bold text-[#151919] pb-3 border-b border-[#151919]/12">
                ملخص الطلب ({detailed.reduce((s, i) => s + i.quantity, 0)} قطع)
              </h3>

              <ul className="divide-y divide-[#151919]/10 my-2 max-h-[260px] overflow-y-auto">
                {detailed.map(({ key, product, size, quantity }) => (
                  <li key={key} className="py-3 flex items-center justify-between gap-3 text-[13px]">
                    <div className="min-w-0">
                      <p className="font-bold truncate">{product.name}</p>
                      <p className="text-[11.5px] text-[#565957]">
                        المقاس {size} × {quantity}
                      </p>
                    </div>
                    <span className="font-bold tabular-nums shrink-0">
                      {formatEGP(product.priceEGP * quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-4 border-t border-[#151919]/15 space-y-2 text-[13.5px]">
                <div className="flex justify-between">
                  <span className="text-[#565957]">المجموع الفرعي</span>
                  <span className="font-semibold tabular-nums">{formatEGP(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#4F7FAE]">
                    <span>الخصم ({promoCode})</span>
                    <span className="font-bold tabular-nums">− {formatEGP(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#565957]">الشحن ({gov.name})</span>
                  <span className="font-semibold tabular-nums">
                    {shipping === 0 ? 'مجاني' : formatEGP(shipping)}
                  </span>
                </div>
                {codFee > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#565957]">رسوم الدفع عند الاستلام</span>
                    <span className="font-semibold tabular-nums">{formatEGP(codFee)}</span>
                  </div>
                )}
                <div className="pt-3 mt-2 border-t border-[#151919]/20 flex justify-between text-[18px] font-bold">
                  <span>الإجمالي المستحق</span>
                  <span className="tabular-nums">{formatEGP(total)}</span>
                </div>
                <p className="text-[11.5px] text-[#565957] pt-1">
                  موعد التوصيل المتوقع إلى {gov.name}: {gov.eta}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
