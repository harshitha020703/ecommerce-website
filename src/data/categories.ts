export type CategorySlug = 'men' | 'women' | 'kids';

export interface CategoryItem {
  id: string;
  slug: CategorySlug;
  name: string;
  subtitle: string;
  description: string;
  image: string;
}

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'cat-men',
    slug: 'men',
    name: "Men's Wear",
    subtitle: 'Oversized Tees · Baggy Pants · Formal Shirts · Kurtas & Sherwanis',
    description:
      'Gen-Z oversized t-shirts, wide-leg baggy cargo pants, crisp formal shirts, jackets, and Indian festive wear.',
    image: '/src/assets/images/mens_oversized_tshirt_1796725187755.jpg',
  },
  {
    id: 'cat-women',
    slug: 'women',
    name: "Women's Wear",
    subtitle: 'Western Dresses · Baggy Co-ords · Sarees · Lehengas & Anarkalis',
    description:
      'Satin Western dresses, Gen-Z oversized tees with parachute pants, tailored blazers, and Indian wedding drapes.',
    image: '/src/assets/images/womens_western_midi_1796725185963.jpg',
  },
  {
    id: 'cat-kids',
    slug: 'kids',
    name: "Kids' Wear",
    subtitle: 'Oversized Tees · Baggy Cargos · Blazers · Festive Frocks',
    description:
      'Streetwear t-shirts and baggy cargos alongside tailored blazers, party frocks, and Indian festive dresses.',
    image: '/src/assets/images/kids_casual_streetwear_1796725187942.jpg',
  },
];
