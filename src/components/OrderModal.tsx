import React, { useState, useEffect } from 'react';
import { CartItem, OrderType, PaymentMethod, TableDetails, DeliveryDetails, CustomerUser, Order, BankAccountSettings, DEFAULT_BANK_SETTINGS } from '../types';
import { X, Calendar, Clock, Users, MapPin, CreditCard, QrCode, Building, CheckCircle2, Phone, Sparkles, AlertCircle } from 'lucide-react';

interface OrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  user: CustomerUser | null;
  onLoginPrompt: () => void;
  onOrderCreated: (order: Order) => void;
  bankSettings?: BankAccountSettings;
}

export const OrderModal: React.FC<OrderModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  user,
  onLoginPrompt,
  onOrderCreated,
  bankSettings = DEFAULT_BANK_SETTINGS,
}) => {
  if (!isOpen) return null;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const [orderType, setOrderType] = useState<OrderType>('table_reservation');
  const [customerName, setCustomerName] = useState<string>(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState<string>(user?.phone || '');
  const [userPin, setUserPin] = useState<string>('');

  // Table reservation details
  const [resDate, setResDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [resTime, setResTime] = useState<string>('18:00');
  const [resGuests, setResGuests] = useState<number>(2);
  const [payAfterService, setPayAfterService] = useState<boolean>(true);
  const [tableNotes, setTableNotes] = useState<string>('');

  // Delivery details
  const [deliveryAddress, setDeliveryAddress] = useState<string>('');
  const [deliveryNote, setDeliveryNote] = useState<string>('');

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pay_after_service');

  // Order submission state
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [qpayScanned, setQpayScanned] = useState<boolean>(false);
  const [successOrder, setSuccessOrder] = useState<Order | null>(null);

  const totalAmount = cartItems.reduce((sum, item) => sum + item.selectedPrice * item.quantity, 0);

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('mn-MN').format(amount) + '₮';
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!customerPhone || customerPhone.length < 8) {
      setErrorMsg('Утасны дугаараа зөв оруулна уу.');
      return;
    }
    if (!customerName.trim()) {
      setErrorMsg('Өөрийн нэрээ оруулна уу.');
      return;
    }

    if (orderType === 'delivery' && !deliveryAddress.trim()) {
      setErrorMsg('Хүргэлт хийх хаягаа бүрэн оруулна уу.');
      return;
    }

    if (orderType === 'delivery' && cartItems.length === 0) {
      setErrorMsg('Хүргэлтийн захиалга өгөхийн тулд та заавал цэснээс хоолоо сонгосон байх шаардлагатай. Сагсандаа хоол нэмсний дараа хүргэлтийн захиалгаа баталгаажуулна уу.');
      return;
    }

    // Determine default payment method if delivery
    let finalPaymentMethod = paymentMethod;
    if (orderType === 'delivery' && paymentMethod === 'pay_after_service') {
      finalPaymentMethod = 'qpay';
    } else if (orderType === 'table_reservation' && payAfterService) {
      finalPaymentMethod = 'pay_after_service';
    }

    setIsSubmitting(true);

    try {
      const payload = {
        orderType,
        customerPhone,
        customerName,
        tableDetails:
          orderType === 'table_reservation'
            ? {
                date: resDate,
                time: resTime,
                guests: resGuests,
                payAfterService,
                tableNotes,
              }
            : undefined,
        deliveryDetails:
          orderType === 'delivery'
            ? {
                address: deliveryAddress,
                deliveryNote,
              }
            : undefined,
        items: cartItems,
        totalAmount,
        paymentMethod: finalPaymentMethod,
        paymentStatus: finalPaymentMethod === 'pay_after_service' ? 'unpaid' : 'paid',
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Захиалга хийхэд алдаа гарлаа.');
      }

      setSuccessOrder(data);
      onOrderCreated(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Сүлжээний алдаа гарлаа.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-2xl bg-[#0C0A09] border border-white/15 rounded-sm shadow-2xl text-[#F5F2ED] overflow-hidden my-8">
        
        {/* Header with Exit X Button */}
        <div className="p-5 border-b border-white/10 bg-[#141210] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-sm bg-[#C5A059]/10 text-[#C5A059] border border-[#C5A059]/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-light text-xl text-[#F5F2ED]">
                Захиалга Баталгаажуулах
              </h3>
              <p className="text-[10px] uppercase tracking-[0.2em] font-sans text-white/50">
                Gangnam Korean Restaurant • Дархан хот
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2.5 rounded-sm border border-white/20 text-white/70 hover:text-[#C5A059] hover:bg-white/5 hover:border-[#C5A059]/40 transition-all flex items-center gap-1.5 text-xs font-sans"
            title="Захиалгаас гарах (Exit)"
            aria-label="Exit Order"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline uppercase text-[10px] tracking-wider font-medium">Хаах</span>
          </button>
        </div>

        {/* Modal Body */}
        {successOrder ? (
          /* Success Screen */
          <div className="p-8 text-center space-y-6 font-sans">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <h3 className="font-serif text-2xl font-light text-[#F5F2ED] mb-2">
                Захиалга амжилттай бүртгэгдлээ!
              </h3>
              <p className="text-xs text-white/70 max-w-md mx-auto">
                Таны захиалгын дугаар: <span className="font-mono text-[#C5A059] font-bold">{successOrder.orderNumber}</span>
              </p>
            </div>

            <div className="p-4 rounded-sm bg-[#141210] border border-white/10 text-left max-w-md mx-auto text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-white/50">Захиалагч:</span>
                <span className="font-medium text-white">{successOrder.customerName} ({successOrder.customerPhone})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Төрөл:</span>
                <span className="font-medium text-[#C5A059]">
                  {successOrder.orderType === 'table_reservation' ? 'Ширээ захиалга' : 'Хүргэлтийн захиалга'}
                </span>
              </div>
              {successOrder.tableDetails && (
                <div className="flex justify-between">
                  <span className="text-white/50">Өдөр & Цаг:</span>
                  <span className="font-medium text-white">
                    {successOrder.tableDetails.date} • {successOrder.tableDetails.time} ({successOrder.tableDetails.guests} хүний)
                  </span>
                </div>
              )}
              {successOrder.deliveryDetails && (
                <div className="flex justify-between">
                  <span className="text-white/50">Хүргэх хаяг:</span>
                  <span className="font-medium text-white">{successOrder.deliveryDetails.address}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-white/10 pt-2 font-bold text-sm">
                <span>Нийт дүн:</span>
                <span className="text-[#C5A059]">{formatPrice(successOrder.totalAmount)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="px-8 py-3.5 rounded-sm bg-[#C5A059] text-black font-bold text-xs uppercase tracking-[0.2em] shadow-lg hover:bg-[#b59049] transition-all"
            >
              Хаах (Нүүр рүү буцах)
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitOrder} className="p-6 space-y-6 font-sans">
            
            {errorMsg && (
              <div className="p-3.5 rounded-sm bg-red-950/60 border border-red-500/40 text-red-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* 1. Mode Switcher (Table Reservation vs Delivery) */}
            <div>
              <label className="block text-[10px] uppercase tracking-[0.3em] text-[#C5A059] font-medium mb-2">
                1. Захиалгын төрөл сонгох
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setOrderType('table_reservation');
                    setPaymentMethod('pay_after_service');
                  }}
                  className={`p-4 rounded-sm border text-left flex items-start gap-3 transition-all ${
                    orderType === 'table_reservation'
                      ? 'bg-[#C5A059]/15 border-[#C5A059] text-white shadow-md'
                      : 'bg-[#141210] border-white/15 text-white/60 hover:border-[#C5A059]/40'
                  }`}
                >
                  <Calendar className="w-5 h-5 text-[#C5A059] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-xs uppercase tracking-wider">Ширээ захиалах</h4>
                    <p className="text-[10px] text-white/50">Ресторанд тухлан зооглох</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOrderType('delivery');
                    setPaymentMethod('qpay');
                  }}
                  className={`p-4 rounded-sm border text-left flex items-start gap-3 transition-all ${
                    orderType === 'delivery'
                      ? 'bg-[#C5A059]/15 border-[#C5A059] text-white shadow-md'
                      : 'bg-[#141210] border-white/15 text-white/60 hover:border-[#C5A059]/40'
                  }`}
                >
                  <MapPin className="w-5 h-5 text-[#C5A059] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-xs uppercase tracking-wider">Хүргэлтээр авах</h4>
                    <p className="text-[10px] text-white/50">Гэр, оффис дээрээ хүргүүлэх</p>
                  </div>
                </button>
              </div>
            </div>

            {/* 2. Mode Details Input */}
            {orderType === 'table_reservation' ? (
              <div className="p-4 rounded-sm bg-[#141210] border border-white/10 space-y-4">
                <h4 className="text-[10px] uppercase tracking-[0.2em] text-[#C5A059] flex items-center gap-2 font-medium">
                  <Calendar className="w-4 h-4 text-[#C5A059]" />
                  Ширээ захиалгын мэдээлэл
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] text-white/60 uppercase tracking-wider mb-1">Өдөр:</label>
                    <input
                      type="date"
                      value={resDate}
                      onChange={(e) => setResDate(e.target.value)}
                      className="w-full bg-[#0C0A09] border border-white/15 rounded-sm p-2.5 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-white/60 uppercase tracking-wider mb-1">Цаг:</label>
                    <input
                      type="time"
                      value={resTime}
                      onChange={(e) => setResTime(e.target.value)}
                      className="w-full bg-[#0C0A09] border border-white/15 rounded-sm p-2.5 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-white/60 uppercase tracking-wider mb-1">Зочдын тоо:</label>
                    <select
                      value={resGuests}
                      onChange={(e) => setResGuests(Number(e.target.value))}
                      className="w-full bg-[#0C0A09] border border-white/15 rounded-sm p-2.5 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20].map((n) => (
                        <option key={n} value={n}>
                          {n} хүн
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Pay after service checkbox */}
                <div className="pt-2">
                  <label className="flex items-center gap-2 text-xs text-white/80 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={payAfterService}
                      onChange={(e) => {
                        setPayAfterService(e.target.checked);
                        if (e.target.checked) {
                          setPaymentMethod('pay_after_service');
                        } else {
                          setPaymentMethod('qpay');
                        }
                      }}
                      className="w-4 h-4 rounded text-[#C5A059] bg-[#0C0A09] border-white/20 focus:ring-[#C5A059]"
                    />
                    <span>Ширээ захиалаад төлбөрөө үйлчилгээний дараа төлөх</span>
                  </label>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-sm bg-[#141210] border border-white/10 space-y-3">
                <h4 className="text-[10px] uppercase tracking-[0.2em] text-[#C5A059] flex items-center gap-2 font-medium">
                  <MapPin className="w-4 h-4 text-[#C5A059]" />
                  Хүргэлт хийх хаяг
                </h4>

                <div>
                  <label className="block text-[10px] text-white/60 uppercase tracking-wider mb-1">
                    Дархан хот дахь тодорхой хаяг (Баг, Байр, Орц, Тоот):
                  </label>
                  <textarea
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Дархан хот, 12-р баг, 45-р байр, 2-р орц, 18 тоот"
                    className="w-full bg-[#0C0A09] border border-white/15 rounded-sm p-2.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#C5A059]"
                    required
                  />
                </div>
              </div>
            )}

            {/* 3. Customer Contact Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] text-white/60 uppercase tracking-wider mb-1">
                  Захиалагчийн нэр:
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Жишээ: Болд"
                  className="w-full bg-[#141210] border border-white/15 rounded-sm p-2.5 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] text-white/60 uppercase tracking-wider mb-1">
                  Утасны дугаар (+976):
                </label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="99906015"
                  className="w-full bg-[#141210] border border-white/15 rounded-sm p-2.5 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                  required
                />
              </div>
            </div>

            {/* Warning if Delivery selected with empty cart */}
            {orderType === 'delivery' && cartItems.length === 0 && (
              <div className="p-4 rounded-sm bg-[#1A120C] border border-[#C5A059]/40 text-[#C5A059] text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold text-[#C5A059]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Хүргэлтийн хоол сонгогдоогүй байна</span>
                </div>
                <p className="text-white/80 font-light leading-relaxed">
                  Хүргэлтийн захиалга өгөхийн тулд та заавал цэснээс хоолоо сонгосон байх шаардлагатай. Сонгох хоолоо сагсандаа нэмсний дараа хүргэлтийн захиалгаа үргэлжлүүлнэ үү.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-1 px-4 py-2 rounded-sm bg-[#C5A059] text-black font-bold text-[11px] uppercase tracking-wider hover:bg-[#b59049] transition-all flex items-center gap-1.5"
                >
                  <span>← Цэс рүү буцаж хоол сонгох</span>
                </button>
              </div>
            )}

            {/* Selected Items Breakdown for Delivery & Payment Menu */}
            {cartItems.length > 0 ? (
              <div className="p-4 rounded-sm bg-[#141210] border border-white/10 space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-white/10 text-xs">
                  <span className="font-medium text-[#C5A059] uppercase tracking-wider flex items-center gap-2 text-[10px]">
                    <Sparkles className="w-3.5 h-3.5" />
                    Захиалсан хоолны жагсаалт
                  </span>
                  <span className="text-[10px] bg-[#C5A059]/20 text-[#C5A059] px-2 py-0.5 rounded-xs font-mono font-bold">
                    {cartItems.reduce((acc, item) => acc + item.quantity, 0)} тоо ширхэг
                  </span>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-3 text-xs bg-[#0C0A09] p-2.5 rounded-sm border border-white/5">
                      <img
                        src={item.menuItem.image}
                        alt={item.menuItem.name}
                        className="w-10 h-10 rounded-sm object-cover border border-white/10 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-white text-xs truncate">
                          {item.menuItem.name}
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-white/50">
                          {item.selectedPortion && (
                            <span className="text-[#C5A059] font-medium">[{item.selectedPortion.label}]</span>
                          )}
                          <span>{formatPrice(item.selectedPrice)} × {item.quantity}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0 font-mono font-bold text-[#C5A059] text-xs">
                        {formatPrice(item.selectedPrice * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-white/10 flex justify-between items-center text-xs text-white/70 font-light">
                  <span>Хоолнуудын нийт дүн:</span>
                  <span className="font-bold text-white font-mono">{formatPrice(totalAmount)}</span>
                </div>
              </div>
            ) : null}

            {/* 4. Payment Options */}
            <div>
              <label className="block text-[10px] uppercase tracking-[0.3em] text-[#C5A059] font-medium mb-2">
                4. Төлбөр төлөх хэлбэр
              </label>

              <div className="space-y-3">
                
                {/* Pay after service (Only for reservation) */}
                {orderType === 'table_reservation' && (
                  <label className={`p-3 rounded-sm border flex items-center justify-between cursor-pointer transition-all ${
                    paymentMethod === 'pay_after_service'
                      ? 'bg-[#C5A059]/15 border-[#C5A059] text-white'
                      : 'bg-[#141210] border-white/15 text-white/70 hover:border-[#C5A059]/40'
                  }`}>
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="pm"
                        checked={paymentMethod === 'pay_after_service'}
                        onChange={() => {
                          setPaymentMethod('pay_after_service');
                          setPayAfterService(true);
                        }}
                        className="text-[#C5A059]"
                      />
                      <div>
                        <span className="font-bold text-xs uppercase tracking-wider block">Үйлчилгээний дараа төлөх</span>
                        <span className="text-[10px] text-white/50">Ресторанд ирээд бэлнээр эсвэл картаар төлнө</span>
                      </div>
                    </div>
                  </label>
                )}

                {/* QPay Online QR Payment */}
                <label className={`p-3 rounded-sm border flex items-center justify-between cursor-pointer transition-all ${
                  paymentMethod === 'qpay'
                    ? 'bg-[#C5A059]/15 border-[#C5A059] text-white'
                    : 'bg-[#141210] border-white/15 text-white/70 hover:border-[#C5A059]/40'
                }`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="pm"
                      checked={paymentMethod === 'qpay'}
                      onChange={() => setPaymentMethod('qpay')}
                      className="text-[#C5A059]"
                    />
                    <div className="flex items-center gap-2">
                      <QrCode className="w-5 h-5 text-[#C5A059]" />
                      <div>
                        <span className="font-bold text-xs uppercase tracking-wider block">QPay QR кодоор төлөх</span>
                        <span className="text-[10px] text-white/50">Хаан банк, Голомт, Төрийн банк, SocialPay апп-аар</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-[9px] bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded uppercase tracking-wider font-bold">
                    QPay QR
                  </span>
                </label>

                {/* QPay Mock QR Panel */}
                {paymentMethod === 'qpay' && (
                  <div className="p-4 rounded-sm bg-[#141210] border border-[#C5A059]/30 text-center space-y-3">
                    <p className="text-xs text-white/80">Банкны аппликейшнээрээ доорх QR кодыг уншуулна уу:</p>
                    
                    <div className="w-44 h-44 bg-white p-3 rounded-sm mx-auto shadow-lg flex items-center justify-center border-2 border-[#C5A059]">
                      <div className="w-full h-full bg-slate-950 p-2 rounded-xs flex flex-col items-center justify-center text-[#C5A059]">
                        <QrCode className="w-24 h-24" />
                        <span className="text-[9px] font-mono mt-1 text-white font-bold">{bankSettings.qpayQrText || 'QPay • Gangnam'}</span>
                      </div>
                    </div>

                    <p className="text-xs font-bold text-[#C5A059]">
                      Нийт төлөх: {formatPrice(totalAmount)}
                    </p>

                    <button
                      type="button"
                      onClick={() => setQpayScanned(true)}
                      className="px-4 py-2 rounded-sm bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold hover:bg-emerald-600/50 transition-colors uppercase tracking-wider"
                    >
                      {qpayScanned ? '✓ Төлбөр шалгагдлаа' : 'Төлбөр шалгах (Скан хийсэн)'}
                    </button>
                  </div>
                )}

                {/* Bank Transfer Instructions */}
                <label className={`p-3 rounded-sm border flex items-center justify-between cursor-pointer transition-all ${
                  paymentMethod === 'bank_transfer'
                    ? 'bg-[#C5A059]/15 border-[#C5A059] text-white'
                    : 'bg-[#141210] border-white/15 text-white/70 hover:border-[#C5A059]/40'
                }`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="pm"
                      checked={paymentMethod === 'bank_transfer'}
                      onChange={() => setPaymentMethod('bank_transfer')}
                      className="text-[#C5A059]"
                    />
                    <div className="flex items-center gap-2">
                      <Building className="w-5 h-5 text-[#C5A059]" />
                      <div>
                        <span className="font-bold text-xs uppercase tracking-wider block">Банкны дансаар шилжүүлэх</span>
                        <span className="text-[10px] text-white/50">{bankSettings.bankName}-ны реквезитийн дагуу</span>
                      </div>
                    </div>
                  </div>
                </label>

                {/* Bank Details Display */}
                {paymentMethod === 'bank_transfer' && (
                  <div className="p-4 rounded-sm bg-[#0C0A09] border border-white/15 text-xs space-y-2">
                    <div className="flex justify-between">
                      <span className="text-white/50">Банкны нэр:</span>
                      <span className="font-bold text-white">{bankSettings.bankName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/50">Дансны дугаар:</span>
                      <span className="font-mono font-bold text-[#C5A059] text-sm">{bankSettings.accountNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/50">Хүлээн авагч:</span>
                      <span className="font-medium text-white">{bankSettings.accountHolder}</span>
                    </div>

                    <div className="p-3 rounded-sm bg-[#C5A059]/15 border border-[#C5A059]/40 text-[#C5A059] font-semibold flex items-start gap-2 mt-2">
                      <AlertCircle className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                      <div>
                        <span className="block text-white font-bold">Шилжүүлгийн утга (Memo):</span>
                        <span>{bankSettings.transferMemoInstruction}</span>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* Total Amount & Submit Button + Exit Button */}
            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-[10px] text-white/50 uppercase tracking-widest block">Нийт төлбөр</span>
                <span className="font-serif font-bold text-2xl text-[#C5A059]">
                  {formatPrice(totalAmount)}
                </span>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-1/2 sm:w-auto px-5 py-3.5 rounded-sm border border-white/20 text-white/70 hover:bg-white/5 hover:text-[#C5A059] hover:border-[#C5A059]/40 text-xs font-bold uppercase tracking-[0.2em] transition-all"
                  title="Захиалгаас гарах (Exit Order)"
                >
                  Цуцлах
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-1/2 sm:w-auto px-8 py-3.5 rounded-sm bg-[#C5A059] text-black font-bold text-xs uppercase tracking-[0.2em] shadow-xl hover:bg-[#b59049] transition-all disabled:opacity-50"
                >
                  {isSubmitting ? 'Бүртгэж байна...' : 'Захиалга илгээх'}
                </button>
              </div>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};

