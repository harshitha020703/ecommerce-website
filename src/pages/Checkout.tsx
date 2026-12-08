import { Check, CheckCircle2, Copy, ExternalLink, MessageCircle, QrCode } from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductVisual } from '../components/ProductVisual';
import { useCart } from '../hooks/useCart';
import type { CartItem } from '../utils/calculations';
import { formatINR } from '../utils/currency';
import {
  buildWhatsAppUrl,
  formatOrderForWhatsApp,
  getConfiguredWhatsAppDigits,
} from '../utils/whatsapp';

interface QuickCheckoutForm {
  fullName: string;
  mobile: string;
  address: string;
}

interface ConfirmedOrder {
  orderId: string;
  createdAt: string;
  customer: QuickCheckoutForm;
  items: CartItem[];
  subtotal: number;
  deliveryCharges: number;
  finalTotal: number;
  whatsappMessage: string;
}

export function Checkout() {
  const { items, summary, clearCart } = useCart();
  const [form, setForm] = useState<QuickCheckoutForm>({
    fullName: '',
    mobile: '',
    address: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof QuickCheckoutForm, string>>>({});
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);
  const [copied, setCopied] = useState(false);

  const shopDigits = getConfiguredWhatsAppDigits();

  const validate = (): boolean => {
    const next: Partial<Record<keyof QuickCheckoutForm, string>> = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      next.fullName = 'Please enter your name.';
    }
    if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) {
      next.mobile = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!form.address.trim() || form.address.trim().length < 8) {
      next.address = 'Please enter your full delivery address.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const launchWhatsApp = (message: string) => {
    const url = buildWhatsAppUrl(shopDigits, message);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!validate()) return;

    const orderId = `BD-${Math.floor(100000 + Math.random() * 900000)}`;
    const whatsappMessage = formatOrderForWhatsApp({
      orderId,
      customer: form,
      items,
      subtotal: summary.subtotal,
      deliveryCharges: summary.deliveryCharges,
      finalTotal: summary.finalTotal,
    });

    const snapshot: ConfirmedOrder = {
      orderId,
      createdAt: new Date().toLocaleString('en-IN'),
      customer: { ...form },
      items: [...items],
      subtotal: summary.subtotal,
      deliveryCharges: summary.deliveryCharges,
      finalTotal: summary.finalTotal,
      whatsappMessage,
    };

    try {
      const existing = JSON.parse(localStorage.getItem('bhagawan_orders_v1') ?? '[]');
      localStorage.setItem(
        'bhagawan_orders_v1',
        JSON.stringify([snapshot, ...(Array.isArray(existing) ? existing : [])])
      );
    } catch {
      // Ignore storage error
    }

    setConfirmedOrder(snapshot);
    clearCart();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    launchWhatsApp(whatsappMessage);
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  if (confirmedOrder) {
    const waUrl = buildWhatsAppUrl(shopDigits, confirmedOrder.whatsappMessage);

    return (
      <div className="min-h-screen bg-[#0B1312] pt-24 pb-24 lg:pt-28">
        <div className="mx-auto max-w-2xl px-5 sm:px-8">
          <div className="border border-[#D9B26F]/40 bg-[#111D1B] p-7 sm:p-10">
            <div className="flex items-center gap-3 text-[#D9B26F]">
              <CheckCircle2 className="h-6 w-6" />
              <span className="text-xs font-semibold uppercase tracking-[0.2em]">
                Order Ready · {confirmedOrder.orderId}
              </span>
            </div>

            <h1 className="mt-4 font-editorial text-3xl text-[#F5EFE4] sm:text-4xl">
              Connecting You to Our Shop Member
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#A6B5B0]">
              Your order details are ready for WhatsApp. Our shop member will confirm availability and share our store&apos;s payment QR code directly in the WhatsApp chat.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 border border-[#D9B26F] bg-[#D9B26F] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B1312] hover:bg-[#E8CB92]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Open WhatsApp Chat</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <button
                type="button"
                onClick={() => handleCopy(confirmedOrder.whatsappMessage)}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-white/20 px-5 py-3 text-xs uppercase tracking-[0.16em] text-[#F5EFE4] hover:border-[#D9B26F] hover:text-[#D9B26F]"
              >
                {copied ? <Check className="h-4 w-4 text-[#D9B26F]" /> : <Copy className="h-4 w-4" />}
                <span>{copied ? 'Copied' : 'Copy Message'}</span>
              </button>
            </div>

            <pre className="mt-6 max-h-56 overflow-y-auto whitespace-pre-wrap border border-white/10 bg-[#0B1312] p-4 font-sans text-xs leading-relaxed text-[#F5EFE4]/90">
              {confirmedOrder.whatsappMessage}
            </pre>

            <div className="mt-8 flex flex-wrap gap-4 border-t border-white/10 pt-6">
              <Link
                to="/shop"
                className="border border-white/20 px-6 py-3 text-xs uppercase tracking-[0.16em] text-[#F5EFE4] hover:border-[#D9B26F]"
              >
                Continue Shopping
              </Link>
              <Link
                to="/"
                className="px-4 py-3 text-xs uppercase tracking-[0.16em] text-[#A6B5B0] hover:text-[#F5EFE4]"
              >
                Return Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1312] pt-24 pb-24 lg:pt-28">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <div className="border-b border-white/10 pb-6">
          <span className="text-xs uppercase tracking-[0.22em] text-[#D9B26F]">
            Quick Checkout
          </span>
          <h1 className="mt-2 font-editorial text-4xl text-[#F5EFE4] sm:text-5xl">
            3-Step WhatsApp Order
          </h1>
          <p className="mt-2 text-sm text-[#A6B5B0]">
            Enter your name, phone number, and address. Clicking checkout redirects directly to our shop member on WhatsApp to confirm your order and share our payment QR code.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="mt-12 border border-white/10 bg-[#111D1B] px-6 py-16 text-center">
            <h2 className="font-editorial text-3xl text-[#F5EFE4]">
              Your bag is empty
            </h2>
            <p className="mt-2 text-sm text-[#A6B5B0]">
              Add dresses from our Men&apos;s, Women&apos;s, or Kids&apos; collections before checking out.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-flex border border-[#D9B26F] bg-[#D9B26F] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B1312]"
            >
              Browse Collection
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12"
          >
            {/* Left: 3-Field Quick Checkout */}
            <div className="space-y-6 lg:col-span-7">
              <div className="border border-white/10 bg-[#111D1B] p-6 sm:p-8">
                <h2 className="font-editorial text-2xl text-[#F5EFE4]">
                  Your Details
                </h2>

                <div className="mt-6 space-y-5">
                  <div>
                    <label
                      htmlFor="qco-name"
                      className="block text-[11px] uppercase tracking-[0.16em] text-[#A6B5B0]"
                    >
                      1. Full Name *
                    </label>
                    <input
                      id="qco-name"
                      type="text"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      placeholder="Rahul Verma"
                      className="mt-2 w-full border border-white/15 bg-[#0B1312] px-4 py-3 text-sm text-[#F5EFE4] placeholder:text-[#A6B5B0]/40 focus:border-[#D9B26F] focus:outline-none"
                    />
                    {errors.fullName && (
                      <p className="mt-1.5 text-xs text-red-400">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="qco-mobile"
                      className="block text-[11px] uppercase tracking-[0.16em] text-[#A6B5B0]"
                    >
                      2. Mobile Number *
                    </label>
                    <input
                      id="qco-mobile"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={form.mobile}
                      onChange={(e) =>
                        setForm({ ...form, mobile: e.target.value.replace(/\D/g, '') })
                      }
                      placeholder="9876543210"
                      className="mt-2 w-full border border-white/15 bg-[#0B1312] px-4 py-3 text-sm text-[#F5EFE4] placeholder:text-[#A6B5B0]/40 focus:border-[#D9B26F] focus:outline-none"
                    />
                    {errors.mobile && (
                      <p className="mt-1.5 text-xs text-red-400">{errors.mobile}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="qco-address"
                      className="block text-[11px] uppercase tracking-[0.16em] text-[#A6B5B0]"
                    >
                      3. Delivery Address *
                    </label>
                    <textarea
                      id="qco-address"
                      rows={3}
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      placeholder="House No., Street, Area, City & PIN Code"
                      className="mt-2 w-full border border-white/15 bg-[#0B1312] px-4 py-3 text-sm text-[#F5EFE4] placeholder:text-[#A6B5B0]/40 focus:border-[#D9B26F] focus:outline-none"
                    />
                    {errors.address && (
                      <p className="mt-1.5 text-xs text-red-400">{errors.address}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border border-[#D9B26F]/30 bg-[#111D1B] p-5 text-sm">
                <QrCode className="mt-0.5 h-5 w-5 shrink-0 text-[#D9B26F]" />
                <div>
                  <p className="font-medium text-[#F5EFE4]">
                    Direct WhatsApp &amp; QR Code Payment
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#A6B5B0]">
                    No card details needed on this website. Our shop member receives your order on WhatsApp and sends the store&apos;s QR code directly to you after confirming your sizes.
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Summary & Redirect CTA */}
            <aside className="lg:col-span-5">
              <div className="sticky top-24 border border-white/10 bg-[#111D1B] p-6 sm:p-8">
                <h2 className="font-editorial text-2xl text-[#F5EFE4]">Your Bag</h2>

                <ul className="mt-5 max-h-72 space-y-4 overflow-y-auto border-b border-white/10 pb-5 pr-1">
                  {items.map((item) => (
                    <li key={item.variantKey} className="flex items-center gap-3.5">
                      <div className="h-16 w-14 shrink-0 overflow-hidden bg-[#172724]">
                        <ProductVisual
                          src={item.primaryImage}
                          alt={item.name}
                          silhouette={item.silhouette}
                          palette={item.atelierPalette}
                          viewMode={item.primaryImage ? 'photo' : 'silhouette'}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-editorial text-lg text-[#F5EFE4]">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#A6B5B0]">
                          {item.selectedSize} · {item.selectedColor} · Qty {item.quantity}
                        </p>
                      </div>
                      <span className="text-sm font-medium tabular-nums text-[#F5EFE4]">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 space-y-2.5 text-sm">
                  <div className="flex justify-between text-[#A6B5B0]">
                    <span>Subtotal</span>
                    <span className="tabular-nums text-[#F5EFE4]">
                      {formatINR(summary.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#A6B5B0]">
                    <span>Delivery</span>
                    <span className="tabular-nums text-[#F5EFE4]">
                      {summary.deliveryCharges === 0
                        ? 'Complimentary'
                        : formatINR(summary.deliveryCharges)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-4 text-base font-semibold text-[#F5EFE4]">
                    <span>Total Payable</span>
                    <span className="tabular-nums text-xl text-[#D9B26F]">
                      {formatINR(summary.finalTotal)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-6 flex min-h-[50px] w-full items-center justify-center gap-2 border border-[#D9B26F] bg-[#D9B26F] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B1312] transition-colors hover:bg-[#E8CB92]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Confirm &amp; Open WhatsApp</span>
                </button>
              </div>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
