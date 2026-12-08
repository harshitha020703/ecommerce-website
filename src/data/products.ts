import type { CategorySlug } from './categories';

export type GarmentSilhouette =
  | 'formal-shirt'
  | 'casual-shirt'
  | 'formal-trousers'
  | 'lehenga'
  | 'dress'
  | 'kids-frock';

export interface ProductColor {
  name: string;
  hex: string;
  image?: string;
}

export interface ProductGalleryFrame {
  id: string;
  label: string;
  type: 'photo' | 'weave' | 'silhouette';
  src?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  categorySlug: CategorySlug;
  subCategory: string;
  description: string;
  fabric: string;
  fit: string;
  care: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  primaryImage?: string;
  galleryImages?: string[];
  silhouette: GarmentSilhouette;
  atelierPalette: {
    backdrop: string;
    fabric: string;
    accent: string;
  };
  gallery: ProductGalleryFrame[];
  sizes: string[];
  colors: ProductColor[];
  inStock: boolean;
  stockCount: number;
  tags: ('Best Seller' | 'New Arrival')[];
  popularityScore: number;
  createdAt: string;
}

export const PRODUCT_IMAGE_POSITIONS: Record<string, string> = {
  'bd-m-11': '37% 12%',
  'bd-w-08': '65% 12%',
  'bd-k-04': '29% 12%',
};

export function getProductImagePosition(productId: string, src?: string): string | undefined {
  if (PRODUCT_IMAGE_POSITIONS[productId]) {
    return PRODUCT_IMAGE_POSITIONS[productId];
  }
  if (src === '/src/assets/images/hero_kids_western_1796724886550.jpg') return '29% 12%';
  return undefined;
}

