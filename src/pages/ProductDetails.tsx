import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Minus, Plus, ShieldCheck, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ProductGrid } from '../components/ProductGrid';
import { ProductVisual } from '../components/ProductVisual';
import { WishlistButton } from '../components/WishlistButton';
import { SITE_CONFIG } from '../data/siteConfig';
import { getProductImagePosition } from '../data/products';
import { useCart } from '../hooks/useCart';
import { useCatalog } from '../hooks/useCatalog';
import { formatINR } from '../utils/currency';

export function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { products } = useCatalog();

  const product = products.find((p) => p.id === id);

  const [activeFrameIndex, setActiveFrameIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [validationError, setValidationError] = useState('');
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (product) {
      setActiveFrameIndex(0);
      setSelectedSize(product.sizes[0] ?? '');
      setSelectedColor(product.colors[0]?.name ?? '');
      setQuantity(1);
      setValidationError('');
      setAddedFeedback(false);
    }
  }, [product]);

  if (!product) {
    return (
      <div className="flex min-h-[75vh] flex-col items-center justify-center bg-[#0B1312] px-5 pt-24 text-center">
        <p className="text-xs uppercase tracking-[0.22em] text-[#D9B26F]">404 · Not Found</p>
        <h1 className="mt-3 font-editorial text-4xl text-[#F5EFE4]">
          Garment Not Found
        </h1>
        <p className="mt-2 max-w-md text-sm text-[#A6B5B0]">
          This piece may have moved or is no longer available in the current catalogue.
        </p>
        <Link
          to="/shop"
          className="mt-6 border border-[#D9B26F] bg-[#D9B26F] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B1312]"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const gallery = product.gallery;
  const activeFrame = gallery[activeFrameIndex] ?? gallery[0];

  const relatedProducts = products.filter(
    (p) => p.id !== product.id && (p.categorySlug === product.categorySlug || p.inStock)
  ).slice(0, 4);

  const handleAddToCart = (goToCheckout = false) => {
    if (!product.inStock) {
      setValidationError('This garment is currently out of stock.');
      return;
    }
    if (!selectedSize) {
      setValidationError('Please select a size before adding to bag.');
      return;
    }
    if (!selectedColor) {
      setValidationError('Please select a color before adding to bag.');
      return;
    }

    const res = addToCart(
      product,
      selectedSize,
      selectedColor,
      quantity,
      !goToCheckout
    );

    if (!res.ok) {
      setValidationError(res.error ?? 'Unable to add item.');
      return;
    }

    setValidationError('');
    if (goToCheckout) {
      navigate('/checkout');
    } else {
      setAddedFeedback(true);
      window.setTimeout(() => setAddedFeedback(false), 1800);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 40 && gallery.length > 1) {
      if (delta < 0) {
        setActiveFrameIndex((i) => (i + 1) % gallery.length);
      } else {
        setActiveFrameIndex((i) => (i - 1 + gallery.length) % gallery.length);
      }
    }
    setTouchStartX(null);
  };

  return (
    <div className="min-h-screen bg-[#0B1312] pt-24 pb-28 lg:pt-28 lg:pb-20">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Breadcrumb */}
        <div className="mb-8 flex items-center gap-3 text-xs text-[#A6B5B0]">
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#D9B26F]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Shop</span>
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={`/shop?category=${product.categorySlug}`}
            className="transition-colors hover:text-[#D9B26F]"
          >
            {product.category}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="truncate text-[#F5EFE4]">{product.name}</span>
        </div>

        {/* Main 2-Column PDP Split */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left: Gallery */}
          <div className="lg:col-span-7">
            <div className="lg:sticky lg:top-24">
              <div
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative aspect-[3/4] w-full overflow-hidden border border-white/10 bg-[#111D1B]"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeFrame?.id ?? activeFrameIndex}
                    initial={{ opacity: 0, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full w-full"
                  >
                    <ProductVisual
                      src={activeFrame?.src}
                      alt={product.name}
                      silhouette={product.silhouette}
                      palette={product.atelierPalette}
                      imagePosition={getProductImagePosition(product.id, activeFrame?.src)}
                      viewMode={activeFrame?.type ?? 'silhouette'}
                      fabricName={product.fabric}
                      craftName={product.fit}
                      priority
                    />
                  </motion.div>
                </AnimatePresence>

                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveFrameIndex((i) => (i - 1 + gallery.length) % gallery.length)
                      }
                      aria-label="Previous view"
                      className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-white/20 bg-[#0B1312]/80 text-[#F5EFE4] hover:border-[#D9B26F] hover:text-[#D9B26F]"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveFrameIndex((i) => (i + 1) % gallery.length)}
                      aria-label="Next view"
                      className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-white/20 bg-[#0B1312]/80 text-[#F5EFE4] hover:border-[#D9B26F] hover:text-[#D9B26F]"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnails */}
              <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
                {gallery.map((frame, index) => (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => setActiveFrameIndex(index)}
                    className={`group relative overflow-hidden border text-left transition-colors ${
                      activeFrameIndex === index
                        ? 'border-[#D9B26F]'
                        : 'border-white/10 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className="aspect-[3/4] w-full bg-[#111D1B]">
                      <ProductVisual
                        src={frame.src}
                        alt={`${product.name} — ${frame.label}`}
                        silhouette={product.silhouette}
                        palette={product.atelierPalette}
                        imagePosition={getProductImagePosition(product.id, frame.src)}
                        viewMode={frame.type}
                        fabricName={product.fabric}
                      />
                    </div>
                    <div className="bg-[#111D1B] px-2 py-1.5 text-[10px] uppercase tracking-[0.12em] text-[#A6B5B0] truncate">
                      {frame.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#D9B26F]">
                    {product.category}
                    {product.tags.length > 0 ? ` · ${product.tags.join(' / ')}` : ''}
                  </p>
                  <h1 className="mt-2 font-editorial text-3xl leading-tight text-[#F5EFE4] sm:text-4xl">
                    {product.name}
                  </h1>
                </div>
                <WishlistButton productId={product.id} productName={product.name} />
              </div>

              {/* Price & Stock */}
              <div className="mt-5 flex flex-wrap items-baseline gap-3 border-b border-white/10 pb-5">
                <span className="text-2xl font-semibold tabular-nums text-[#F5EFE4]">
                  {formatINR(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-base tabular-nums text-[#A6B5B0] line-through">
                    {formatINR(product.originalPrice)}
                  </span>
                )}
                {product.discountPercent && (
                  <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#D9B26F]">
                    {product.discountPercent}% Savings
                  </span>
                )}
                <span className="ml-auto text-xs uppercase tracking-[0.14em]">
                  {product.inStock ? (
                    <span className="text-[#D9B26F]">
                      {product.stockCount <= 5
                        ? `In Stock · Only ${product.stockCount} left`
                        : 'In Stock'}
                    </span>
                  ) : (
                    <span className="text-red-400">Out of Stock</span>
                  )}
                </span>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[#A6B5B0]">
                {product.description}
              </p>

              {/* Size Selector */}
              <div className="mt-7">
                <div className="flex items-center justify-between text-xs">
                  <span className="uppercase tracking-[0.16em] text-[#A6B5B0]">
                    Select Size: <strong className="text-[#F5EFE4]">{selectedSize}</strong>
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2.5">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      disabled={!product.inStock}
                      onClick={() => {
                        setSelectedSize(size);
                        setValidationError('');
                      }}
                      className={`min-h-[44px] min-w-[54px] border px-4 text-xs font-medium tracking-[0.08em] transition-colors whitespace-nowrap disabled:opacity-45 ${
                        selectedSize === size
                          ? 'border-[#D9B26F] bg-[#D9B26F] text-[#0B1312]'
                          : 'border-white/20 bg-[#111D1B] text-[#F5EFE4] hover:border-[#D9B26F]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Selector */}
              <div className="mt-6">
                <span className="block text-xs uppercase tracking-[0.16em] text-[#A6B5B0]">
                  Color: <strong className="text-[#F5EFE4]">{selectedColor}</strong>
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2.5">
                  {product.colors.map((color) => (
                    <button
                      key={color.name}
                      type="button"
                      disabled={!product.inStock}
                      onClick={() => {
                        setSelectedColor(color.name);
                        setValidationError('');
                        if (color.image) {
                          const matchIdx = gallery.findIndex(
                            (frame) => frame.src === color.image
                          );
                          if (matchIdx >= 0) {
                            setActiveFrameIndex(matchIdx);
                          }
                        }
                      }}
                      className={`flex min-h-[44px] items-center gap-2.5 border px-3 text-xs transition-colors disabled:opacity-45 ${
                        selectedColor === color.name
                          ? 'border-[#D9B26F] bg-[#172724] text-[#D9B26F]'
                          : 'border-white/15 bg-[#111D1B] text-[#F5EFE4] hover:border-white/40'
                      }`}
                    >
                      {color.image ? (
                        <img
                          src={color.image}
                          alt={color.name}
                          className="h-6 w-5 object-cover border border-white/20"
                        />
                      ) : (
                        <span
                          className="h-4 w-4 rounded-full border border-white/30"
                          style={{ backgroundColor: color.hex }}
                        />
                      )}
                      <span>{color.name}</span>
                      {selectedColor === color.name && <Check className="h-3.5 w-3.5" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity Selector */}
              <div className="mt-6 flex items-center gap-5">
                <span className="text-xs uppercase tracking-[0.16em] text-[#A6B5B0]">
                  Quantity
                </span>
                <div className="inline-flex items-center border border-white/20 bg-[#111D1B]">
                  <button
                    type="button"
                    disabled={!product.inStock || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex h-11 w-11 items-center justify-center text-[#F5EFE4] hover:text-[#D9B26F] disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-sm tabular-nums text-[#F5EFE4]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={!product.inStock}
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="Increase quantity"
                    className="flex h-11 w-11 items-center justify-center text-[#F5EFE4] hover:text-[#D9B26F] disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {validationError && (
                <p role="alert" className="mt-4 text-xs text-red-400">
                  {validationError}
                </p>
              )}

              {/* Primary CTAs */}
              <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={() => handleAddToCart(false)}
                  className="min-h-[48px] border border-[#D9B26F] bg-[#D9B26F] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B1312] transition-colors hover:bg-[#E8CB92] disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/10 disabled:text-[#A6B5B0] whitespace-nowrap"
                >
                  {!product.inStock
                    ? 'Out of Stock'
                    : addedFeedback
                      ? 'Added to Bag'
                      : 'Add to Bag'}
                </button>

                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={() => handleAddToCart(true)}
                  className="min-h-[48px] border border-white/25 bg-[#111D1B] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#F5EFE4] transition-colors hover:border-[#D9B26F] hover:text-[#D9B26F] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
                >
                  Buy Now
                </button>
              </div>

              {/* Specifications & Policies */}
              <div className="mt-8 divide-y divide-white/10 border-y border-white/10 text-sm">
                <div className="py-4">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#D9B26F]">
                    Fabric &amp; Fit
                  </p>
                  <p className="mt-1.5 text-[#F5EFE4]">
                    {product.fabric} · {product.fit}
                  </p>
                  <p className="mt-1 text-xs text-[#A6B5B0]">Care: {product.care}</p>
                </div>

                <div className="flex items-start gap-3 py-4">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#D9B26F]" />
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#F5EFE4]">
                      Delivery &amp; Order Confirmation
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#A6B5B0]">
                      Free shipping above {formatINR(SITE_CONFIG.freeDeliveryThreshold)}; standard {formatINR(SITE_CONFIG.standardDeliveryFee)} delivery otherwise. Confirmed directly via WhatsApp.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 py-4">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#D9B26F]" />
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#F5EFE4]">
                      Easy Exchange
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#A6B5B0]">
                      Unworn dresses, shirts, and trousers with original tags eligible for size exchange within 7 days.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Pieces */}
        {relatedProducts.length > 0 && (
          <section className="mt-24 border-t border-white/10 pt-16">
            <div className="flex items-end justify-between pb-8">
              <div>
                <span className="text-xs uppercase tracking-[0.22em] text-[#D9B26F]">
                  Complete the Look
                </span>
                <h2 className="mt-2 font-editorial text-3xl text-[#F5EFE4] sm:text-4xl">
                  You May Also Admire
                </h2>
              </div>
              <Link
                to="/shop"
                className="text-xs uppercase tracking-[0.16em] text-[#D9B26F] hover:text-[#F5EFE4] whitespace-nowrap"
              >
                View All
              </Link>
            </div>
            <ProductGrid products={relatedProducts} />
          </section>
        )}
      </div>

      {/* Sticky Mobile Add to Cart Bar (56px height) */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex h-14 items-center justify-between gap-3 border-t border-[#D9B26F]/25 bg-[#0B1312]/95 px-4 backdrop-blur-md lg:hidden">
        <div className="min-w-0">
          <p className="truncate text-xs text-[#A6B5B0]">{product.name}</p>
          <p className="text-sm font-semibold tabular-nums text-[#F5EFE4]">
            {formatINR(product.price)}
          </p>
        </div>
        <button
          type="button"
          disabled={!product.inStock}
          onClick={() => handleAddToCart(false)}
          className="h-10 shrink-0 border border-[#D9B26F] bg-[#D9B26F] px-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B1312] disabled:border-white/10 disabled:bg-white/10 disabled:text-[#A6B5B0] whitespace-nowrap"
        >
          {product.inStock ? 'Add to Bag' : 'Out of Stock'}
        </button>
      </div>
    </div>
  );
}
