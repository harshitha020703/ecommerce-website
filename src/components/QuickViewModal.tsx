import { AnimatePresence, motion } from 'motion/react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getProductImagePosition, type Product } from '../data/products';
import { useCart } from '../hooks/useCart';
import { formatINR } from '../utils/currency';
import { ProductVisual } from './ProductVisual';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] ?? '');
      setSelectedColor(product.colors[0]?.name ?? '');
      setQuantity(1);
      setError('');
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  const handleAdd = () => {
    if (!product) return;
    const res = addToCart(product, selectedSize, selectedColor, quantity, true);
    if (!res.ok) {
      setError(res.error ?? 'Unable to add garment.');
      return;
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {product && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view: ${product.name}`}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 grid max-h-[90vh] w-full max-w-3xl grid-cols-1 overflow-y-auto border border-[#D9B26F]/25 bg-[#111D1B] md:grid-cols-12"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quick view"
              className="absolute top-3 right-3 z-20 flex h-10 w-10 items-center justify-center bg-[#0B1312]/80 text-[#F5EFE4] hover:text-[#D9B26F]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="aspect-[3/4] bg-[#172724] md:col-span-5">
              <ProductVisual
                src={product.primaryImage}
                alt={product.name}
                silhouette={product.silhouette}
                palette={product.atelierPalette}
                imagePosition={getProductImagePosition(product.id, product.primaryImage)}
                viewMode={product.primaryImage ? 'photo' : 'silhouette'}
              />
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-7">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#D9B26F]">
                  {product.category}
                  {product.tags[0] ? ` · ${product.tags[0]}` : ''}
                </p>
                <h2 className="mt-2 font-editorial text-2xl text-[#F5EFE4] sm:text-3xl">
                  {product.name}
                </h2>

                <div className="mt-3 flex items-baseline gap-3">
                  <span className="text-xl font-semibold tabular-nums text-[#F5EFE4]">
                    {formatINR(product.price)}
                  </span>
                  {product.originalPrice && (
                    <span className="text-sm tabular-nums text-[#A6B5B0] line-through">
                      {formatINR(product.originalPrice)}
                    </span>
                  )}
                  {product.discountPercent && (
                    <span className="text-xs uppercase tracking-[0.12em] text-[#D9B26F]">
                      Save {product.discountPercent}%
                    </span>
                  )}
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#A6B5B0]">
                  {product.description}
                </p>

                {/* Size Selector */}
                <div className="mt-5">
                  <span className="block text-[11px] uppercase tracking-[0.16em] text-[#A6B5B0]">
                    Select Size: <strong className="text-[#F5EFE4]">{selectedSize}</strong>
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setSelectedSize(size);
                          setError('');
                        }}
                        className={`min-h-[40px] min-w-[46px] border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                          selectedSize === size
                            ? 'border-[#D9B26F] bg-[#D9B26F] text-[#0B1312]'
                            : 'border-white/15 bg-[#0B1312] text-[#F5EFE4] hover:border-[#D9B26F]/60'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color Selector */}
                <div className="mt-4">
                  <span className="block text-[11px] uppercase tracking-[0.16em] text-[#A6B5B0]">
                    Color: <strong className="text-[#F5EFE4]">{selectedColor}</strong>
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2.5">
                    {product.colors.map((col) => (
                      <button
                        key={col.name}
                        type="button"
                        onClick={() => {
                          setSelectedColor(col.name);
                          setError('');
                        }}
                        className={`flex min-h-[38px] items-center gap-2 border px-3 text-xs transition-colors ${
                          selectedColor === col.name
                            ? 'border-[#D9B26F] text-[#D9B26F]'
                            : 'border-white/15 text-[#A6B5B0] hover:border-white/35'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-white/30"
                          style={{ backgroundColor: col.hex }}
                        />
                        <span>{col.name}</span>
                        {selectedColor === col.name && <Check className="h-3 w-3" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quantity */}
                <div className="mt-4 flex items-center gap-4">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[#A6B5B0]">
                    Quantity
                  </span>
                  <div className="inline-flex items-center border border-white/15 bg-[#0B1312]">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="flex h-9 w-9 items-center justify-center text-[#F5EFE4] hover:text-[#D9B26F]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-9 text-center text-xs tabular-nums text-[#F5EFE4]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                      aria-label="Increase quantity"
                      className="flex h-9 w-9 items-center justify-center text-[#F5EFE4] hover:text-[#D9B26F]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {error && <p className="mt-3 text-xs text-red-400">{error}</p>}
              </div>

              <div className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row">
                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={handleAdd}
                  className="flex-1 border border-[#D9B26F] bg-[#D9B26F] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B1312] transition-colors hover:bg-[#E8CB92] disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/10 disabled:text-[#A6B5B0] whitespace-nowrap"
                >
                  {product.inStock ? 'Add to Bag' : 'Out of Stock'}
                </button>
                <Link
                  to={`/product/${product.id}`}
                  onClick={onClose}
                  className="flex items-center justify-center border border-white/20 px-5 py-3 text-xs uppercase tracking-[0.16em] text-[#F5EFE4] transition-colors hover:border-[#D9B26F] hover:text-[#D9B26F] whitespace-nowrap"
                >
                  Full Details
                </Link>
                {product.inStock && (
                  <button
                    type="button"
                    onClick={() => {
                      const res = addToCart(product, selectedSize, selectedColor, quantity, false);
                      if (res.ok) {
                        onClose();
                        navigate('/checkout');
                      }
                    }}
                    className="border border-[#D9B26F]/50 px-5 py-3 text-xs uppercase tracking-[0.16em] text-[#D9B26F] transition-colors hover:bg-[#D9B26F]/10 whitespace-nowrap"
                  >
                    Buy Now
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
