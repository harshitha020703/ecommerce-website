import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductVisual } from '../components/ProductVisual';
import type { Product } from '../data/products';
import { useCart } from '../hooks/useCart';
import { useCatalog } from '../hooks/useCatalog';
import { useWishlist } from '../hooks/useWishlist';
import { formatINR } from '../utils/currency';

export function Wishlist() {
  const { wishlistIds, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { products } = useCatalog();

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});

  const handleMoveToCart = (product: Product) => {
    if (!product.inStock) return;
    const size = selectedSizes[product.id] ?? product.sizes[0] ?? 'Free Size';
    const color = product.colors[0]?.name ?? 'Classic';
    const res = addToCart(product, size, color, 1, true);
    if (res.ok) {
      removeFromWishlist(product.id);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1312] pt-24 pb-24 lg:pt-28">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs uppercase tracking-[0.24em] text-[#D9B26F]">
              Saved Wardrobe
            </span>
            <h1 className="mt-2 font-editorial text-4xl text-[#F5EFE4] sm:text-5xl">
              Your Wishlist
            </h1>
            <p className="mt-2 text-sm tabular-nums text-[#A6B5B0]">
              {savedProducts.length} {savedProducts.length === 1 ? 'piece' : 'pieces'} curated
            </p>
          </div>

          {savedProducts.length > 0 && (
            <button
              type="button"
              onClick={clearWishlist}
              className="self-start border border-white/20 px-4 py-2.5 text-xs uppercase tracking-[0.16em] text-[#A6B5B0] transition-colors hover:border-[#D9B26F] hover:text-[#F5EFE4] sm:self-auto"
            >
              Clear Wishlist
            </button>
          )}
        </div>

        {savedProducts.length === 0 ? (
          <div className="mt-14 border border-white/10 bg-[#111D1B] px-6 py-20 text-center">
            <Heart className="mx-auto h-10 w-10 text-[#D9B26F]/65" strokeWidth={1.25} />
            <h2 className="mt-5 font-editorial text-3xl text-[#F5EFE4]">
              Your wishlist is currently empty
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#A6B5B0]">
              Tap the heart icon on any garment while browsing to curate your personal edit here.
            </p>
            <Link
              to="/shop"
              className="mt-7 inline-flex border border-[#D9B26F] bg-[#D9B26F] px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B1312] transition-colors hover:bg-[#E8CB92]"
            >
              Explore Collection
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {savedProducts.map((product) => {
              const activeSize = selectedSizes[product.id] ?? product.sizes[0] ?? 'Free Size';

              return (
                <article
                  key={product.id}
                  className="flex flex-col border border-white/10 bg-[#172724]"
                >
                  <Link
                    to={`/product/${product.id}`}
                    className="relative aspect-[3/4] w-full overflow-hidden bg-[#111D1B]"
                  >
                    <ProductVisual
                      src={product.primaryImage}
                      alt={product.name}
                      silhouette={product.silhouette}
                      palette={product.atelierPalette}
                      viewMode={product.primaryImage ? 'photo' : 'silhouette'}
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[11px] uppercase tracking-[0.14em] text-[#D9B26F]">
                          {product.category}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromWishlist(product.id)}
                          aria-label={`Remove ${product.name} from wishlist`}
                          className="text-[#A6B5B0] transition-colors hover:text-[#F5EFE4]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <Link
                        to={`/product/${product.id}`}
                        className="mt-1 block font-editorial text-xl text-[#F5EFE4] hover:text-[#D9B26F]"
                      >
                        {product.name}
                      </Link>

                      <p className="mt-2 text-sm font-semibold tabular-nums text-[#F5EFE4]">
                        {formatINR(product.price)}
                      </p>

                      {product.sizes.length > 1 && (
                        <div className="mt-3">
                          <label
                            htmlFor={`wl-size-${product.id}`}
                            className="block text-[10px] uppercase tracking-[0.14em] text-[#A6B5B0]"
                          >
                            Size
                          </label>
                          <select
                            id={`wl-size-${product.id}`}
                            value={activeSize}
                            onChange={(e) =>
                              setSelectedSizes((prev) => ({
                                ...prev,
                                [product.id]: e.target.value,
                              }))
                            }
                            className="mt-1 w-full border border-white/15 bg-[#111D1B] px-2.5 py-2 text-xs text-[#F5EFE4] focus:border-[#D9B26F] focus:outline-none"
                          >
                            {product.sizes.map((sz) => (
                              <option key={sz} value={sz}>
                                {sz}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={!product.inStock}
                      onClick={() => handleMoveToCart(product)}
                      className="mt-4 flex min-h-[42px] w-full items-center justify-center gap-2 border border-[#D9B26F] bg-[#D9B26F] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B1312] transition-colors hover:bg-[#E8CB92] disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/10 disabled:text-[#A6B5B0]"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>{product.inStock ? 'Move to Bag' : 'Out of Stock'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
