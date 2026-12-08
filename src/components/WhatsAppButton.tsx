import { MessageCircle } from 'lucide-react';
import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE_CONFIG } from '../data/siteConfig';
import { useCatalog } from '../hooks/useCatalog';
import { buildWhatsAppUrl, getConfiguredWhatsAppDigits } from '../utils/whatsapp';

export function WhatsAppButton() {
  const { pathname } = useLocation();
  const { products } = useCatalog();
  const isProductPage = pathname.startsWith('/product/');

  const activeProduct = useMemo(() => {
    if (!isProductPage) return null;
    const id = pathname.replace('/product/', '');
    return products.find((p) => p.id === id) ?? null;
  }, [isProductPage, pathname, products]);

  const enquiryMessage = activeProduct
    ? `Hello ${SITE_CONFIG.brandName}, I would like to enquire about "${activeProduct.name}" (${activeProduct.category}).`
    : SITE_CONFIG.whatsappDefaultMessage;

  const digits = getConfiguredWhatsAppDigits();
  const positionClass = isProductPage
    ? 'bottom-20 right-4 lg:bottom-6 lg:right-6'
    : 'bottom-5 right-5';

  return (
    <a
      href={buildWhatsAppUrl(digits, enquiryMessage)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className={`group fixed z-30 flex h-12 items-center gap-2.5 border border-[#D9B26F]/60 bg-[#111D1B]/95 px-4 text-xs font-medium uppercase tracking-[0.14em] text-[#F5EFE4] shadow-lg backdrop-blur-md transition-colors hover:border-[#D9B26F] hover:bg-[#D9B26F] hover:text-[#0B1312] ${positionClass}`}
    >
      <MessageCircle className="h-4 w-4 text-[#D9B26F] group-hover:text-[#0B1312]" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp</span>
    </a>
  );
}
