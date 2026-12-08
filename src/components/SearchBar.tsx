import { AnimatePresence, motion } from 'motion/react';
import { Search, X } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProductImagePosition } from '../data/products';
import { useCatalog } from '../hooks/useCatalog';
import { formatINR } from '../utils/currency';
import { ProductVisual } from './ProductVisual';

interface SearchBarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchBar({ isOpen, onClose }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { products } = useCatalog();

  useEffect(() => {
    if (isOpen) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 80);
      return () => window.clearTimeout(t);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 4);
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.subCategory.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.fabric.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [products, query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    onClose();
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex flex-col bg-[#0B1312]/95 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Search collection"
        >
          <div className="mx-auto w-full max-w-4xl px-5 pt-6 pb-10 sm:px-8 sm:pt-10">
            <div className="flex items-center justify-between border-b border-[#D9B26F]/25 pb-4">
              <span className="text-xs uppercase tracking-[0.22em] text-[#D9B26F]">
                Search Catalogue
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="flex h-10 w-10 items-center justify-center text-[#F5EFE4] transition-colors hover:text-[#D9B26F] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D9B26F]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6">
              <div className="relative flex items-center border-b border-white/20 pb-3 focus-within:border-[#D9B26F]">
                <Search className="mr-3 h-5 w-5 shrink-0 text-[#D9B26F]" />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search baggy pants, tees, formal shirts, dresses, sarees..."
                  className="w-full bg-transparent font-editorial text-2xl text-[#F5EFE4] placeholder:text-[#A6B5B0]/60 focus:outline-none sm:text-3xl"
                />
                {query && (
                  <button
                    type="submit"
                    className="ml-3 shrink-0 border border-[#D9B26F] px-4 py-2 text-xs uppercase tracking-[0.16em] text-[#D9B26F] transition-colors hover:bg-[#D9B26F] hover:text-[#0B1312] whitespace-nowrap"
                  >
                    View All
                  </button>
                )}
              </div>
            </form>

            <div className="mt-8">
              <p className="text-xs uppercase tracking-[0.18em] text-[#A6B5B0]">
                {query.trim() ? `Matching Pieces (${matches.length})` : 'Popular Picks'}
              </p>

              {matches.length === 0 ? (
                <div className="mt-8 border border-white/10 bg-[#111D1B] p-8 text-center">
                  <p className="font-editorial text-2xl text-[#F5EFE4]">
                    No items matched &quot;{query}&quot;
                  </p>
                  <p className="mt-2 text-sm text-[#A6B5B0]">
                    Try searching for Oversized Tee, Baggy Pants, Formal Shirt, Western Dress, Lehenga, Saree, or Sherwani.
                  </p>
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {matches.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        navigate(`/product/${product.id}`);
                      }}
                      className="group flex items-center gap-4 border border-white/10 bg-[#111D1B] p-3 text-left transition-colors hover:border-[#D9B26F]/50"
                    >
                      <div className="h-20 w-16 shrink-0 overflow-hidden bg-[#172724]">
                        <ProductVisual
                          src={product.primaryImage}
                          alt={product.name}
                          silhouette={product.silhouette}
                          palette={product.atelierPalette}
                          imagePosition={getProductImagePosition(product.id, product.primaryImage)}
                          viewMode={product.primaryImage ? 'photo' : 'silhouette'}
                          className="transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] uppercase tracking-[0.14em] text-[#D9B26F]">
                          {product.category}
                        </p>
                        <p className="mt-0.5 truncate font-editorial text-lg text-[#F5EFE4]">
                          {product.name}
                        </p>
                        <p className="mt-1 text-sm tabular-nums text-[#A6B5B0]">
                          {formatINR(product.price)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
