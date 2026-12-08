import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import React, { createContext, useCallback, useEffect, useState } from 'react';
import { PRODUCTS as INITIAL_PRODUCTS, type Product, type ProductGalleryFrame } from '../data/products';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export interface CatalogContextValue {
  products: Product[];
  loading: boolean;
  error: string | null;
  usingLiveDb: boolean;
  refreshCatalog: () => Promise<void>;
  upsertProduct: (product: Product) => Promise<void>;
  toggleProductStock: (product: Product) => Promise<void>;
  deleteProductById: (productId: string) => Promise<void>;
  seedInitialCatalog: () => Promise<void>;
}

export const CatalogContext = createContext<CatalogContextValue | null>(null);

function buildGalleryFrames(
  primaryImage: string | undefined,
  galleryImages: string[] | undefined,
  colors: Product['colors'],
  subCategory: string
): ProductGalleryFrame[] {
  const frames: ProductGalleryFrame[] = [];
  const seenSrc = new Set<string>();

  const orderedPhotos: { src: string; label: string }[] = [];
  const baseList =
    galleryImages && galleryImages.length > 0
      ? galleryImages
      : primaryImage
        ? [primaryImage]
        : [];

  baseList.forEach((src, index) => {
    const clean = src.trim();
    if (clean && !seenSrc.has(clean)) {
      seenSrc.add(clean);
      orderedPhotos.push({
        src: clean,
        label: index === 0 ? subCategory || 'Main Look' : `View ${index + 1}`,
      });
    }
  });

  colors.forEach((color) => {
    const clean = color.image?.trim();
    if (clean && !seenSrc.has(clean)) {
      seenSrc.add(clean);
      orderedPhotos.push({
        src: clean,
        label: color.name,
      });
    }
  });

  orderedPhotos.forEach((item, index) => {
    frames.push({
      id: `g-${index + 1}`,
      label: item.label,
      type: 'photo',
      src: item.src,
    });
  });

  if (frames.length === 0) {
    frames.push({
      id: 'g-1',
      label: 'Studio Plate',
      type: 'silhouette',
    });
    frames.push({ id: 'g-2', label: 'Fabric Study', type: 'weave' });
  } else if (frames.length === 1) {
    frames.push({ id: 'g-2', label: 'Fabric Study', type: 'weave' });
    frames.push({ id: 'g-3', label: 'Cut & Spec', type: 'silhouette' });
  }

  return frames;
}

function sanitizeColorsForFirestore(colors: Product['colors']) {
  return colors.slice(0, 8).map((c) => {
    const entry: { name: string; hex: string; image?: string } = {
      name: c.name.trim().slice(0, 40),
      hex: c.hex.trim().slice(0, 20) || '#C8A96A',
    };
    if (c.image && c.image.trim().length > 0) {
      entry.image = c.image.trim();
    }
    return entry;
  });
}

function serializeProductForFirestore(product: Product) {
  const cleanGallery = (product.galleryImages ?? [])
    .map((img) => img.trim())
    .filter((img) => img.length > 0)
    .slice(0, 5);

  const coverImage = cleanGallery[0] || product.primaryImage?.trim() || undefined;

  const payload: Record<string, unknown> = {
    id: product.id,
    name: product.name.trim(),
    category: product.category.trim(),
    categorySlug: product.categorySlug,
    subCategory: product.subCategory.trim(),
    description: product.description.trim(),
    fabric: product.fabric.trim(),
    fit: product.fit.trim(),
    care: product.care.trim(),
    price: Math.round(Number(product.price)),
    silhouette: product.silhouette,
    atelierPalette: {
      backdrop: product.atelierPalette.backdrop || '#141414',
      fabric: product.atelierPalette.fabric || '#EFE9DD',
      accent: product.atelierPalette.accent || '#C8A96A',
    },
    sizes: product.sizes.slice(0, 12),
    colors: sanitizeColorsForFirestore(product.colors),
    inStock: Boolean(product.inStock),
    stockCount: Math.max(0, Math.round(Number(product.stockCount))),
    tags: product.tags.slice(0, 4),
    popularityScore: Math.max(0, Math.round(Number(product.popularityScore ?? 85))),
    createdAt: product.createdAt || new Date().toISOString().slice(0, 10),
    updatedAt: serverTimestamp(),
  };

  if (
    typeof product.originalPrice === 'number' &&
    product.originalPrice >= Number(payload.price)
  ) {
    const roundedOriginalPrice = Math.round(product.originalPrice);
    payload.originalPrice = roundedOriginalPrice;
    const pct = Math.round(
      ((roundedOriginalPrice - Number(payload.price)) / roundedOriginalPrice) * 100
    );
    if (pct > 0) {
      payload.discountPercent = pct;
    }
  }

  if (coverImage) {
    payload.primaryImage = coverImage;
  }

  if (cleanGallery.length > 0) {
    payload.galleryImages = cleanGallery;
  }

  return payload;
}

