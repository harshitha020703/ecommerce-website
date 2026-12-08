import { SITE_CONFIG } from '../data/siteConfig';

export interface CartItem {
  variantKey: string;
  productId: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  primaryImage?: string;
  silhouette: string;
  atelierPalette: {
    backdrop: string;
    fabric: string;
    accent?: string;
    zari?: string;
  };
  selectedSize: string;
  selectedColor: string;
  quantity: number;
}

export interface CartSummary {
  totalItems: number;
  subtotal: number;
  mrpTotal: number;
  productSavings: number;
  deliveryCharges: number;
  freeDeliveryRemaining: number;
  finalTotal: number;
}

export function buildVariantKey(productId: string, size: string, color: string): string {
  return `${productId}__${size}__${color}`;
}

export function calculateCartSummary(items: CartItem[]): CartSummary {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const mrpTotal = items.reduce(
    (sum, item) => sum + (item.originalPrice ?? item.price) * item.quantity,
    0
  );
  const productSavings = Math.max(0, mrpTotal - subtotal);

  const deliveryCharges =
    items.length === 0 || subtotal >= SITE_CONFIG.freeDeliveryThreshold
      ? 0
      : SITE_CONFIG.standardDeliveryFee;

  const freeDeliveryRemaining = Math.max(0, SITE_CONFIG.freeDeliveryThreshold - subtotal);
  const finalTotal = Math.max(0, subtotal + deliveryCharges);

  return {
    totalItems,
    subtotal,
    mrpTotal,
    productSavings,
    deliveryCharges,
    freeDeliveryRemaining,
    finalTotal,
  };
}
