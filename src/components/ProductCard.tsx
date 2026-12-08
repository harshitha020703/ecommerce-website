import { motion } from 'motion/react';
import { Eye, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getProductImagePosition, type Product } from '../data/products';
import { useCart } from '../hooks/useCart';
import { formatINR } from '../utils/currency';
import { ProductVisual } from './ProductVisual';
import { WishlistButton } from './WishlistButton';

interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product) => void;
  index?: number;
}

export function ProductCard({ product, onQuickView, index = 0 }: ProductCardProps) {
  const { addToCart } = useCart();
  const imagePosition = getProductImagePosition(product.id, product.primaryImage);

  const secondaryPhoto =
    product.galleryImages?.[1] ??
    product.gallery?.find(
      (frame) => frame.type === 'photo' && frame.src && frame.src !== product.primaryImage
    )?.src;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.inStock) return;
    addToCart(
      product,
      product.sizes[0] ?? 'Free Size',
      product.colors[0]?.name ?? 'Classic',
      1,
      true
    );
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.42,
        delay: Math.min(index * 0.04, 0.22),
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group flex flex-col border border-white/10 bg-[#111D1B] transition-colors duration-300 hover:border-[#D9B26F]/55"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#172724]">
        <Link to={`/product/${product.id}`} className="relative block h-full w-full">
          <ProductVisual
            src={product.primaryImage}
            alt={product.name}
            silhouette={product.silhouette}
            palette={product.atelierPalette}
            imagePosition={imagePosition}
            viewMode={product.primaryImage ? 'photo' : 'silhouette'}
            className="transition-transform duration-700 ease-out group-hover:scale-105"
          />

          {secondaryPhoto && (
            <img
              src={secondaryPhoto}
              alt={`${product.name} alternate view`}
              referrerPolicy="no-referrer"
              loading="lazy"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-0 transition-all duration-500 ease-out group-hover:scale-105 group-hover:opacity-100"
            />
          )}
        </Link>

        {/* Top Row: Badges + Wishlist */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-2.5">
          {!product.inStock ? (
            <span className="border border-white/15 bg-[#0B1312]/90 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A6B5B0]">
              Out of Stock
            </span>
          ) : product.tags[0] ? (
            <span className="border border-[#D9B26F]/40 bg-[#0B1312]/85 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D9B26F]">
              {product.tags[0]}
            </span>
          ) : (
            <span />
          )}

          <div className="pointer-events-auto">
            <WishlistButton productId={product.id} productName={product.name} />
          </div>
        </div>
      </div>

      {/* Product Info */}
      <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#D9B26F] truncate">
            {product.category}
          </p>
          <Link
            to={`/product/${product.id}`}
            className="mt-1 block font-editorial text-lg leading-snug text-[#F5EFE4] transition-colors hover:text-[#D9B26F] sm:text-xl"
          >
            {product.name}
          </Link>
        </div>

        <div className="mt-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-2 tabular-nums">
              <span className="text-base font-semibold text-[#F5EFE4]">
                {formatINR(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-xs text-[#A6B5B0] line-through">
                  {formatINR(product.originalPrice)}
                </span>
              )}
              {product.discountPercent && (
                <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#D9B26F]">
                  -{product.discountPercent}%
                </span>
              )}
            </div>

            {product.colors.length > 1 && (
              <div className="flex items-center gap-1">
                {product.colors.slice(0, 4).map((col) => (
                  <span
                    key={col.name}
                    title={col.name}
                    className="h-2.5 w-2.5 rounded-full border border-white/25"
                    style={{ backgroundColor: col.hex }}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => onQuickView(product)}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 border border-white/15 bg-[#0B1312] px-2.5 text-[11px] uppercase tracking-[0.12em] text-[#F5EFE4] transition-colors hover:border-[#D9B26F] hover:text-[#D9B26F] whitespace-nowrap"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Quick View</span>
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              disabled={!product.inStock}
              onClick={handleQuickAdd}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 border border-[#D9B26F] bg-[#D9B26F] px-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0B1312] transition-colors hover:bg-[#E8CB92] disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/10 disabled:text-[#A6B5B0] whitespace-nowrap"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>{product.inStock ? 'Add' : 'Sold Out'}</span>
            </motion.button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
