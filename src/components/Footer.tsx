import { Instagram } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '../data/siteConfig';

export function Footer() {
  return (
    <footer className="border-t border-[#D9B26F]/20 bg-[#0B1312] text-[#F5EFE4]">
      <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Brand */}
          <div>
            <Link to="/" className="font-editorial text-2xl tracking-[0.18em] text-[#F5EFE4]">
              {SITE_CONFIG.brandName}
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#A6B5B0]">
              Men&apos;s formal, baggy &amp; floral shirts and trousers, women&apos;s lehengas &amp; dresses, and kids&apos; frocks &amp; festive wear.
            </p>
            <a
              href={SITE_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 border border-[#D9B26F]/40 px-4 py-2 text-xs uppercase tracking-[0.16em] text-[#D9B26F] transition-colors hover:bg-[#D9B26F] hover:text-[#0B1312]"
            >
              <Instagram className="h-4 w-4" />
              <span>{SITE_CONFIG.instagramHandle}</span>
            </a>
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D9B26F]">
              Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#A6B5B0]">
              <li>
                <Link to="/shop?category=men" className="hover:text-[#F5EFE4]">
                  Men&apos;s Wear
                </Link>
              </li>
              <li>
                <Link to="/shop?category=women" className="hover:text-[#F5EFE4]">
                  Women&apos;s Wear
                </Link>
              </li>
              <li>
                <Link to="/shop?category=kids" className="hover:text-[#F5EFE4]">
                  Kids&apos; Wear
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#F5EFE4]">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-[#F5EFE4]">
                  Wishlist
                </Link>
              </li>
            </ul>
          </div>

          {/* Store Contact */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D9B26F]">
              Store Address &amp; Contact
            </h3>
            <div className="mt-4 space-y-2 text-sm text-[#A6B5B0]">
              <p className="text-[#F5EFE4]">{SITE_CONFIG.phonePlaceholder}</p>
              <p>{SITE_CONFIG.addressPlaceholder}</p>
              <p className="text-xs text-[#A6B5B0]/80">{SITE_CONFIG.businessHoursPlaceholder}</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#A6B5B0]">
              <Link to="/contact" className="hover:text-[#D9B26F]">
                Contact
              </Link>
              <Link to="/policies/returns" className="hover:text-[#D9B26F]">
                Returns
              </Link>
              <Link to="/policies/privacy" className="hover:text-[#D9B26F]">
                Privacy
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-xs text-[#A6B5B0]">
          © {new Date().getFullYear()} {SITE_CONFIG.brandName}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
