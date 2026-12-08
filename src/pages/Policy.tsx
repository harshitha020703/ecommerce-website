import { Link, useParams } from 'react-router-dom';
import { SITE_CONFIG } from '../data/siteConfig';

const POLICY_COPY: Record<
  string,
  { title: string; subtitle: string; paragraphs: string[] }
> = {
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'Template Policy — Customize for Client Launch',
    paragraphs: [
      `${SITE_CONFIG.brandName} respects customer privacy. This prototype stores shopping bag and wishlist preferences strictly in your local browser storage (localStorage).`,
      'Before launching live online transactions, update this policy with your verified business registration, data retention terms, and payment processor disclosures.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    subtitle: 'Template Policy — Customize for Client Launch',
    paragraphs: [
      `All product photography, pricing, and availability shown in this preview of ${SITE_CONFIG.brandName} are placeholder demonstration data.`,
      'Final garment prices, GST invoicing terms, and shipping agreements must be confirmed by the store owner prior to enabling live checkout.',
    ],
  },
  returns: {
    title: 'Return & Exchange Policy',
    subtitle: 'Template Policy — Customize for Client Launch',
    paragraphs: [
      'Unworn garments across our Men’s, Women’s, and Kids’ collections with original tags and packaging intact are eligible for size exchange within 7 days of purchase or delivery.',
      'Altered trousers, sleeve-hemmed shirts, bespoke lehengas, and clearance items are generally non-returnable.',
    ],
  },
};

export function Policy() {
  const { type } = useParams<{ type: string }>();
  const content = POLICY_COPY[type ?? 'privacy'] ?? POLICY_COPY.privacy;

  return (
    <div className="min-h-screen bg-[#0B1312] pt-24 pb-24 lg:pt-28">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <span className="text-xs uppercase tracking-[0.22em] text-[#D9B26F]">
          {content.subtitle}
        </span>
        <h1 className="mt-2 font-editorial text-4xl text-[#F5EFE4] sm:text-5xl">
          {content.title}
        </h1>
        <div className="mt-8 space-y-5 border-t border-white/10 pt-8 text-sm leading-relaxed text-[#A6B5B0] sm:text-base">
          {content.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <div className="mt-10">
          <Link
            to="/shop"
            className="inline-flex border border-[#D9B26F] px-6 py-3 text-xs uppercase tracking-[0.16em] text-[#D9B26F] hover:bg-[#D9B26F] hover:text-[#0B1312]"
          >
            Back to Catalogue
          </Link>
        </div>
      </div>
    </div>
  );
}
