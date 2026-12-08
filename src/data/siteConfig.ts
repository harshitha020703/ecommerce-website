/**
 * Store configuration for BHAGAWAN DRESSES.
 * Website display details reflect Mancherial storefront (+91 63009 46478),
 * while checkout order dispatch routes to the configured backend WhatsApp number.
 */
export const SITE_CONFIG = {
  brandName: 'BHAGAWAN DRESSES',
  tagline: "Men's, Women's & Kids' Dresses — Mancherial",
  instagramHandle: '@bhagawan_dresses',
  instagramUrl: 'https://www.instagram.com/bhagawan_dresses/',
  whatsappNumber: '918985056660',
  whatsappDefaultMessage:
    'Hello BHAGAWAN DRESSES, I would like to enquire about your dresses.',
  addressPlaceholder: 'Opp. Venkateshwara Shopping Mall Lane, Market Road, Mancherial',
  phonePlaceholder: '+91 63009 46478',
  emailPlaceholder: 'concierge@bhagawandresses.example',
  businessHoursPlaceholder: 'Monday – Sunday · 10:00 AM – 9:30 PM IST',
  currencySymbol: '₹',
  freeDeliveryThreshold: 2499,
  standardDeliveryFee: 99,
} as const;
