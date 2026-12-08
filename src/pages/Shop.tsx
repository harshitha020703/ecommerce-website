import { motion } from 'motion/react';
import { Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductGrid } from '../components/ProductGrid';
import { ALL_SIZES } from '../data/products';
import { useCatalog } from '../hooks/useCatalog';

type SortOption = 'popularity' | 'price-asc' | 'price-desc';
type PriceBucket = 'all' | 'under-1500' | '1500-3000' | 'above-3000';

export function Shop() {
  const { products } = useCatalog();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') ?? 'all';
  const initialType = searchParams.get('type') ?? 'all';
  const initialQuery = searchParams.get('q') ?? '';

  const [categoryFilter, setCategoryFilter] = useState<string>(initialCategory);
  const [typeFilter, setTypeFilter] = useState<string>(initialType);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [priceBucket, setPriceBucket] = useState<PriceBucket>('all');
  const [sizeFilter, setSizeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('popularity');

  useEffect(() => {
    setCategoryFilter(searchParams.get('category') ?? 'all');
    setTypeFilter(searchParams.get('type') ?? 'all');
    setSearchQuery(searchParams.get('q') ?? '');
  }, [searchParams]);

  const availableTypes = useMemo(() => {
    const seen = new Set<string>();
    const types: string[] = [];
    products.forEach((product) => {
      if (categoryFilter !== 'all' && product.categorySlug !== categoryFilter) {
        return;
      }
      const clean = product.subCategory.trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      types.push(clean);
    });
    return types.sort((a, b) => a.localeCompare(b));
  }, [categoryFilter, products]);

  const handleCategoryChange = (slug: string) => {
    setCategoryFilter(slug);
    setTypeFilter('all');
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') {
      next.delete('category');
    } else {
      next.set('category', slug);
    }
    next.delete('type');
    setSearchParams(next, { replace: true });
  };

  const handleTypeChange = (nextType: string) => {
    setTypeFilter(nextType);
    const next = new URLSearchParams(searchParams);
    if (nextType === 'all') {
      next.delete('type');
    } else {
      next.set('type', nextType);
    }
    setSearchParams(next, { replace: true });
  };

  const resetAllFilters = () => {
    setCategoryFilter('all');
    setTypeFilter('all');
    setSearchQuery('');
    setPriceBucket('all');
    setSizeFilter('all');
    setSortBy('popularity');
    setSearchParams({}, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((product) => {
      if (categoryFilter !== 'all' && product.categorySlug !== categoryFilter) {
        return false;
      }
      if (
        typeFilter !== 'all' &&
        product.subCategory.trim().toLowerCase() !== typeFilter.toLowerCase()
      ) {
        return false;
      }
      if (q) {
        const match =
          product.name.toLowerCase().includes(q) ||
          product.category.toLowerCase().includes(q) ||
          product.subCategory.toLowerCase().includes(q) ||
          product.description.toLowerCase().includes(q) ||
          product.fabric.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (priceBucket === 'under-1500' && product.price >= 1500) return false;
      if (
        priceBucket === '1500-3000' &&
        (product.price < 1500 || product.price > 3000)
      ) {
        return false;
      }
      if (priceBucket === 'above-3000' && product.price <= 3000) return false;
      if (sizeFilter !== 'all' && !product.sizes.includes(sizeFilter)) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else {
      sorted.sort((a, b) => b.popularityScore - a.popularityScore);
    }
    return sorted;
  }, [categoryFilter, priceBucket, products, searchQuery, sizeFilter, sortBy, typeFilter]);

  const pageTitle =
    categoryFilter === 'men'
      ? "Men's Collection"
      : categoryFilter === 'women'
        ? "Women's Collection"
        : categoryFilter === 'kids'
          ? "Kids' Collection"
          : 'All Dresses';

  const pageSubtitle =
    categoryFilter === 'men'
      ? 'Oversized t-shirts, baggy cargos, formal shirts, jackets, kurtas & wedding sherwanis.'
      : categoryFilter === 'women'
        ? 'Western satin dresses, Gen-Z parachute co-ords, lehengas, Anarkalis & silk sarees.'
        : categoryFilter === 'kids'
          ? 'Oversized streetwear sets, tailored blazers, party frocks & Indian festive wear.'
          : "Explore Gen-Z streetwear, formal wear, Western dresses & Indian traditional couture.";

  const hasFilters =
    categoryFilter !== 'all' ||
    typeFilter !== 'all' ||
    priceBucket !== 'all' ||
    sizeFilter !== 'all' ||
    searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen bg-[#0B1312] pt-24 pb-20 lg:pt-28">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="border-b border-white/10 pb-6">
          <span className="text-xs uppercase tracking-[0.22em] text-[#D9B26F]">
            BHAGAWAN DRESSES
          </span>
          <h1 className="mt-2 font-editorial text-4xl text-[#F5EFE4] text-balance sm:text-5xl">
            {pageTitle}
          </h1>
          <p className="mt-2 text-sm text-[#A6B5B0]">{pageSubtitle}</p>
        </div>

        {/* Single-Strip Filter Toolbar */}
        <div className="mt-6 flex flex-col gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            {[
              { slug: 'all', label: 'All' },
              { slug: 'men', label: 'Men' },
              { slug: 'women', label: 'Women' },
              { slug: 'kids', label: 'Kids' },
            ].map((cat) => {
              const isActive = categoryFilter === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => handleCategoryChange(cat.slug)}
                  className={`relative min-h-[40px] border px-4 text-xs font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'border-[#D9B26F] text-[#0B1312]'
                      : 'border-white/15 bg-[#111D1B] text-[#F5EFE4] hover:border-[#D9B26F]/60'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="shop-category-highlight"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-[#D9B26F]"
                    />
                  )}
                  <span className="relative z-10">{cat.label}</span>
                </button>
              );
            })}

            {availableTypes.length > 0 && (
              <select
                aria-label="Filter by category type"
                value={typeFilter}
                onChange={(e) => handleTypeChange(e.target.value)}
                className="min-h-[40px] border border-white/15 bg-[#111D1B] px-3 text-xs text-[#F5EFE4] focus:border-[#D9B26F] focus:outline-none"
              >
                <option value="all">All Types</option>
                {availableTypes.map((typeName) => (
                  <option key={typeName} value={typeName}>
                    {typeName}
                  </option>
                ))}
              </select>
            )}

            <select
              aria-label="Filter by price"
              value={priceBucket}
              onChange={(e) => setPriceBucket(e.target.value as PriceBucket)}
              className="min-h-[40px] border border-white/15 bg-[#111D1B] px-3 text-xs text-[#F5EFE4] focus:border-[#D9B26F] focus:outline-none"
            >
              <option value="all">All Prices</option>
              <option value="under-1500">Under ₹1,500</option>
              <option value="1500-3000">₹1,500 – ₹3,000</option>
              <option value="above-3000">Above ₹3,000</option>
            </select>

            <select
              aria-label="Filter by size"
              value={sizeFilter}
              onChange={(e) => setSizeFilter(e.target.value)}
              className="min-h-[40px] border border-white/15 bg-[#111D1B] px-3 text-xs text-[#F5EFE4] focus:border-[#D9B26F] focus:outline-none"
            >
              <option value="all">All Sizes</option>
              {ALL_SIZES.map((sz) => (
                <option key={sz} value={sz}>
                  Size {sz}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-56 sm:flex-none">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#A6B5B0]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search baggy pants, tees, formal shirts, sarees..."
                className="min-h-[40px] w-full border border-white/15 bg-[#111D1B] pr-3 pl-9 text-xs text-[#F5EFE4] placeholder:text-[#A6B5B0]/60 focus:border-[#D9B26F] focus:outline-none"
              />
            </div>

            <select
              aria-label="Sort items"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="min-h-[40px] border border-white/15 bg-[#111D1B] px-3 text-xs text-[#F5EFE4] focus:border-[#D9B26F] focus:outline-none"
            >
              <option value="popularity">Popular</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="min-h-[40px] border border-white/20 px-3 text-xs text-[#D9B26F] hover:border-[#D9B26F]"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Product Grid */}
        <div className="mt-8">
          {filteredProducts.length === 0 ? (
            <div className="border border-white/10 bg-[#111D1B] px-6 py-16 text-center">
              <p className="font-editorial text-2xl text-[#F5EFE4]">
                No items match your selection
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-5 border border-[#D9B26F] bg-[#D9B26F] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B1312]"
              >
                Show All Items
              </button>
            </div>
          ) : (
            <ProductGrid products={filteredProducts} />
          )}
        </div>
      </div>
    </div>
  );
}