function normalizeFirestoreDoc(raw: Record<string, unknown>): Product {
  const galleryImages = Array.isArray(raw.galleryImages)
    ? (raw.galleryImages as unknown[])
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .slice(0, 5)
    : undefined;
  const primaryImage =
    galleryImages?.[0] ||
    (typeof raw.primaryImage === 'string' && raw.primaryImage.length > 0
      ? raw.primaryImage
      : undefined);

  const docId = String(raw.id);
  const subCategory = String(raw.subCategory ?? 'Apparel');
  const price = Number(raw.price ?? 0);
  const originalPrice =
    typeof raw.originalPrice === 'number' ? raw.originalPrice : undefined;
  const discountPercent =
    typeof raw.discountPercent === 'number'
      ? raw.discountPercent
      : originalPrice && originalPrice > price
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : undefined;
  const colors = Array.isArray(raw.colors)
    ? (raw.colors as Product['colors']).map((c) => ({
        name: String(c.name ?? 'Classic'),
        hex: String(c.hex ?? '#C8A96A'),
        image: typeof c.image === 'string' && c.image.trim().length > 0 ? c.image : undefined,
      }))
    : [{ name: 'Classic', hex: '#C8A96A' }];

  return {
    id: docId,
    name: String(raw.name ?? ''),
    category: String(raw.category ?? ''),
    categorySlug: (raw.categorySlug as Product['categorySlug']) ?? 'men',
    subCategory,
    description: String(raw.description ?? ''),
    fabric: String(raw.fabric ?? ''),
    fit: String(raw.fit ?? ''),
    care: String(raw.care ?? ''),
    price,
    originalPrice,
    discountPercent,
    primaryImage,
    galleryImages:
      galleryImages && galleryImages.length > 0
        ? galleryImages
        : primaryImage
          ? [primaryImage]
          : [],
    silhouette: (raw.silhouette as Product['silhouette']) ?? 'formal-shirt',
    atelierPalette: (raw.atelierPalette as Product['atelierPalette']) ?? {
      backdrop: '#141414',
      fabric: '#EFE9DD',
      accent: '#C8A96A',
    },
    gallery: buildGalleryFrames(primaryImage, galleryImages, colors, subCategory),
    sizes: Array.isArray(raw.sizes) ? (raw.sizes as string[]) : ['M'],
    colors,
    inStock: Boolean(raw.inStock),
    stockCount: Number(raw.stockCount ?? 0),
    tags: Array.isArray(raw.tags) ? (raw.tags as Product['tags']) : [],
    popularityScore: Number(raw.popularityScore ?? 85),
    createdAt: String(raw.createdAt ?? '2026-12-01'),
  };
}

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [usingLiveDb, setUsingLiveDb] = useState<boolean>(false);

  const refreshCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    const path = 'products';
    try {
      const q = query(collection(db, path), limit(100));
      const snap = await getDocs(q);
      if (snap.empty) {
        setUsingLiveDb(false);
        setProducts(INITIAL_PRODUCTS);
      } else {
        const liveList = snap.docs.map((d) =>
          normalizeFirestoreDoc({ id: d.id, ...d.data() })
        );
        liveList.sort((a, b) => b.popularityScore - a.popularityScore);
        setUsingLiveDb(true);
        setProducts(liveList);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to load live inventory.';
      setError(message);
      setProducts(INITIAL_PRODUCTS);
      setUsingLiveDb(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  const upsertProduct = useCallback(
    async (product: Product) => {
      const path = `products/${product.id}`;
      try {
        const payload = serializeProductForFirestore(product);
        await setDoc(doc(db, 'products', product.id), payload);
        await refreshCatalog();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [refreshCatalog]
  );

  const toggleProductStock = useCallback(
    async (product: Product) => {
      const path = `products/${product.id}`;
      try {
        const nextInStock = !product.inStock;
        const nextStockCount =
          nextInStock && product.stockCount === 0 ? 5 : product.stockCount;
        if (!usingLiveDb) {
          await setDoc(
            doc(db, 'products', product.id),
            serializeProductForFirestore({
              ...product,
              inStock: nextInStock,
              stockCount: nextStockCount,
            })
          );
        } else {
          await updateDoc(doc(db, 'products', product.id), {
            inStock: nextInStock,
            stockCount: nextStockCount,
            updatedAt: serverTimestamp(),
          });
        }
        await refreshCatalog();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [refreshCatalog, usingLiveDb]
  );

  const deleteProductById = useCallback(
    async (productId: string) => {
      const path = `products/${productId}`;
      try {
        await deleteDoc(doc(db, 'products', productId));
        await refreshCatalog();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [refreshCatalog]
  );

  const seedInitialCatalog = useCallback(async () => {
    const path = 'products';
    try {
      const batch = writeBatch(db);
      for (const item of INITIAL_PRODUCTS) {
        const ref = doc(db, 'products', item.id);
        batch.set(ref, serializeProductForFirestore(item));
      }
      await batch.commit();
      await refreshCatalog();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }, [refreshCatalog]);

  return (
    <CatalogContext.Provider
      value={{
        products,
        loading,
        error,
        usingLiveDb,
        refreshCatalog,
        upsertProduct,
        toggleProductStock,
        deleteProductById,
        seedInitialCatalog,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}
