import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SITE_CONFIG } from '../data/siteConfig';
import { useCart } from '../hooks/useCart';
import { formatINR } from '../utils/currency';
import { ProductVisual } from './ProductVisual';

export function CartDrawer() {
  const { items, summary, isDrawerOpen, closeDrawer, updateQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#D9B26F]/20 bg-[#0B1312]"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <h2 className="font-editorial text-2xl text-[#F5EFE4]">Shopping Bag</h2>
                <p className="mt-0.5 text-xs tabular-nums text-[#A6B5B0]">
                  {summary.totalItems} {summary.totalItems === 1 ? 'item' : 'items'} selected
                </p>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close shopping bag"
                className="flex h-10 w-10 items-center justify-center text-[#F5EFE4] transition-colors hover:text-[#D9B26F]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {items.length > 0 && (
              <div className="border-b border-white/10 bg-[#111D1B] px-6 py-3 text-xs text-[#A6B5B0]">
                {summary.freeDeliveryRemaining > 0 ? (
                  <span>
                    Add{' '}
                    <span className="font-medium tabular-nums text-[#D9B26F]">
                      {formatINR(summary.freeDeliveryRemaining)}
                    </span>{' '}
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
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <ShoppingBag className="h-10 w-10 text-[#D9B26F]/60" strokeWidth={1.25} />
                  <p className="mt-4 font-editorial text-2xl text-[#F5EFE4]">
                    Your bag is empty
                  </p>
                  <p className="mt-2 max-w-xs text-sm text-[#A6B5B0]">
                    Browse Men&apos;s, Women&apos;s, and Kids&apos; dresses to add items to your bag.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      closeDrawer();
                      navigate('/shop');
                    }}
                    className="mt-6 border border-[#D9B26F] bg-[#D9B26F] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B1312] transition-colors hover:bg-[#E8CB92]"
                  >
                    Browse Collection
                  </button>
                </div>
              ) : (
                <ul className="space-y-5">
                  {items.map((item) => (
                    <li
                      key={item.variantKey}
                      className="flex gap-4 border-b border-white/10 pb-5 last:border-b-0"
                    >
                      <Link
                        to={`/product/${item.productId}`}
                        onClick={closeDrawer}
                        className="h-24 w-20 shrink-0 overflow-hidden bg-[#172724]"
                      >
                        <ProductVisual
                          src={item.primaryImage}
                          alt={item.name}
                          silhouette={item.silhouette}
                          palette={item.atelierPalette}
                          viewMode={item.primaryImage ? 'photo' : 'silhouette'}
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={`/product/${item.productId}`}
                              onClick={closeDrawer}
                              className="truncate font-editorial text-lg text-[#F5EFE4] hover:text-[#D9B26F]"
                            >
                              {item.name}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.variantKey)}
                              aria-label={`Remove ${item.name}`}
                              className="p-1 text-[#A6B5B0] transition-colors hover:text-[#F5EFE4]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="mt-0.5 text-xs text-[#A6B5B0]">
                            Size: {item.selectedSize} · {item.selectedColor}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-white/15 bg-[#111D1B]">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.variantKey, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="flex h-8 w-8 items-center justify-center text-[#F5EFE4] hover:text-[#D9B26F]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs tabular-nums text-[#F5EFE4]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.variantKey, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="flex h-8 w-8 items-center justify-center text-[#F5EFE4] hover:text-[#D9B26F]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <p className="text-sm font-medium tabular-nums text-[#F5EFE4]">
                            {formatINR(item.price * item.quantity)}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-white/10 bg-[#111D1B] px-6 py-5">
                <div className="space-y-2 text-sm">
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
                  <div className="flex justify-between border-t border-white/10 pt-2.5 text-base font-semibold text-[#F5EFE4]">
                    <span>Total</span>
                    <span className="tabular-nums text-[#D9B26F]">
                      {formatINR(summary.finalTotal)}
                    </span>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      closeDrawer();
                      navigate('/cart');
                    }}
                    className="border border-white/25 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5EFE4] hover:border-[#D9B26F] hover:text-[#D9B26F] whitespace-nowrap"
                  >
                    View Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      closeDrawer();
                      navigate('/checkout');
                    }}
                    className="border border-[#D9B26F] bg-[#D9B26F] px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B1312] hover:bg-[#E8CB92] whitespace-nowrap"
                  >
                    Checkout
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
