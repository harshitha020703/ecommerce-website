import { SITE_CONFIG } from '../data/siteConfig';
import type { CartItem } from './calculations';
import { formatINR } from './currency';

export function getConfiguredWhatsAppDigits(): string {
  return SITE_CONFIG.whatsappNumber.replace(/\D/g, '');
}

export function buildWhatsAppUrl(digits: string, message: string): string {
  const cleanDigits = digits.replace(/\D/g, '');
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}

export interface WhatsAppOrderPayload {
  orderId: string;
  customer: {
    fullName: string;
    mobile: string;
    address: string;
  };
  items: CartItem[];
  subtotal: number;
  deliveryCharges: number;
  finalTotal: number;
}

export function formatOrderForWhatsApp(order: WhatsAppOrderPayload): string {
  const itemLines = order.items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.name} — Size: ${item.selectedSize}, Color: ${item.selectedColor}, Qty: ${item.quantity} (${formatINR(item.price * item.quantity)})`
    )
    .join('\n');

  return [
    `*NEW ORDER — ${SITE_CONFIG.brandName}*`,
    `Order Ref: ${order.orderId}`,
    '',
    `*Customer:* ${order.customer.fullName}`,
    `*Mobile:* ${order.customer.mobile}`,
    `*Address:* ${order.customer.address}`,
    '',
    '*Items:*',
    itemLines,
    '',
    `Subtotal: ${formatINR(order.subtotal)}`,
    `Delivery: ${order.deliveryCharges === 0 ? 'Complimentary' : formatINR(order.deliveryCharges)}`,
    `*Total Payable: ${formatINR(order.finalTotal)}*`,
    '',
    'Please share your payment QR code to confirm this order.',
  ].join('\n');
}
