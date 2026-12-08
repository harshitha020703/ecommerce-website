import { motion } from 'motion/react';
import { ArrowRight, MapPin } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Hero } from '../components/Hero';
import { ProductGrid } from '../components/ProductGrid';
import { CATEGORIES } from '../data/categories';
import { SITE_CONFIG } from '../data/siteConfig';
import { useCatalog } from '../hooks/useCatalog';

type HomeTab = 'all' | 'men' | 'women' | 'kids';
type HomeSort = 'featured' | 'price-asc' | 'price-desc';

const MARQUEE_ITEMS = [
  'Oversized Tees & Gen-Z Outfits',
  'Baggy Pants & Cargos',
  'Western Dresses & Blazers',
  "Men's Formal Shirts",
  'Indian Sarees, Lehengas & Sherwanis',
  'Market Road · Mancherial',
];

export function Home() {
  const { products } = useCatalog();
  const [activeTab, setActiveTab] = useState<HomeTab>('all');
  const [sortBy, setSortBy] = useState<HomeSort>('featured');

  const visibleProducts = useMemo(() => {
    const filtered =
      activeTab === 'all'
        ? products
        : products.filter((p) => p.categorySlug === activeTab);

    const list = [...filtered];
    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else {
      list.sort((a, b) => b.popularityScore - a.popularityScore);
    }
    return list;
  }, [activeTab, products, sortBy]);

  const menCount = products.filter((p) => p.categorySlug === 'men').length;
  const womenCount = products.filter((p) => p.categorySlug === 'women').length;
  const kidsCount = products.filter((p) => p.categorySlug === 'kids').length;

  return (
    <div className="bg-[#0B1312] text-[#F5EFE4]">
      {/* 1. Animated Luxury Hero Carousel */}
      <Hero />

      {/* Marquee Ribbon */}
      <div
        aria-label="Store highlights"
        className="overflow-hidden border-y border-[#D9B26F]/25 bg-[#111D1B] py-3"
      >
        <div className="animate-marquee flex items-center gap-8 text-xs uppercase tracking-[0.22em] text-[#D9B26F]">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={`${item}-${idx}`} className="flex items-center gap-8 whitespace-nowrap">
              <span>{item}</span>
              <span aria-hidden="true" className="text-[#D9B26F]/45">◆</span>
            </span>
          ))}
        </div>
      </div>

      {/* 2. Department Showcase (Men / Women / Kids) */}
      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs uppercase tracking-[0.24em] text-[#D9B26F]">
              Curated Departments
            </span>
            <h2 className="mt-2 font-editorial text-3xl text-[#F5EFE4] sm:text-4xl">
              Dresses for Every Occasion
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#D9B26F] transition-colors hover:text-[#F5EFE4]"
          >
            <span>Explore Full Catalogue</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-7">
          {CATEGORIES.map((category, idx) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <Link
                to={`/shop?category=${category.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden border border-white/10 bg-[#111D1B] transition-colors hover:border-[#D9B26F]/60"
              >
                <img
                  src={category.image}
                  alt={category.name}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1312] via-[#0B1312]/35 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-6">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#D9B26F]">
                    {category.subtitle}
                  </p>
                  <h3 className="mt-1.5 font-editorial text-3xl text-[#F5EFE4]">
                    {category.name}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#A6B5B0]">
                    {category.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#D9B26F] transition-transform group-hover:translate-x-1">
                    <span>View Edit</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. Live Store Catalogue Grid */}
      <section id="catalogue" className="border-t border-white/10 bg-[#0B1312] py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-5 border-b border-white/10 pb-6 md:flex-row md:items-end">
            <div>
              <span className="text-xs uppercase tracking-[0.24em] text-[#D9B26F]">
                Complete Store Collection
              </span>
              <h2 className="mt-2 font-editorial text-3xl text-[#F5EFE4] sm:text-4xl">
                Men&apos;s, Women&apos;s &amp; Kids&apos; Dresses ({visibleProducts.length})
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex flex-wrap border border-white/15 bg-[#111D1B] p-1">
                {[
                  { id: 'all', label: `All (${products.length})` },
                  { id: 'men', label: `Men (${menCount})` },
                  { id: 'women', label: `Women (${womenCount})` },
                  { id: 'kids', label: `Kids (${kidsCount})` },
                ].map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id as HomeTab)}
                      className={`relative min-h-[38px] px-3.5 text-xs uppercase tracking-[0.14em] transition-colors whitespace-nowrap ${
                        isActive ? 'text-[#0B1312] font-semibold' : 'text-[#A6B5B0] hover:text-[#F5EFE4]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="home-category-tab"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 bg-[#D9B26F]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as HomeSort)}
                className="min-h-[42px] border border-white/15 bg-[#111D1B] px-3.5 text-xs text-[#F5EFE4] focus:border-[#D9B26F] focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="mt-8">
            <ProductGrid products={visibleProducts} />
          </div>
        </div>
      </section>

      {/* 4. Showroom Info Banner */}
      <section className="border-t border-[#D9B26F]/20 bg-[#111D1B]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-5 py-12 sm:px-8 md:flex-row md:items-center lg:px-12">
          <div className="flex items-start gap-4">
            <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#D9B26F]" />
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#D9B26F]">
                Visit Our Showroom
              </p>
              <p className="mt-1.5 font-editorial text-2xl text-[#F5EFE4]">
                {SITE_CONFIG.brandName} · {SITE_CONFIG.addressPlaceholder}
              </p>
              <p className="mt-1 text-xs text-[#A6B5B0]">
                {SITE_CONFIG.phonePlaceholder} · {SITE_CONFIG.businessHoursPlaceholder}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={SITE_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center border border-[#D9B26F] bg-[#D9B26F] px-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B1312] transition-colors hover:bg-[#E8CB92] whitespace-nowrap"
            >
              {SITE_CONFIG.instagramHandle}
            </a>
            <Link
              to="/contact"
              className="inline-flex min-h-[44px] items-center border border-white/25 px-5 text-xs uppercase tracking-[0.16em] text-[#F5EFE4] transition-colors hover:border-[#D9B26F] hover:text-[#D9B26F] whitespace-nowrap"
            >
              Contact &amp; Directions
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