export const PRODUCTS: Product[] = [
  // MEN'S WEAR
  {
    id: 'bd-m-10',
    name: 'Sage Heavyweight Drop-Shoulder Oversized T-Shirt',
    category: "Men's · Oversized T-Shirts",
    categorySlug: 'men',
    subCategory: 'Oversized T-Shirts',
    description:
      '260 GSM combed cotton Gen-Z boxy t-shirt with dropped shoulders, thick ribbed neckline, and enzyme-washed matte sage finish.',
    fabric: '100% Heavyweight Combed Cotton (260 GSM)',
    fit: 'Oversized Gen-Z Boxy Fit',
    care: 'Cold machine wash inside out',
    price: 999,
    originalPrice: 1299,
    discountPercent: 23,
    primaryImage: '/src/assets/images/mens_oversized_tshirt_1796725187755.jpg',
    silhouette: 'casual-shirt',
    atelierPalette: {
      backdrop: '#121714',
      fabric: '#6D746B',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Oversized Fit',
        type: 'photo',
        src: '/src/assets/images/mens_oversized_tshirt_1796725187755.jpg',
      },
      { id: 'g-2', label: '260 GSM Jersey', type: 'weave' },
      { id: 'g-3', label: 'Boxy Drop Fit', type: 'silhouette' },
    ],
    sizes: ['38 (S)', '40 (M)', '42 (L)', '44 (XL)'],
    colors: [
      { name: 'Sage Charcoal', hex: '#6D746B' },
      { name: 'Warm Cream', hex: '#EFE9DD' },
      { name: 'Obsidian Black', hex: '#141518' },
    ],
    inStock: true,
    stockCount: 22,
    tags: ['Best Seller'],
    popularityScore: 99,
    createdAt: '2026-12-08',
  },
  {
    id: 'bd-m-11',
    name: 'Cream Boxy Tee & Baggy Cargo Pants Co-ord',
    category: "Men's · Gen-Z Outfits",
    categorySlug: 'men',
    subCategory: 'Gen-Z Outfits',
    description:
      'Street-ready Gen-Z set pairing a relaxed cream oversized crewneck t-shirt with wide-leg multi-pocket dark charcoal baggy cargo trousers.',
    fabric: 'Heavy Cotton Jersey & Ripstop Twill',
    fit: 'Relaxed Wide-Leg Fit',
    care: 'Gentle cold machine wash',
    price: 2299,
    originalPrice: 2799,
    discountPercent: 18,
    primaryImage: '/src/assets/images/hero_genz_streetwear_1796725185918.jpg',
    silhouette: 'formal-trousers',
    atelierPalette: {
      backdrop: '#131614',
      fabric: '#2B2D30',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Streetwear Fit',
        type: 'photo',
        src: '/src/assets/images/hero_genz_streetwear_1796725185918.jpg',
      },
      { id: 'g-2', label: 'Cargo Twill', type: 'weave' },
      { id: 'g-3', label: 'Baggy Cut', type: 'silhouette' },
    ],
    sizes: ['30', '32', '34', '36'],
    colors: [
      { name: 'Cream & Charcoal', hex: '#2B2D30' },
      { name: 'Olive Stone', hex: '#555A4E' },
    ],
    inStock: true,
    stockCount: 16,
    tags: ['New Arrival'],
    popularityScore: 98,
    createdAt: '2026-12-08',
  },
  {
    id: 'bd-m-01',
    name: 'Ivory Giza Cotton Formal Shirt',
    category: "Men's · Formal Shirts",
    categorySlug: 'men',
    subCategory: 'Formal Shirts',
    description:
      'Crisp long-staple Giza cotton poplin formal shirt with a clean spread collar, mother-of-pearl buttons, and breathable all-day finish.',
    fabric: '100% Giza Cotton Poplin',
    fit: 'Tailored Regular Fit',
    care: 'Machine wash cold · Warm steam iron',
    price: 1899,
    originalPrice: 2299,
    discountPercent: 17,
    primaryImage: '/src/assets/images/shirt_ivory_poplin_1796667992389.jpg',
    silhouette: 'formal-shirt',
    atelierPalette: {
      backdrop: '#161616',
      fabric: '#EFE9DD',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Full Fit',
        type: 'photo',
        src: '/src/assets/images/shirt_ivory_poplin_1796667992389.jpg',
      },
      { id: 'g-2', label: 'Cotton Weave', type: 'weave' },
      { id: 'g-3', label: 'Collar & Cut', type: 'silhouette' },
    ],
    sizes: ['38 (S)', '40 (M)', '42 (L)', '44 (XL)'],
    colors: [
      { name: 'Warm Ivory', hex: '#EFE9DD' },
      { name: 'Crisp White', hex: '#F7F7F5' },
    ],
    inStock: true,
    stockCount: 16,
    tags: ['Best Seller'],
    popularityScore: 97,
    createdAt: '2026-12-01',
  },
  {
    id: 'bd-m-04',
    name: 'Obsidian Satin Evening Formal Shirt',
    category: "Men's · Formal Shirts",
    categorySlug: 'men',
    subCategory: 'Formal Shirts',
    description:
      'Sleek jet-black cotton-satin dress shirt with subtle lustre, structured cuffs, and a sharp cutaway collar suited for receptions and office formals.',
    fabric: 'Cotton-Satin Stretch Blend',
    fit: 'Modern Slim Fit',
    care: 'Gentle cold wash or dry clean',
    price: 2299,
    originalPrice: 2699,
    discountPercent: 15,
    primaryImage: '/src/assets/images/shirt_obsidian_satin_1796667993146.jpg',
    silhouette: 'formal-shirt',
    atelierPalette: {
      backdrop: '#121315',
      fabric: '#141518',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Evening Fit',
        type: 'photo',
        src: '/src/assets/images/shirt_obsidian_satin_1796667993146.jpg',
      },
      { id: 'g-2', label: 'Satin Finish', type: 'weave' },
      { id: 'g-3', label: 'Slim Fit Spec', type: 'silhouette' },
    ],
    sizes: ['38 (S)', '40 (M)', '42 (L)', '44 (XL)'],
    colors: [
      { name: 'Obsidian Black', hex: '#141518' },
      { name: 'Midnight Navy', hex: '#172030' },
    ],
    inStock: true,
    stockCount: 12,
    tags: ['Best Seller'],
    popularityScore: 94,
    createdAt: '2026-12-03',
  },
  {
    id: 'bd-m-05',
    name: 'Ice-Blue Bengal Stripe Oxford Shirt',
    category: "Men's · Formal Shirts",
    categorySlug: 'men',
    subCategory: 'Formal Shirts',
    description:
      'Classic office formal shirt in fine ice-blue Bengal stripe Oxford weave, engineered for crisp weekday wear under blazers or solo.',
    fabric: '100% Combed Oxford Cotton',
    fit: 'Tailored Regular Fit',
    care: 'Machine wash cold · Easy iron',
    price: 1699,
    originalPrice: 1999,
    discountPercent: 15,
    primaryImage: '/src/assets/images/shirt_oxford_blue_1796667993627.jpg',
    silhouette: 'formal-shirt',
    atelierPalette: {
      backdrop: '#13161B',
      fabric: '#BDD0E4',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Office Look',
        type: 'photo',
        src: '/src/assets/images/shirt_oxford_blue_1796667993627.jpg',
      },
      { id: 'g-2', label: 'Bengal Stripe', type: 'weave' },
      { id: 'g-3', label: 'Shirt Blueprint', type: 'silhouette' },
    ],
    sizes: ['38 (S)', '40 (M)', '42 (L)', '44 (XL)'],
    colors: [
      { name: 'Ice Blue', hex: '#BDD0E4' },
      { name: 'Powder Grey', hex: '#C7CCD1' },
    ],
    inStock: true,
    stockCount: 19,
    tags: ['New Arrival'],
    popularityScore: 90,
    createdAt: '2026-12-04',
  },
  {
    id: 'bd-m-02',
    name: 'Botanical Dark Floral Casual Shirt',
    category: "Men's · Casual Shirts",
    categorySlug: 'men',
    subCategory: 'Casual Shirts',
    description:
      'Relaxed-drape viscose-cotton floral shirt featuring subtle champagne and olive leaf motifs on matte charcoal for outings and weekend evenings.',
    fabric: 'Soft Viscose Cotton Blend',
    fit: 'Relaxed Casual Fit',
    care: 'Gentle cold wash',
    price: 1599,
    originalPrice: 1899,
    discountPercent: 16,
    primaryImage: '/src/assets/images/shirt_floral_casual_1796668898025.jpg',
    silhouette: 'casual-shirt',
    atelierPalette: {
      backdrop: '#121412',
      fabric: '#232823',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Full Look',
        type: 'photo',
        src: '/src/assets/images/shirt_floral_casual_1796668898025.jpg',
      },
      { id: 'g-2', label: 'Floral Print', type: 'weave' },
      { id: 'g-3', label: 'Shirt Cut', type: 'silhouette' },
    ],
    sizes: ['38 (S)', '40 (M)', '42 (L)', '44 (XL)'],
    colors: [
      { name: 'Charcoal Leaf', hex: '#232823' },
      { name: 'Deep Navy', hex: '#192231' },
    ],
    inStock: true,
    stockCount: 15,
    tags: ['New Arrival'],
    popularityScore: 93,
    createdAt: '2026-12-06',
  },
  {
    id: 'bd-m-03',
    name: 'Relaxed Linen Baggy Overshirt',
    category: "Men's · Casual Shirts",
    categorySlug: 'men',
    subCategory: 'Casual Shirts',
    description:
      'Dropped-shoulder baggy shirt woven in airy natural linen-cotton for effortless comfort, street-ready layering, and warm weather wear.',
    fabric: 'Breathable Linen Cotton',
    fit: 'Relaxed Baggy Fit',
    care: 'Hand or gentle machine wash',
    price: 1699,
    originalPrice: 1999,
    discountPercent: 15,
    primaryImage: '/src/assets/images/product_mens_linen_1796667103805.jpg',
    silhouette: 'casual-shirt',
    atelierPalette: {
      backdrop: '#171613',
      fabric: '#DFD6C7',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Relaxed Fit',
        type: 'photo',
        src: '/src/assets/images/product_mens_linen_1796667103805.jpg',
      },
      { id: 'g-2', label: 'Linen Slub', type: 'weave' },
      { id: 'g-3', label: 'Oversized Cut', type: 'silhouette' },
    ],
    sizes: ['38 (S)', '40 (M)', '42 (L)', '44 (XL)'],
    colors: [
      { name: 'Natural Oat', hex: '#DFD6C7' },
      { name: 'Olive Stone', hex: '#63685B' },
    ],
    inStock: true,
    stockCount: 14,
    tags: ['New Arrival'],
    popularityScore: 92,
    createdAt: '2026-12-05',
  },
  {
    id: 'bd-m-06',
    name: 'Charcoal Wool-Blend Pleated Trousers',
    category: "Men's · Trousers",
    categorySlug: 'men',
    subCategory: 'Trousers',
    description:
      'Single-pleat tailored trousers in wrinkle-resistant wool-blend suiting with clean side pockets and a sharp front crease.',
    fabric: '70% Polyester / 30% Fine Wool',
    fit: 'Tailored Tapered Fit',
    care: 'Dry clean recommended',
    price: 2499,
    originalPrice: 2899,
    discountPercent: 14,
    primaryImage: '/src/assets/images/trousers_charcoal_formal_1796667994171.jpg',
    silhouette: 'formal-trousers',
    atelierPalette: {
      backdrop: '#141517',
      fabric: '#2E3136',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Tailored Fit',
        type: 'photo',
        src: '/src/assets/images/trousers_charcoal_formal_1796667994171.jpg',
      },
      { id: 'g-2', label: 'Suiting Weave', type: 'weave' },
      { id: 'g-3', label: 'Pleated Trouser Cut', type: 'silhouette' },
    ],
    sizes: ['30', '32', '34', '36'],
    colors: [
      { name: 'Charcoal Grey', hex: '#2E3136' },
      { name: 'Obsidian Black', hex: '#141518' },
    ],
    inStock: true,
    stockCount: 14,
    tags: ['Best Seller'],
    popularityScore: 95,
    createdAt: '2026-12-02',
  },
  {
    id: 'bd-m-08',
    name: 'Olive-Charcoal Suede Western Jacket',
    category: "Men's · Jackets",
    categorySlug: 'men',
    subCategory: 'Jackets',
    description:
      'Structured suede Western biker jacket with asymmetric gunmetal zipper, snap lapels, and breathable satin lining.',
    fabric: 'Brushed Faux-Suede & Satin Lining',
    fit: 'Tailored Structured Fit',
    care: 'Dry clean only',
    price: 3899,
    originalPrice: 4599,
    discountPercent: 15,
    primaryImage: '/src/assets/images/mens_western_jacket_1796724885383.jpg',
    silhouette: 'formal-shirt',
    atelierPalette: {
      backdrop: '#111815',
      fabric: '#2B3028',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Jacket Fit',
        type: 'photo',
        src: '/src/assets/images/mens_western_jacket_1796724885383.jpg',
      },
      { id: 'g-2', label: 'Brushed Suede', type: 'weave' },
      { id: 'g-3', label: 'Jacket Cut', type: 'silhouette' },
    ],
    sizes: ['38 (S)', '40 (M)', '42 (L)', '44 (XL)'],
    colors: [
      { name: 'Olive Charcoal', hex: '#2B3028' },
      { name: 'Espresso Brown', hex: '#34261E' },
    ],
    inStock: true,
    stockCount: 11,
    tags: ['New Arrival'],
    popularityScore: 91,
    createdAt: '2026-12-08',
  },
  {
    id: 'bd-m-12',
    name: 'Ivory Silk Kurta & Embroidered Nehru Jacket',
    category: "Men's · Indian Traditional",
    categorySlug: 'men',
    subCategory: 'Indian Traditional',
    description:
      'Classic Indian festive kurta-pajama ensemble layered with a textured jacquard Nehru waistcoat finished with antique brass buttons.',
    fabric: 'Art Silk & Woven Jacquard',
    fit: 'Classic Ethnic Regular Fit',
    care: 'Dry clean only',
    price: 3499,
    originalPrice: 4199,
    discountPercent: 17,
    primaryImage: '/src/assets/images/product_mens_nehru_1796667104402.jpg',
    silhouette: 'formal-shirt',
    atelierPalette: {
      backdrop: '#161411',
      fabric: '#D8C7AF',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Kurta & Waistcoat',
        type: 'photo',
        src: '/src/assets/images/product_mens_nehru_1796667104402.jpg',
      },
      { id: 'g-2', label: 'Jacquard Weave', type: 'weave' },
      { id: 'g-3', label: 'Traditional Cut', type: 'silhouette' },
    ],
    sizes: ['38 (S)', '40 (M)', '42 (L)', '44 (XL)'],
    colors: [
      { name: 'Warm Ivory', hex: '#EFE9DD' },
      { name: 'Champagne Gold', hex: '#D8C5A5' },
    ],
    inStock: true,
    stockCount: 10,
    tags: ['Best Seller'],
    popularityScore: 95,
    createdAt: '2026-12-07',
  },
  {
    id: 'bd-m-13',
    name: 'Royal Champagne Wedding Sherwani',
    category: "Men's · Indian Traditional",
    categorySlug: 'men',
    subCategory: 'Indian Traditional',
    description:
      'Regal ivory-champagne embroidered Indian wedding sherwani paired with matching churidar bottoms and tonal stole.',
    fabric: 'Raw Silk with Resham Zari',
    fit: 'Structured Ethnic Fit',
    care: 'Dry clean only',
    price: 6999,
    originalPrice: 7999,
    discountPercent: 13,
    primaryImage: '/src/assets/images/product_mens_sherwani_1796667103164.jpg',
    silhouette: 'formal-shirt',
    atelierPalette: {
      backdrop: '#171512',
      fabric: '#EFE9DD',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Wedding Sherwani',
        type: 'photo',
        src: '/src/assets/images/product_mens_sherwani_1796667103164.jpg',
      },
      { id: 'g-2', label: 'Resham Zari', type: 'weave' },
      { id: 'g-3', label: 'Sherwani Cut', type: 'silhouette' },
    ],
    sizes: ['38 (S)', '40 (M)', '42 (L)', '44 (XL)'],
    colors: [
      { name: 'Champagne Ivory', hex: '#EFE9DD' },
      { name: 'Sandstone Gold', hex: '#D8C5A5' },
    ],
    inStock: true,
    stockCount: 7,
    tags: ['Best Seller'],
    popularityScore: 93,
    createdAt: '2026-12-06',
  },
  {
    id: 'bd-m-14',
    name: 'Obsidian Embroidered Bandhgala Suit',
    category: "Men's · Indian Traditional",
    categorySlug: 'men',
    subCategory: 'Indian Traditional',
    description:
      'Indo-Western midnight-black Jodhpuri Bandhgala jacket with hand-beaded pocket brooch and matching tailored formal trousers.',
    fabric: 'Fine Wool-Silk Blend',
    fit: 'Tailored Indo-Western Fit',
    care: 'Dry clean only',
    price: 5499,
    originalPrice: 6499,
    discountPercent: 15,
    primaryImage: '/src/assets/images/product_mens_tuxedo_1796667103635.jpg',
    silhouette: 'formal-shirt',
    atelierPalette: {
      backdrop: '#121315',
      fabric: '#141518',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Bandhgala Suit',
        type: 'photo',
        src: '/src/assets/images/product_mens_tuxedo_1796667103635.jpg',
      },
      { id: 'g-2', label: 'Wool-Silk Suiting', type: 'weave' },
      { id: 'g-3', label: 'Bandhgala Cut', type: 'silhouette' },
    ],
    sizes: ['38 (S)', '40 (M)', '42 (L)', '44 (XL)'],
    colors: [
      { name: 'Obsidian Black', hex: '#141518' },
      { name: 'Midnight Navy', hex: '#181D2B' },
    ],
    inStock: true,
    stockCount: 8,
    tags: ['New Arrival'],
    popularityScore: 92,
    createdAt: '2026-12-07',
  },

  // WOMEN'S WEAR
  {
    id: 'bd-w-05',
    name: 'Champagne Bias-Cut Satin Western Midi Dress',
    category: "Women's · Western Dresses",
    categorySlug: 'women',
    subCategory: 'Western Dresses',
    description:
      'Luminous champagne-gold bias-cut satin cowl midi dress sculpted for effortless fluid movement at cocktail evenings and celebrations.',
    fabric: 'Fluid Matte Silk-Satin',
    fit: 'Bias-Cut Midi Silhouette',
    care: 'Gentle hand wash or dry clean',
    price: 2999,
    originalPrice: 3599,
    discountPercent: 17,
    primaryImage: '/src/assets/images/womens_western_midi_1796725185963.jpg',
    silhouette: 'dress',
    atelierPalette: {
      backdrop: '#181511',
      fabric: '#DFC08D',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Western Midi Dress',
        type: 'photo',
        src: '/src/assets/images/womens_western_midi_1796725185963.jpg',
      },
      { id: 'g-2', label: 'Bias Satin', type: 'weave' },
      { id: 'g-3', label: 'Midi Silhouette', type: 'silhouette' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Champagne Gold', hex: '#DFC08D' },
      { name: 'Emerald Green', hex: '#193C2F' },
    ],
    inStock: true,
    stockCount: 14,
    tags: ['New Arrival'],
    popularityScore: 99,
    createdAt: '2026-12-08',
  },
  {
    id: 'bd-w-06',
    name: 'Vintage Oversized Graphic Tee & Baggy Parachute Pants',
    category: "Women's · Gen-Z Outfits",
    categorySlug: 'women',
    subCategory: 'Gen-Z Outfits',
    description:
      'Gen-Z off-duty streetwear pairing an oversized washed charcoal graphic tee with relaxed wide-leg ivory drawstring parachute cargos.',
    fabric: 'Acid-Wash Cotton & Parachute Nylon',
    fit: 'Oversized Baggy Fit',
    care: 'Cold machine wash',
    price: 2199,
    originalPrice: 2599,
    discountPercent: 15,
    primaryImage: '/src/assets/images/womens_genz_oversized_1796725188106.jpg',
    silhouette: 'dress',
    atelierPalette: {
      backdrop: '#131514',
      fabric: '#EFE9DD',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Gen-Z Fit',
        type: 'photo',
        src: '/src/assets/images/womens_genz_oversized_1796725188106.jpg',
      },
      { id: 'g-2', label: 'Acid-Wash Jersey', type: 'weave' },
      { id: 'g-3', label: 'Parachute Cut', type: 'silhouette' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Cream & Charcoal', hex: '#EFE9DD' },
      { name: 'Obsidian Black', hex: '#141518' },
    ],
    inStock: true,
    stockCount: 17,
    tags: ['Best Seller'],
    popularityScore: 97,
    createdAt: '2026-12-08',
  },
  {
    id: 'bd-w-07',
    name: 'Charcoal Wide-Leg Baggy Cargo Pants & Boxy Tee',
    category: "Women's · Baggy Pants",
    categorySlug: 'women',
    subCategory: 'Baggy Pants',
    description:
      'High-waisted double-pleated wide-leg baggy cargo trousers paired with a minimalist warm-ivory cotton crewneck tee for effortless daily style.',
    fabric: 'Structured Twill & Combed Cotton',
    fit: 'High-Waist Wide-Leg Baggy Fit',
    care: 'Gentle machine wash',
    price: 1899,
    originalPrice: 2299,
    discountPercent: 17,
    primaryImage: '/src/assets/images/mens_baggy_pants_1796725187018.jpg',
    silhouette: 'formal-trousers',
    atelierPalette: {
      backdrop: '#141516',
      fabric: '#36393D',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Baggy Pants',
        type: 'photo',
        src: '/src/assets/images/mens_baggy_pants_1796725187018.jpg',
      },
      { id: 'g-2', label: 'Pleated Twill', type: 'weave' },
      { id: 'g-3', label: 'Wide-Leg Cut', type: 'silhouette' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Charcoal Slate', hex: '#36393D' },
      { name: 'Warm Ivory', hex: '#EFE9DD' },
    ],
    inStock: true,
    stockCount: 15,
    tags: ['New Arrival'],
    popularityScore: 95,
    createdAt: '2026-12-08',
  },
  {
    id: 'bd-w-08',
    name: 'Noir Draped Asymmetric Satin Dress & Trousers',
    category: "Women's · Western Dresses",
    categorySlug: 'women',
    subCategory: 'Western Dresses',
    description:
      'Modern asymmetric satin overlay tunic dress worn sleekly over tailored wide-leg black trousers for bold Gen-Z evening silhouettes.',
    fabric: 'Liquid Satin & Fluid Crepe',
    fit: 'Relaxed Asymmetric Layered Fit',
    care: 'Dry clean or gentle cold wash',
    price: 3199,
    originalPrice: 3799,
    discountPercent: 16,
    primaryImage: '/src/assets/images/hero_genz_streetwear_1796725185918.jpg',
    silhouette: 'dress',
    atelierPalette: {
      backdrop: '#121314',
      fabric: '#141518',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Asymmetric Dress',
        type: 'photo',
        src: '/src/assets/images/hero_genz_streetwear_1796725185918.jpg',
      },
      { id: 'g-2', label: 'Liquid Satin', type: 'weave' },
      { id: 'g-3', label: 'Draped Cut', type: 'silhouette' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Obsidian Black', hex: '#141518' },
      { name: 'Emerald Green', hex: '#193C2F' },
    ],
    inStock: true,
    stockCount: 12,
    tags: ['New Arrival'],
    popularityScore: 93,
    createdAt: '2026-12-08',
  },
  {
    id: 'bd-w-09',
    name: 'Warm Ivory Double-Breasted Formal Blazer Suit',
    category: "Women's · Blazers",
    categorySlug: 'women',
    subCategory: 'Blazers',
    description:
      'Tailored double-breasted Western blazer and high-waisted cigarette trousers finished with antique brass hardware.',
    fabric: 'Structured Crepe Suiting',
    fit: 'Tailored Structured Fit',
    care: 'Dry clean only',
    price: 4499,
    originalPrice: 5299,
    discountPercent: 15,
    primaryImage: '/src/assets/images/womens_western_blazer_1796724885053.jpg',
    silhouette: 'dress',
    atelierPalette: {
      backdrop: '#151513',
      fabric: '#EFE9DD',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Blazer Suit',
        type: 'photo',
        src: '/src/assets/images/womens_western_blazer_1796724885053.jpg',
      },
      { id: 'g-2', label: 'Structured Crepe', type: 'weave' },
      { id: 'g-3', label: 'Blazer Cut', type: 'silhouette' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Warm Ivory', hex: '#EFE9DD' },
      { name: 'Obsidian Black', hex: '#141518' },
    ],
    inStock: true,
    stockCount: 10,
    tags: ['Best Seller'],
    popularityScore: 91,
    createdAt: '2026-12-07',
  },
  {
    id: 'bd-w-01',
    name: 'Emerald & Antique Zari Festive Lehenga',
    category: "Women's · Indian Traditional",
    categorySlug: 'women',
    subCategory: 'Indian Traditional',
    description:
      'Rich emerald festive lehenga featuring intricate gold zari border embroidery, matching blouse piece, and soft scalloped net dupatta.',
    fabric: 'Raw Silk & Embroidered Net',
    fit: 'Flared Festive Silhouette',
    care: 'Dry clean only',
    price: 4999,
    originalPrice: 5799,
    discountPercent: 14,
    primaryImage: '/src/assets/images/product_lehenga_festive_1796666605809.jpg',
    silhouette: 'lehenga',
    atelierPalette: {
      backdrop: '#101915',
      fabric: '#193C2F',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Full Lehenga',
        type: 'photo',
        src: '/src/assets/images/product_lehenga_festive_1796666605809.jpg',
      },
      { id: 'g-2', label: 'Zari Embroidery', type: 'weave' },
      { id: 'g-3', label: 'Lehenga Silhouette', type: 'silhouette' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Emerald Green', hex: '#193C2F' },
      { name: 'Royal Maroon', hex: '#5A1B22' },
    ],
    inStock: true,
    stockCount: 8,
    tags: ['Best Seller'],
    popularityScore: 96,
    createdAt: '2026-12-03',
  },
  {
    id: 'bd-w-02',
    name: 'Ivory Zardozi Embroidered Anarkali Suit',
    category: "Women's · Indian Traditional",
    categorySlug: 'women',
    subCategory: 'Indian Traditional',
    description:
      'Graceful floor-length ivory Anarkali suit finished with delicate gold neckline motifs and matching sheer organza dupatta.',
    fabric: 'Silk Chanderi & Organza',
    fit: 'Flowing A-Line Fit',
    care: 'Dry clean recommended',
    price: 3299,
    originalPrice: 3899,
    discountPercent: 15,
    primaryImage: '/src/assets/images/product_anarkali_ivory_1796666604900.jpg',
    silhouette: 'dress',
    atelierPalette: {
      backdrop: '#171512',
      fabric: '#EFE9DD',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Anarkali Look',
        type: 'photo',
        src: '/src/assets/images/product_anarkali_ivory_1796666604900.jpg',
      },
      { id: 'g-2', label: 'Chanderi Weave', type: 'weave' },
      { id: 'g-3', label: 'Dress Cut', type: 'silhouette' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Warm Ivory', hex: '#EFE9DD' },
      { name: 'Soft Blush', hex: '#E3C7C1' },
    ],
    inStock: true,
    stockCount: 11,
    tags: ['Best Seller'],
    popularityScore: 94,
    createdAt: '2026-12-02',
  },
  {
    id: 'bd-w-03',
    name: 'Ivory Handloom Kurti & Straight Pant Set',
    category: "Women's · Indian Traditional",
    categorySlug: 'women',
    subCategory: 'Indian Traditional',
    description:
      'Minimalist everyday and office-friendly straight kurti set tailored in soft handloom linen-cotton with matching cigarette trousers.',
    fabric: 'Handloom Cotton Linen',
    fit: 'Relaxed Straight Fit',
    care: 'Gentle machine wash',
    price: 1999,
    originalPrice: 2399,
    discountPercent: 17,
    primaryImage: '/src/assets/images/product_tunic_casual_1796666605752.jpg',
    silhouette: 'dress',
    atelierPalette: {
      backdrop: '#161514',
      fabric: '#EFE9DD',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Kurti Set',
        type: 'photo',
        src: '/src/assets/images/product_tunic_casual_1796666605752.jpg',
      },
      { id: 'g-2', label: 'Handloom Linen', type: 'weave' },
      { id: 'g-3', label: 'Kurti Cut', type: 'silhouette' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Warm Ivory', hex: '#EFE9DD' },
      { name: 'Champagne Sand', hex: '#D8C7AF' },
    ],
    inStock: true,
    stockCount: 14,
    tags: ['New Arrival'],
    popularityScore: 90,
    createdAt: '2026-12-04',
  },
  {
    id: 'bd-w-04',
    name: 'Crimson & Gold Woven Heritage Silk Saree',
    category: "Women's · Indian Traditional",
    categorySlug: 'women',
    subCategory: 'Indian Traditional',
    description:
      'Timeless festive silk-blend saree featuring rich woven gold pallu and border motifs, complete with unstitched brocade blouse piece.',
    fabric: 'Kanjeevaram Silk Blend',
    fit: '5.5m Saree + 0.8m Blouse',
    care: 'Dry clean only',
    price: 4499,
    originalPrice: 5299,
    discountPercent: 15,
    primaryImage: '/src/assets/images/editorial_silk_saree_1796666605741.jpg',
    silhouette: 'lehenga',
    atelierPalette: {
      backdrop: '#191112',
      fabric: '#6E1E26',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Drape View',
        type: 'photo',
        src: '/src/assets/images/editorial_silk_saree_1796666605741.jpg',
      },
      { id: 'g-2', label: 'Zari Weave', type: 'weave' },
      { id: 'g-3', label: 'Drape Spec', type: 'silhouette' },
    ],
    sizes: ['Free Size'],
    colors: [
      { name: 'Crimson Gold', hex: '#6E1E26' },
      { name: 'Midnight Gold', hex: '#181D2B' },
    ],
    inStock: true,
    stockCount: 9,
    tags: ['Best Seller'],
    popularityScore: 92,
    createdAt: '2026-12-01',
  },

  // KIDS' WEAR
  {
    id: 'bd-k-03',
    name: 'Kids Ivory Oversized Tee & Olive Baggy Cargo Set',
    category: "Kids' · Gen-Z Streetwear",
    categorySlug: 'kids',
    subCategory: 'Gen-Z Streetwear',
    description:
      'Comfy drop-shoulder heavyweight ivory cotton t-shirt paired with relaxed olive cargo pants for everyday adventures and casual outings.',
    fabric: '100% Breathable Cotton Twill & Jersey',
    fit: 'Relaxed Baggy Kids Fit',
    care: 'Machine wash cold',
    price: 1399,
    originalPrice: 1699,
    discountPercent: 18,
    primaryImage: '/src/assets/images/kids_casual_streetwear_1796725187942.jpg',
    silhouette: 'kids-frock',
    atelierPalette: {
      backdrop: '#141613',
      fabric: '#5A614A',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Streetwear Set',
        type: 'photo',
        src: '/src/assets/images/kids_casual_streetwear_1796725187942.jpg',
      },
      { id: 'g-2', label: 'Cotton Twill', type: 'weave' },
      { id: 'g-3', label: 'Baggy Kids Cut', type: 'silhouette' },
    ],
    sizes: ['2–3 Yrs', '4–5 Yrs', '6–7 Yrs', '8–9 Yrs'],
    colors: [
      { name: 'Ivory & Olive', hex: '#5A614A' },
      { name: 'Charcoal & Cream', hex: '#2B2D30' },
    ],
    inStock: true,
    stockCount: 18,
    tags: ['New Arrival'],
    popularityScore: 97,
    createdAt: '2026-12-08',
  },
  {
    id: 'bd-k-04',
    name: 'Midnight Navy Kids Tailored Formal Blazer Set',
    category: "Kids' · Formal Blazers",
    categorySlug: 'kids',
    subCategory: 'Formal Blazers',
    description:
      'Three-piece junior formal set featuring a tailored midnight-navy blazer, crisp white cotton dress shirt, and dark stretch chinos.',
    fabric: 'Soft Cotton Twill & Stretch Suiting',
    fit: 'Comfort Tailored Kids Fit',
    care: 'Gentle machine wash or dry clean',
    price: 2299,
    originalPrice: 2699,
    discountPercent: 15,
    primaryImage: '/src/assets/images/hero_kids_western_1796724886550.jpg',
    silhouette: 'kids-frock',
    atelierPalette: {
      backdrop: '#11151B',
      fabric: '#1A2436',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Junior Blazer',
        type: 'photo',
        src: '/src/assets/images/hero_kids_western_1796724886550.jpg',
      },
      { id: 'g-2', label: 'Cotton Suiting', type: 'weave' },
      { id: 'g-3', label: 'Blazer Spec', type: 'silhouette' },
    ],
    sizes: ['2–3 Yrs', '4–5 Yrs', '6–7 Yrs', '8–9 Yrs'],
    colors: [
      { name: 'Midnight Navy', hex: '#1A2436' },
      { name: 'Charcoal Grey', hex: '#2E3136' },
    ],
    inStock: true,
    stockCount: 14,
    tags: ['Best Seller'],
    popularityScore: 94,
    createdAt: '2026-12-07',
  },
  {
    id: 'bd-k-01',
    name: 'Champagne Layered Tulle Party Frock',
    category: "Kids' · Party & Indian Wear",
    categorySlug: 'kids',
    subCategory: 'Party & Indian Wear',
    description:
      'Soft-lined layered tulle kids party frock with delicate gold floral bodice detailing and comfort back zip for birthdays and celebrations.',
    fabric: 'Soft Net Tulle & Cotton Lining',
    fit: 'Comfort Flared Frock',
    care: 'Gentle hand wash',
    price: 1499,
    originalPrice: 1799,
    discountPercent: 17,
    primaryImage: '/src/assets/images/kids_festive_frock_1796668900071.jpg',
    silhouette: 'kids-frock',
    atelierPalette: {
      backdrop: '#171512',
      fabric: '#E5CFA8',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Party Frock',
        type: 'photo',
        src: '/src/assets/images/kids_festive_frock_1796668900071.jpg',
      },
      { id: 'g-2', label: 'Tulle & Lace', type: 'weave' },
      { id: 'g-3', label: 'Frock Cut', type: 'silhouette' },
    ],
    sizes: ['2–3 Yrs', '4–5 Yrs', '6–7 Yrs', '8–9 Yrs'],
    colors: [
      { name: 'Champagne Ivory', hex: '#E5CFA8' },
      { name: 'Blush Pink', hex: '#E6BFC3' },
    ],
    inStock: true,
    stockCount: 16,
    tags: ['Best Seller'],
    popularityScore: 95,
    createdAt: '2026-12-06',
  },
  {
    id: 'bd-k-02',
    name: 'Royal Maroon Pleated Kids Indian Festive Dress',
    category: "Kids' · Party & Indian Wear",
    categorySlug: 'kids',
    subCategory: 'Party & Indian Wear',
    description:
      'Pleated raw-silk A-line Indian festive dress for kids featuring antique gold yoke embroidery and breathable cotton lining.',
    fabric: 'Soft Silk Blend with Cotton Lining',
    fit: 'Pleated A-Line Comfort Fit',
    care: 'Dry clean or gentle cold wash',
    price: 1699,
    originalPrice: 1999,
    discountPercent: 15,
    primaryImage: '/src/assets/images/kids_party_dress_1796668898738.jpg',
    silhouette: 'kids-frock',
    atelierPalette: {
      backdrop: '#181113',
      fabric: '#5C1922',
      accent: '#C8A96A',
    },
    gallery: [
      {
        id: 'g-1',
        label: 'Indian Festive Dress',
        type: 'photo',
        src: '/src/assets/images/kids_party_dress_1796668898738.jpg',
      },
      { id: 'g-2', label: 'Yoke Embroidery', type: 'weave' },
      { id: 'g-3', label: 'Pleated Cut', type: 'silhouette' },
    ],
    sizes: ['2–3 Yrs', '4–5 Yrs', '6–7 Yrs', '8–9 Yrs'],
    colors: [
      { name: 'Royal Maroon', hex: '#5C1922' },
      { name: 'Peacock Teal', hex: '#1B494E' },
    ],
    inStock: true,
    stockCount: 13,
    tags: ['New Arrival'],
    popularityScore: 92,
    createdAt: '2026-12-06',
  },
];

export const MEN_SHIRT_SIZES = ['38 (S)', '40 (M)', '42 (L)', '44 (XL)'];
export const TROUSER_SIZES = ['30', '32', '34', '36'];
export const WOMEN_SIZES = ['S', 'M', 'L', 'XL', 'Free Size'];
export const KIDS_SIZES = ['2–3 Yrs', '4–5 Yrs', '6–7 Yrs', '8–9 Yrs'];
export const ALL_SIZES = [
  ...MEN_SHIRT_SIZES,
  ...TROUSER_SIZES,
  ...WOMEN_SIZES,
  ...KIDS_SIZES,
];
