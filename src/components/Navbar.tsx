import { AnimatePresence, motion } from 'motion/react';
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SITE_CONFIG } from '../data/siteConfig';
import { useCart } from '../hooks/useCart';
import { useWishlist } from '../hooks/useWishlist';
import { SearchBar } from './SearchBar';

const NAV_LINKS = [
  { label: 'All Dresses', to: '/shop' },
  { label: 'Men', to: '/shop?category=men' },
  { label: 'Women', to: '/shop?category=women' },
  { label: 'Kids', to: '/shop?category=kids' },
  { label: 'Contact', to: '/contact' },
];

export function Navbar() {
  const { summary, openDrawer } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { pathname, search } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const isHome = pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname, search]);

  const isLinkActive = (to: string) => {
    if (to === '/shop') return pathname === '/shop' && !search.includes('category=');
    if (to.includes('category=men')) return pathname === '/shop' && search.includes('category=men');
    if (to.includes('category=women')) return pathname === '/shop' && search.includes('category=women');
    if (to.includes('category=kids')) return pathname === '/shop' && search.includes('category=kids');
    return pathname === to;
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          isHome && !scrolled
            ? 'bg-gradient-to-b from-[#0B1312]/90 via-[#0B1312]/55 to-transparent'
            : 'border-b border-[#D9B26F]/20 bg-[#0B1312]/95 backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex h-18 max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-12">
          {/* Left: Mobile Menu + Brand Wordmark */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center text-[#F5EFE4] hover:text-[#D9B26F] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link
              to="/"
              className="font-editorial text-xl tracking-[0.16em] text-[#F5EFE4] transition-colors hover:text-[#D9B26F] sm:text-2xl whitespace-nowrap"
            >
              {SITE_CONFIG.brandName}
            </Link>
          </div>

          {/* Center: Desktop Nav */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((item) => {
              const active = isLinkActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative py-1 text-xs font-medium uppercase tracking-[0.18em] transition-colors whitespace-nowrap ${
                    active ? 'text-[#D9B26F]' : 'text-[#F5EFE4]/85 hover:text-[#D9B26F]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      className="absolute inset-x-0 -bottom-0.5 h-px bg-[#D9B26F]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Search, Wishlist, Shopping Bag */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search collection"
              className="flex h-10 w-10 items-center justify-center text-[#F5EFE4] transition-colors hover:text-[#D9B26F]"
            >
              <Search className="h-4 w-4" />
            </button>

            <Link
              to="/wishlist"
              aria-label={`Wishlist (${wishlistCount})`}
              className="relative flex h-10 w-10 items-center justify-center text-[#F5EFE4] transition-colors hover:text-[#D9B26F]"
            >
              <Heart className="h-4 w-4" />
              {wishlistCount > 0 && (
                <span className="absolute top-1.5 right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D9B26F] px-1 text-[10px] font-semibold tabular-nums text-[#0B1312]">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Shopping bag (${summary.totalItems})`}
              className="relative flex h-10 items-center gap-2 border border-[#D9B26F]/35 bg-[#111D1B]/90 px-3 text-xs uppercase tracking-[0.14em] text-[#F5EFE4] transition-colors hover:border-[#D9B26F] hover:text-[#D9B26F]"
            >
              <ShoppingBag className="h-4 w-4 text-[#D9B26F]" />
              <span className="hidden sm:inline">Bag</span>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={summary.totalItems}
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.7, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="tabular-nums text-[#D9B26F]"
                >
                  ({summary.totalItems})
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 left-0 flex w-[82%] max-w-xs flex-col border-r border-[#D9B26F]/25 bg-[#0B1312] p-6"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="font-editorial text-xl tracking-[0.14em] text-[#F5EFE4]">
                  {SITE_CONFIG.brandName}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="flex h-9 w-9 items-center justify-center text-[#A6B5B0] hover:text-[#D9B26F]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="mt-6 flex flex-1 flex-col gap-1">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex min-h-[44px] items-center border-b border-white/5 text-sm uppercase tracking-[0.16em] ${
                      isLinkActive(item.to) ? 'text-[#D9B26F]' : 'text-[#F5EFE4]'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  to="/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center border-b border-white/5 text-sm uppercase tracking-[0.16em] text-[#F5EFE4]"
                >
                  Wishlist ({wishlistCount})
                </Link>
                <Link
                  to="/cart"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center border-b border-white/5 text-sm uppercase tracking-[0.16em] text-[#F5EFE4]"
                >
                  Shopping Bag ({summary.totalItems})
                </Link>
              </nav>

              <div className="border-t border-white/10 pt-4 text-xs text-[#A6B5B0]">
                <p className="text-[#F5EFE4]">{SITE_CONFIG.phonePlaceholder}</p>
                <p className="mt-1 leading-relaxed">{SITE_CONFIG.addressPlaceholder}</p>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <SearchBar isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
