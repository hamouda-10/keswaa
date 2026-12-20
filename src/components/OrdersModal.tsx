import React from 'react';
import { formatEGP, type SavedOrder } from '../data/catalog';
import { CloseIcon } from './Icons';

interface OrdersModalProps {
  open: boolean;
  orders: SavedOrder[];
  onClose: () => void;
}

export const OrdersModal: React.FC<OrdersModalProps> = ({ open, orders, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[135] bg-[#151919]/65 flex items-center justify-center p-4 anim-fade"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="طلباتي السابقة"
    >
      <div
        className="w-full max-w-[600px] max-h-[85vh] overflow-y-auto bg-[#ECEAE7] text-[#151919] p-6 sm:p-8 anim-up shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#151919]/15">
          <h2 className="ruqaa text-[30px] leading-none">طلباتي السابقة</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-8 h-8 flex items-center justify-center hover:text-[#4F7FAE] cursor-pointer"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {orders.length === 0 ? (
          <div className="py-12 text-center text-[#565957]">
            <p className="text-[16px] font-bold text-[#151919]">لا توجد طلبات مسجّلة بعد</p>
            <p className="mt-1 text-[13.5px]">ستظهر جميع طلباتك وإيصالاتها هنا تلقائياً بعد إتمام الشراء.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#151919]/12 mt-2">
            {orders.map((order) => (
              <div key={order.orderNumber} className="py-5 space-y-2 text-[13.5px]">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[15px] tabular-nums" dir="ltr">
                    #{order.orderNumber}
                  </span>
                  <span className="text-[12px] text-[#565957]">{order.createdAt}</span>
                </div>
                <p className="text-[#565957]">
                  {order.governorate} · {order.city} · {order.paymentLabel}
                </p>
                {order.fawryCode && (
                  <p className="text-[12.5px] font-bold text-[#4F7FAE] tabular-nums">
                    كود فوري: {order.fawryCode}
                  </p>
                )}
                <ul className="pt-1 space-y-1 text-[13px]">
                  {order.items.map((it, i) => (
                    <li key={i} className="flex justify-between">
                      <span>
                        {it.name} ({it.size}) × {it.quantity}
                      </span>
                      <span className="tabular-nums font-semibold">
                        {formatEGP(it.unitPriceEGP * it.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2 flex justify-between font-bold text-[14.5px]">
                  <span>الإجمالي</span>
                  <span className="tabular-nums">{formatEGP(order.totalEGP)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
