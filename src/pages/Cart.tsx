import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ProductVisual } from '../components/ProductVisual';
import { SITE_CONFIG } from '../data/siteConfig';
import { useCart } from '../hooks/useCart';
import { formatINR } from '../utils/currency';

export function Cart() {
  const { items, summary, updateQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0B1312] pt-24 pb-24 lg:pt-28">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="border-b border-white/10 pb-8">
          <span className="text-xs uppercase tracking-[0.22em] text-[#D9B26F]">
            Review Selection
          </span>
          <h1 className="mt-2 font-editorial text-4xl text-[#F5EFE4] sm:text-5xl">
            Shopping Bag
          </h1>
          <p className="mt-2 text-sm tabular-nums text-[#A6B5B0]">
            {summary.totalItems} {summary.totalItems === 1 ? 'item' : 'items'} in your bag
          </p>
        </div>

        {items.length === 0 ? (
          <div className="mt-14 border border-white/10 bg-[#111D1B] px-6 py-20 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-[#D9B26F]/65" strokeWidth={1.25} />
            <h2 className="mt-5 font-editorial text-3xl text-[#F5EFE4]">
              Your shopping bag is empty
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#A6B5B0]">
              Explore Men&apos;s, Women&apos;s &amp; Kids&apos; dresses to add pieces to your bag.
            </p>
            <Link
              to="/shop"
              className="mt-7 inline-flex border border-[#D9B26F] bg-[#D9B26F] px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B1312] transition-colors hover:bg-[#E8CB92]"
            >
              Browse Collection
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-8">
              <div className="mb-5 border border-[#D9B26F]/25 bg-[#111D1B] px-5 py-3.5 text-xs text-[#A6B5B0]">
                {summary.freeDeliveryRemaining > 0 ? (
                  <span>
                    Add{' '}
                    <strong className="tabular-nums text-[#D9B26F]">
                      {formatINR(summary.freeDeliveryRemaining)}
                    </strong>{' '}
                    more for free delivery (orders above{' '}
                    <span className="tabular-nums">
                      {formatINR(SITE_CONFIG.freeDeliveryThreshold)}
                    </span>
                    ).
                  </span>
                ) : (
                  <span className="text-[#D9B26F]">Free delivery unlocked on your order.</span>
                )}
              </div>

              <div className="divide-y divide-white/10 border border-white/10 bg-[#111D1B]">
                {items.map((item) => (
                  <div
                    key={item.variantKey}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-6"
                  >
                    <Link
                      to={`/product/${item.productId}`}
                      className="h-32 w-24 shrink-0 overflow-hidden bg-[#172724]"
                    >
                      <ProductVisual
                        src={item.primaryImage}
                        alt={item.name}
                        silhouette={item.silhouette}
                        palette={item.atelierPalette}
                        viewMode={item.primaryImage ? 'photo' : 'silhouette'}
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] uppercase tracking-[0.16em] text-[#D9B26F]">
                        {item.category}
                      </p>
                      <Link
                        to={`/product/${item.productId}`}
                        className="mt-1 block font-editorial text-2xl text-[#F5EFE4] hover:text-[#D9B26F]"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs text-[#A6B5B0]">
                        Size: <strong className="text-[#F5EFE4]">{item.selectedSize}</strong> ·
                        Color: <strong className="text-[#F5EFE4]">{item.selectedColor}</strong>
                      </p>
                      <p className="mt-2 text-xs tabular-nums text-[#A6B5B0]">
                        {formatINR(item.price)} each
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-6 sm:flex-col sm:items-end">
                      <div className="inline-flex items-center border border-white/20 bg-[#0B1312]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantKey, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="flex h-10 w-10 items-center justify-center text-[#F5EFE4] hover:text-[#D9B26F]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-9 text-center text-sm tabular-nums text-[#F5EFE4]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantKey, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="flex h-10 w-10 items-center justify-center text-[#F5EFE4] hover:text-[#D9B26F]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="text-base font-semibold tabular-nums text-[#F5EFE4]">
                          {formatINR(item.price * item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.variantKey)}
                          aria-label={`Remove ${item.name}`}
                          className="p-1.5 text-[#A6B5B0] transition-colors hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#D9B26F] hover:text-[#F5EFE4]"
                >
                  <span>Continue Shopping</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <aside className="lg:col-span-4">
              <div className="border border-white/10 bg-[#111D1B] p-6">
                <h2 className="font-editorial text-2xl text-[#F5EFE4]">Order Summary</h2>

                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between text-[#A6B5B0]">
                    <span>Subtotal ({summary.totalItems} items)</span>
                    <span className="tabular-nums text-[#F5EFE4]">
                      {formatINR(summary.subtotal)}
                    </span>
                  </div>

                  {summary.productSavings > 0 && (
                    <div className="flex justify-between text-xs text-[#A6B5B0]">
                      <span>Savings off MRP</span>
                      <span className="tabular-nums text-[#D9B26F]">
                        {formatINR(summary.productSavings)} saved
                      </span>
                    </div>
                  )}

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
                    <span className="tabular-nums text-lg text-[#D9B26F]">
                      {formatINR(summary.finalTotal)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/checkout')}
                  className="mt-6 flex min-h-[48px] w-full items-center justify-center gap-2 border border-[#D9B26F] bg-[#D9B26F] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B1312] transition-colors hover:bg-[#E8CB92]"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
