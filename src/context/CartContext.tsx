import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import type { Product } from '../data/products';
import {
  type CartItem,
  type CartSummary,
  buildVariantKey,
  calculateCartSummary,
} from '../utils/calculations';

const CART_STORAGE_KEY = 'bhagawan_dresses_cart_v2';

interface CartContextValue {
  items: CartItem[];
  summary: CartSummary;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addToCart: (
    product: Product,
    selectedSize: string,
    selectedColor: string,
    quantity?: number,
    openCartDrawer?: boolean
  ) => { ok: boolean; error?: string };
  removeFromCart: (variantKey: string) => void;
  updateQuantity: (variantKey: string, nextQuantity: number) => void;
  clearCart: () => void;
}

export const CartContext = createContext<CartContextValue | null>(null);

function loadStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadStoredCart);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota issues
    }
  }, [items]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addToCart = useCallback(
    (
      product: Product,
      selectedSize: string,
      selectedColor: string,
      quantity = 1,
      openCartDrawer = true
    ): { ok: boolean; error?: string } => {
      if (!product.inStock || product.stockCount <= 0) {
        return { ok: false, error: 'This item is currently out of stock.' };
      }
      if (!selectedSize) {
        return { ok: false, error: 'Please select a size.' };
      }
      if (!selectedColor) {
        return { ok: false, error: 'Please select a color.' };
      }

      const safeQty = Math.max(1, Math.floor(quantity));
      const variantKey = buildVariantKey(product.id, selectedSize, selectedColor);

      setItems((prev) => {
        const existingIndex = prev.findIndex((item) => item.variantKey === variantKey);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + safeQty,
          };
          return updated;
        }

        const nextItem: CartItem = {
          variantKey,
          productId: product.id,
          name: product.name,
          category: product.category,
          price: product.price,
          originalPrice: product.originalPrice,
          primaryImage: product.primaryImage,
          silhouette: product.silhouette,
          atelierPalette: product.atelierPalette,
          selectedSize,
          selectedColor,
          quantity: safeQty,
        };
        return [...prev, nextItem];
      });

      if (openCartDrawer) {
        setIsDrawerOpen(true);
      }

      return { ok: true };
    },
    []
  );

  const removeFromCart = useCallback((variantKey: string) => {
    setItems((prev) => prev.filter((item) => item.variantKey !== variantKey));
  }, []);

  const updateQuantity = useCallback((variantKey: string, nextQuantity: number) => {
    if (nextQuantity <= 0) {
      setItems((prev) => prev.filter((item) => item.variantKey !== variantKey));
      return;
    }
    const clamped = Math.max(1, Math.min(20, Math.floor(nextQuantity)));
    setItems((prev) =>
      prev.map((item) =>
        item.variantKey === variantKey ? { ...item, quantity: clamped } : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const summary = useMemo(() => calculateCartSummary(items), [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      summary,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
    }),
    [
      items,
      summary,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
