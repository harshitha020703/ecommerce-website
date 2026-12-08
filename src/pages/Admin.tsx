import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Database,
  ExternalLink,
  ImagePlus,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductVisual } from '../components/ProductVisual';
import type { CategorySlug } from '../data/categories';
import {
  KIDS_SIZES,
  MEN_SHIRT_SIZES,
  TROUSER_SIZES,
  WOMEN_SIZES,
  type GarmentSilhouette,
  type Product,
  type ProductColor,
} from '../data/products';
import { useCatalog } from '../hooks/useCatalog';
import {
  auth,
  db,
  OWNER_EMAIL,
  signInWithGoogle,
  signOutUser,
  toStaffEmailKey,
} from '../lib/firebase';
import { formatINR } from '../utils/currency';
import { compressPhonePhoto } from '../utils/imageCompression';

type StaffRole = 'owner' | 'staff';

interface DressFormState {
  id: string;
  name: string;
  categorySlug: CategorySlug;
  subCategory: string;
  silhouette: GarmentSilhouette;
  price: string;
  originalPrice: string;
  stockCount: string;
  inStock: boolean;
  fabric: string;
  fit: string;
  care: string;
  description: string;
  galleryImages: string[];
  sizes: string[];
  colors: ProductColor[];
  tag: '' | 'Best Seller' | 'New Arrival';
  createdAt: string;
  popularityScore: number;
}

const MAX_GALLERY_PHOTOS = 5;
const MAX_TOTAL_IMAGE_CHARS = 780000;

const SUBCATEGORY_PRESETS: Record<CategorySlug, string[]> = {
  men: ['Oversized T-Shirts', 'Gen-Z Outfits', 'Formal Shirts', 'Casual Shirts', 'Trousers', 'Jackets', 'Indian Traditional'],
  women: ['Western Dresses', 'Gen-Z Outfits', 'Baggy Pants', 'Blazers', 'Indian Traditional'],
  kids: ['Gen-Z Streetwear', 'Formal Blazers', 'Party & Indian Wear'],
};

const COLOR_PRESETS: ProductColor[] = [
  { name: 'Warm Ivory', hex: '#EFE9DD' },
  { name: 'Obsidian Black', hex: '#141518' },
  { name: 'Champagne Sand', hex: '#D8C5A5' },
  { name: 'Emerald Green', hex: '#193C2F' },
  { name: 'Royal Maroon', hex: '#5C1922' },
  { name: 'Ice Blue', hex: '#BDD0E4' },
  { name: 'Charcoal Grey', hex: '#2E3136' },
  { name: 'Crimson Gold', hex: '#6E1E26' },
];

function getDefaultSilhouette(categorySlug: CategorySlug, subCategory: string): GarmentSilhouette {
  const lower = subCategory.toLowerCase();
  if (categorySlug === 'kids') return 'kids-frock';
  if (lower.includes('trouser') || lower.includes('pant')) return 'formal-trousers';
  if (lower.includes('baggy') || lower.includes('floral') || lower.includes('casual')) {
    return 'casual-shirt';
  }
  if (lower.includes('lehenga') || lower.includes('saree')) return 'lehenga';
  if (categorySlug === 'women') return 'dress';
  return 'formal-shirt';
}

function getDefaultSizes(categorySlug: CategorySlug, subCategory: string): string[] {
  if (categorySlug === 'kids') return [...KIDS_SIZES];
  if (categorySlug === 'women') {
    return subCategory.toLowerCase().includes('saree') ? ['Free Size'] : ['S', 'M', 'L', 'XL'];
  }
  if (subCategory.toLowerCase().includes('trouser')) return [...TROUSER_SIZES];
  return [...MEN_SHIRT_SIZES];
}

function formatCategoryDisplay(categorySlug: CategorySlug, subCategory: string): string {
  const prefix =
    categorySlug === 'men'
      ? "Men's"
      : categorySlug === 'women'
        ? "Women's"
        : "Kids'";
  const cleanSub = subCategory.trim() || 'Apparel';
  return `${prefix} · ${cleanSub}`.slice(0, 60);
}

function createSafeProductId(name: string, categorySlug: CategorySlug): string {
  const prefix = categorySlug === 'men' ? 'bd-m' : categorySlug === 'women' ? 'bd-w' : 'bd-k';
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24);
  const rand = Math.random().toString(36).slice(2, 6);
  return `${prefix}-${slug || 'style'}-${rand}`;
}

function createEmptyFormState(categorySlug: CategorySlug = 'men'): DressFormState {
  const defaultSub = SUBCATEGORY_PRESETS[categorySlug][0];
  return {
    id: '',
    name: '',
    categorySlug,
    subCategory: defaultSub,
    silhouette: getDefaultSilhouette(categorySlug, defaultSub),
    price: '',
    originalPrice: '',
    stockCount: '10',
    inStock: true,
    fabric: '',
    fit: 'Regular Fit',
    care: 'Gentle cold wash',
    description: '',
    galleryImages: [],
    sizes: getDefaultSizes(categorySlug, defaultSub),
    colors: [{ name: 'Warm Ivory', hex: '#EFE9DD' }],
    tag: 'New Arrival',
    createdAt: new Date().toISOString().slice(0, 10),
    popularityScore: 95,
  };
}

function productToFormState(product: Product): DressFormState {
  const existingGallery =
    product.galleryImages && product.galleryImages.length > 0
      ? [...product.galleryImages]
      : product.primaryImage
        ? [product.primaryImage]
        : [];

  return {
    id: product.id,
    name: product.name,
    categorySlug: product.categorySlug,
    subCategory: product.subCategory,
    silhouette: product.silhouette,
    price: String(product.price),
    originalPrice:
      typeof product.originalPrice === 'number' && product.originalPrice > 0
        ? String(product.originalPrice)
        : '',
    stockCount: String(product.stockCount),
    inStock: product.inStock,
    fabric: product.fabric,
    fit: product.fit,
    care: product.care,
    description: product.description,
    galleryImages: existingGallery.slice(0, MAX_GALLERY_PHOTOS),
    sizes: product.sizes.length > 0 ? [...product.sizes] : ['M'],
    colors:
      product.colors.length > 0
        ? product.colors.map((c) => ({ ...c }))
        : [{ name: 'Classic', hex: '#C8A96A' }],
    tag: product.tags[0] ?? '',
    createdAt: product.createdAt,
    popularityScore: product.popularityScore,
  };
}

export function Admin() {
  const {
    products,
    loading: catalogLoading,
    error: catalogError,
    usingLiveDb,
    refreshCatalog,
    upsertProduct,
    toggleProductStock,
    deleteProductById,
    seedInitialCatalog,
  } = useCatalog();

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [role, setRole] = useState<StaffRole | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState<boolean>(false);

  // Inventory controls
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | CategorySlug>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'in' | 'out'>('all');
  const [busyProductId, setBusyProductId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [seedingCloud, setSeedingCloud] = useState<boolean>(false);
  const [actionBanner, setActionBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<DressFormState>(() => createEmptyFormState('men'));
  const [formError, setFormError] = useState<string | null>(null);
  const [savingForm, setSavingForm] = useState<boolean>(false);
  const [compressingPhoto, setCompressingPhoto] = useState<boolean>(false);
  const [compressingColorName, setCompressingColorName] = useState<string | null>(null);
  const [showMoreDetails, setShowMoreDetails] = useState<boolean>(false);
  const [customSizeInput, setCustomSizeInput] = useState<string>('');
  const [customColorName, setCustomColorName] = useState<string>('');
  const [customColorHex, setCustomColorHex] = useState<string>('#C8A96A');
  const [customCategoryTypes, setCustomCategoryTypes] = useState<Record<CategorySlug, string[]>>(
    () => {
      try {
        const raw = localStorage.getItem('bd_custom_category_types_v1');
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<Record<CategorySlug, unknown>>;
          const cleanList = (arr: unknown): string[] =>
            Array.isArray(arr)
              ? arr.filter((v): v is string => typeof v === 'string' && v.trim().length >= 2)
              : [];
          return {
            men: cleanList(parsed.men),
            women: cleanList(parsed.women),
            kids: cleanList(parsed.kids),
          };
        }
      } catch {
        // Ignore storage errors
      }
      return { men: [], women: [], kids: [] };
    }
  );
  const [showCustomCategoryInput, setShowCustomCategoryInput] = useState<boolean>(false);
  const [customCategoryInput, setCustomCategoryInput] = useState<string>('');

  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const colorFileInputRef = useRef<HTMLInputElement | null>(null);
  const activeColorTargetRef = useRef<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      setAuthError(null);
      if (!user) {
        setRole(null);
        setAuthLoading(false);
        return;
      }

      setAuthLoading(true);
      try {
        const normalized = (user.email ?? '').trim().toLowerCase();
        if (!normalized || !user.emailVerified) {
          setRole(null);
          return;
        }
        if (normalized === OWNER_EMAIL.toLowerCase()) {
          setRole('owner');
        } else {
          const staffKey = toStaffEmailKey(normalized);
          const staffSnap = await getDoc(doc(db, 'staff_emails', staffKey));
          setRole(staffSnap.exists() ? 'staff' : null);
        }
      } catch (err) {
        setRole(null);
        setAuthError(
          err instanceof Error ? err.message : 'Unable to verify access.'
        );
      } finally {
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSwitchAccount = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signOutUser();
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not switch accounts.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    setRole(null);
  };

  const stats = useMemo(() => {
    const total = products.length;
    const inStock = products.filter((p) => p.inStock && p.stockCount > 0).length;
    const soldOut = products.filter((p) => !p.inStock || p.stockCount === 0).length;
    return { total, inStock, soldOut };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.categorySlug !== categoryFilter) {
        return false;
      }
      if (stockFilter === 'in' && (!p.inStock || p.stockCount === 0)) {
        return false;
      }
      if (stockFilter === 'out' && p.inStock && p.stockCount > 0) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subCategory.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, categoryFilter, stockFilter]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(createEmptyFormState(categoryFilter === 'all' ? 'men' : categoryFilter));
    setFormError(null);
    setShowMoreDetails(false);
    setCustomSizeInput('');
    setCustomColorName('');
    setShowCustomCategoryInput(false);
    setCustomCategoryInput('');
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingId(product.id);
    setForm(productToFormState(product));
    setFormError(null);
    setShowMoreDetails(false);
    setCustomSizeInput('');
    setCustomColorName('');
    setShowCustomCategoryInput(false);
    setCustomCategoryInput('');
    setModalOpen(true);
  };

  const totalImagePayloadChars = useMemo(() => {
    const galleryChars = form.galleryImages.reduce((sum, img) => sum + img.length, 0);
    const colorChars = form.colors.reduce(
      (sum, c) => sum + (c.image ? c.image.length : 0),
      0
    );
    return galleryChars + colorChars;
  }, [form.galleryImages, form.colors]);

  const handleGalleryPhotosSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const remainingSlots = MAX_GALLERY_PHOTOS - form.galleryImages.length;
    if (remainingSlots <= 0) {
      setFormError(`Maximum ${MAX_GALLERY_PHOTOS} product photos allowed.`);
      if (galleryInputRef.current) galleryInputRef.current.value = '';
      return;
    }

    setCompressingPhoto(true);
    setFormError(null);

    try {
      const selectedFiles = files.slice(0, remainingSlots);
      const uploaded: string[] = [];
      let runningChars = totalImagePayloadChars;

      for (const file of selectedFiles) {
        const result = await compressPhonePhoto(file);
        if (runningChars + result.dataUrl.length > MAX_TOTAL_IMAGE_CHARS) {
          setFormError(
            'Photo storage budget for this product is full. Remove an existing photo to add more.'
          );
          break;
        }
        runningChars += result.dataUrl.length;
        uploaded.push(result.dataUrl);
      }

      if (uploaded.length > 0) {
        setForm((prev) => ({
          ...prev,
          galleryImages: [...prev.galleryImages, ...uploaded].slice(0, MAX_GALLERY_PHOTOS),
        }));
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to process photo.');
    } finally {
      setCompressingPhoto(false);
      if (galleryInputRef.current) {
        galleryInputRef.current.value = '';
      }
    }
  };

  const setAsCoverPhoto = (index: number) => {
    if (index === 0) return;
    setForm((prev) => {
      const next = [...prev.galleryImages];
      const [chosen] = next.splice(index, 1);
      if (!chosen) return prev;
      return { ...prev, galleryImages: [chosen, ...next] };
    });
  };

  const removeGalleryPhoto = (index: number) => {
    setForm((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.filter((_, i) => i !== index),
    }));
  };

  const triggerColorPhotoPicker = (colorName: string) => {
    activeColorTargetRef.current = colorName;
    colorFileInputRef.current?.click();
  };

  const handleColorPhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetColorName = activeColorTargetRef.current;
    if (!file || !targetColorName) return;

    setCompressingColorName(targetColorName);
    setFormError(null);
    try {
      const result = await compressPhonePhoto(file);
      const existingColor = form.colors.find(
        (c) => c.name.toLowerCase() === targetColorName.toLowerCase()
      );
      const oldLen = existingColor?.image?.length ?? 0;
      if (totalImagePayloadChars - oldLen + result.dataUrl.length > MAX_TOTAL_IMAGE_CHARS) {
        setFormError(
          'Photo storage budget for this product is full. Remove a photo before uploading another.'
        );
        return;
      }

      setForm((prev) => ({
        ...prev,
        colors: prev.colors.map((c) =>
          c.name.toLowerCase() === targetColorName.toLowerCase()
            ? { ...c, image: result.dataUrl }
            : c
        ),
      }));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to process color photo.');
    } finally {
      setCompressingColorName(null);
      activeColorTargetRef.current = null;
      if (colorFileInputRef.current) {
        colorFileInputRef.current.value = '';
      }
    }
  };

  const removeColorPhoto = (colorName: string) => {
    setForm((prev) => ({
      ...prev,
      colors: prev.colors.map((c) =>
        c.name.toLowerCase() === colorName.toLowerCase() ? { name: c.name, hex: c.hex } : c
      ),
    }));
  };

  const handleCategoryChange = (slug: CategorySlug) => {
    setShowCustomCategoryInput(false);
    setCustomCategoryInput('');
    setForm((prev) => {
      const defaultSub = SUBCATEGORY_PRESETS[slug][0];
      const nextSub = editingId ? prev.subCategory : defaultSub;
      return {
        ...prev,
        categorySlug: slug,
        subCategory: nextSub,
        silhouette: getDefaultSilhouette(slug, nextSub),
        sizes: editingId ? prev.sizes : getDefaultSizes(slug, nextSub),
      };
    });
  };

  const availableCategoryTypes = useMemo(() => {
    const seen = new Set<string>();
    const merged: string[] = [];
    const addUnique = (val: string) => {
      const trimmed = val.trim();
      if (trimmed.length < 2) return;
      const key = trimmed.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      merged.push(trimmed);
    };

    SUBCATEGORY_PRESETS[form.categorySlug].forEach(addUnique);
    products
      .filter((p) => p.categorySlug === form.categorySlug)
      .forEach((p) => addUnique(p.subCategory));
    customCategoryTypes[form.categorySlug].forEach(addUnique);

    return merged;
  }, [customCategoryTypes, form.categorySlug, products]);

  const handleCreateCustomCategory = () => {
    const clean = customCategoryInput.trim();
    if (clean.length < 2 || clean.length > 50) {
      setFormError('Category type must be 2 to 50 characters.');
      return;
    }

    const existing = availableCategoryTypes.find(
      (item) => item.toLowerCase() === clean.toLowerCase()
    );
    const resolvedName = existing ?? clean;

    if (!existing) {
      setCustomCategoryTypes((prev) => {
        const next: Record<CategorySlug, string[]> = {
          ...prev,
          [form.categorySlug]: [...prev[form.categorySlug], clean],
        };
        try {
          localStorage.setItem('bd_custom_category_types_v1', JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    }

    setFormError(null);
    setForm((prev) => ({
      ...prev,
      subCategory: resolvedName,
      silhouette: getDefaultSilhouette(prev.categorySlug, resolvedName),
      sizes: editingId ? prev.sizes : getDefaultSizes(prev.categorySlug, resolvedName),
    }));
    setCustomCategoryInput('');
    setShowCustomCategoryInput(false);
  };

  const toggleSizeOption = (size: string) => {
    setForm((prev) => {
      const exists = prev.sizes.includes(size);
      if (exists) {
        if (prev.sizes.length <= 1) return prev;
        return { ...prev, sizes: prev.sizes.filter((s) => s !== size) };
      }
      if (prev.sizes.length >= 12) {
        setFormError('Maximum 12 sizes allowed.');
        return prev;
      }
      return { ...prev, sizes: [...prev.sizes, size] };
    });
  };

  const addCustomSize = () => {
    const clean = customSizeInput.trim();
    if (!clean) return;
    if (form.sizes.includes(clean)) {
      setCustomSizeInput('');
      return;
    }
    if (form.sizes.length >= 12) {
      setFormError('Maximum 12 sizes allowed.');
      return;
    }
    setForm((prev) => ({ ...prev, sizes: [...prev.sizes, clean] }));
    setCustomSizeInput('');
  };

  const toggleColorPreset = (color: ProductColor) => {
    setForm((prev) => {
      const exists = prev.colors.some(
        (c) => c.name.toLowerCase() === color.name.toLowerCase()
      );
      if (exists) {
        if (prev.colors.length <= 1) return prev;
        return {
          ...prev,
          colors: prev.colors.filter(
            (c) => c.name.toLowerCase() !== color.name.toLowerCase()
          ),
        };
      }
      if (prev.colors.length >= 8) {
        setFormError('Maximum 8 colors allowed.');
        return prev;
      }
      return { ...prev, colors: [...prev.colors, color] };
    });
  };

  const addCustomColor = () => {
    const clean = customColorName.trim();
    if (!clean) return;
    if (form.colors.length >= 8) {
      setFormError('Maximum 8 colors allowed.');
      return;
    }
    if (form.colors.some((c) => c.name.toLowerCase() === clean.toLowerCase())) {
      setCustomColorName('');
      return;
    }
    setForm((prev) => ({
      ...prev,
      colors: [...prev.colors, { name: clean, hex: customColorHex }],
    }));
    setCustomColorName('');
  };

  const handleSaveDress = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const name = form.name.trim();
    const subCategory = form.subCategory.trim();
    const priceNum = Math.round(Number(form.price));
    const originalPriceNum = form.originalPrice.trim()
      ? Math.round(Number(form.originalPrice))
      : undefined;
    const stockNum = Math.round(Number(form.stockCount));

    if (name.length < 2 || name.length > 120) {
      setFormError('Dress name must be 2 to 120 characters.');
      return;
    }
    if (subCategory.length < 2 || subCategory.length > 50) {
      setFormError('Category type must be 2 to 50 characters.');
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum <= 0 || priceNum > 250000) {
      setFormError('Selling price must be between ₹1 and ₹2,50,000.');
      return;
    }
    if (
      originalPriceNum !== undefined &&
      (!Number.isFinite(originalPriceNum) ||
        originalPriceNum < priceNum ||
        originalPriceNum > 500000)
    ) {
      setFormError('MRP must be equal to or higher than selling price.');
      return;
    }
    if (!Number.isFinite(stockNum) || stockNum < 0 || stockNum > 10000) {
      setFormError('Stock count must be between 0 and 10,000.');
      return;
    }
    if (form.sizes.length === 0) {
      setFormError('Select at least 1 size.');
      return;
    }
    if (form.colors.length === 0) {
      setFormError('Select at least 1 color.');
      return;
    }
    if (totalImagePayloadChars > MAX_TOTAL_IMAGE_CHARS) {
      setFormError('Too many photos for one dress. Please remove 1 photo.');
      return;
    }

    const id = editingId || createSafeProductId(name, form.categorySlug);
    const firstColorHex = form.colors[0]?.hex || '#EFE9DD';
    const cleanGallery = form.galleryImages.map((img) => img.trim()).filter(Boolean);
    const coverImage = cleanGallery[0] || form.colors.find((c) => c.image)?.image;
    const discountPercent =
      originalPriceNum && originalPriceNum > priceNum
        ? Math.round(((originalPriceNum - priceNum) / originalPriceNum) * 100)
        : undefined;

    const productPayload: Product = {
      id,
      name,
      category: formatCategoryDisplay(form.categorySlug, subCategory),
      categorySlug: form.categorySlug,
      subCategory,
      description:
        form.description.trim().slice(0, 800) ||
        `${name} available at BHAGAWAN DRESSES.`,
      fabric: form.fabric.trim().slice(0, 100) || 'Signature Cotton Blend',
      fit: form.fit.trim().slice(0, 80) || 'Regular Fit',
      care: form.care.trim().slice(0, 120) || 'Gentle cold wash',
      price: priceNum,
      originalPrice: originalPriceNum,
      discountPercent,
      primaryImage: coverImage,
      galleryImages: cleanGallery,
      silhouette: getDefaultSilhouette(form.categorySlug, subCategory),
      atelierPalette: {
        backdrop: '#141414',
        fabric: firstColorHex,
        accent: '#C8A96A',
      },
      gallery: [],
      sizes: form.sizes,
      colors: form.colors,
      inStock: stockNum === 0 ? false : form.inStock,
      stockCount: stockNum,
      tags: form.tag ? [form.tag] : [],
      popularityScore: editingId ? form.popularityScore : 98,
      createdAt: form.createdAt || new Date().toISOString().slice(0, 10),
    };

    setSavingForm(true);
    try {
      await upsertProduct(productPayload);
      setModalOpen(false);
      setActionBanner({
        type: 'success',
        text: editingId ? `Saved "${name}".` : `Added "${name}".`,
      });
    } catch {
      setFormError('Could not save. Please check connection and rules.');
    } finally {
      setSavingForm(false);
    }
  };

  const handleToggleStock = async (product: Product) => {
    setBusyProductId(product.id);
    setActionBanner(null);
    try {
      await toggleProductStock(product);
      setActionBanner({
        type: 'success',
        text: `"${product.name}" marked ${product.inStock ? 'Sold Out' : 'In Stock'}.`,
      });
    } catch {
      setActionBanner({
        type: 'error',
        text: `Failed to update "${product.name}".`,
      });
    } finally {
      setBusyProductId(null);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    setBusyProductId(product.id);
    setActionBanner(null);
    try {
      await deleteProductById(product.id);
      setConfirmDeleteId(null);
      setActionBanner({
        type: 'success',
        text: `Deleted "${product.name}".`,
      });
    } catch {
      setActionBanner({
        type: 'error',
        text: `Failed to delete "${product.name}".`,
      });
    } finally {
      setBusyProductId(null);
    }
  };

  const handleSeedCloud = async () => {
    setSeedingCloud(true);
    setActionBanner(null);
    try {
      await seedInitialCatalog();
      setActionBanner({
        type: 'success',
        text: 'Starter dresses imported.',
      });
    } catch {
      setActionBanner({
        type: 'error',
        text: 'Could not import starter dresses.',
      });
    } finally {
      setSeedingCloud(false);
    }
  };

  const sizePoolForCategory = useMemo(() => {
    if (form.categorySlug === 'kids') return KIDS_SIZES;
    if (form.categorySlug === 'women') return WOMEN_SIZES;
    return form.subCategory.toLowerCase().includes('trouser')
      ? TROUSER_SIZES
      : [...MEN_SHIRT_SIZES, ...TROUSER_SIZES];
  }, [form.categorySlug, form.subCategory]);

  // 1. Loading State
  if (authLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B1312] px-6 text-[#F5EFE4]">
        <Loader2 className="h-7 w-7 animate-spin text-[#D9B26F]" />
        <p className="mt-4 text-xs uppercase tracking-[0.2em] text-[#A6B5B0]">
          Loading
        </p>
      </div>
    );
  }

  // 2. Unauthenticated Google Sign-In Gate
  if (!authUser) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B1312] px-5 py-10 text-[#F5EFE4]">
        <div className="w-full max-w-sm border border-white/15 bg-[#111D1B] p-7">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#D9B26F]">
                BHAGAWAN DRESSES
              </p>
              <h1 className="mt-1 font-editorial text-3xl text-[#F5EFE4]">
                Admin Login
              </h1>
            </div>
            <ShieldCheck className="h-6 w-6 text-[#D9B26F]" />
          </div>

          {authError && (
            <div className="mt-4 border border-red-500/40 bg-red-950/30 px-3.5 py-2.5 text-xs text-red-200">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleGoogleSignIn()}
            disabled={signingIn}
            className="mt-6 flex min-h-[48px] w-full items-center justify-center gap-2.5 border border-[#D9B26F] bg-[#D9B26F] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B1312] transition hover:bg-[#E8CB92] disabled:opacity-60"
          >
            {signingIn ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
            Sign in with Google
          </button>

          <Link
            to="/"
            className="mt-4 flex min-h-[44px] items-center justify-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#A6B5B0] hover:text-[#F5EFE4]"
          >
            <span>Back to Store</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  // 3. Unauthorized Google Account
  if (!role) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B1312] px-5 py-10 text-[#F5EFE4]">
        <div className="w-full max-w-sm border border-white/15 bg-[#111D1B] p-7">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#D9B26F]">
            BHAGAWAN DRESSES
          </p>
          <h1 className="mt-1 font-editorial text-3xl text-[#F5EFE4]">
            Access Restricted
          </h1>
          <p className="mt-3 text-sm text-[#A6B5B0]">
            Signed in as <span className="text-[#F5EFE4]">{authUser.email}</span>. Please sign in with the shop owner Google account.
          </p>

          {authError && (
            <div className="mt-4 border border-red-500/40 bg-red-950/30 px-3.5 py-2.5 text-xs text-red-200">
              {authError}
            </div>
          )}

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => void handleSwitchAccount()}
              disabled={signingIn}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 border border-[#D9B26F] bg-[#D9B26F] px-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B1312] hover:bg-[#E8CB92] disabled:opacity-60"
            >
              {signingIn && <Loader2 className="h-4 w-4 animate-spin" />}
              Switch Account
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 border border-white/15 px-5 text-xs uppercase tracking-[0.14em] text-[#F5EFE4]"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
            <Link
              to="/"
              className="flex min-h-[44px] items-center justify-center text-xs uppercase tracking-[0.14em] text-[#A6B5B0] hover:text-[#F5EFE4]"
            >
              Back to Store
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 4. Clean, Mobile-First Admin Dashboard
  return (
    <div className="min-h-screen bg-[#0B1312] text-[#F5EFE4]">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B1312]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#D9B26F]">
              BHAGAWAN DRESSES
            </p>
            <h1 className="font-editorial text-2xl text-[#F5EFE4] truncate">
              Stock Manager
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              aria-label="View Store"
              className="inline-flex min-h-[44px] items-center gap-1.5 border border-white/15 px-3 text-xs uppercase tracking-[0.12em] text-[#F5EFE4] hover:border-[#D9B26F]/60"
            >
              <ExternalLink className="h-4 w-4" />
              <span className="hidden sm:inline">Store</span>
            </Link>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex min-h-[44px] items-center gap-1.5 border border-[#D9B26F] bg-[#D9B26F] px-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B1312] hover:bg-[#E8CB92]"
            >
              <Plus className="h-4 w-4" />
              <span>Add Dress</span>
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              aria-label="Sign Out"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-white/15 px-3 text-xs uppercase tracking-[0.12em] text-[#A6B5B0] hover:text-[#F5EFE4]"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline sm:ml-1.5">Exit</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6 space-y-5">
        {catalogError && (
          <div className="border border-red-500/40 bg-red-950/30 px-4 py-3 text-xs text-red-200">
            {catalogError} — Publish your security rules in Firestore Console to sync live changes.
          </div>
        )}

        {actionBanner && (
          <div
            className={`flex items-center justify-between gap-3 border px-4 py-2.5 text-xs ${
              actionBanner.type === 'success'
                ? 'border-[#D9B26F]/50 bg-[#18150E] text-[#F5EFE4]'
                : 'border-red-500/40 bg-red-950/30 text-red-200'
            }`}
          >
            <span>{actionBanner.text}</span>
            <button
              type="button"
              onClick={() => setActionBanner(null)}
              aria-label="Close"
              className="p-1 text-[#A6B5B0] hover:text-[#F5EFE4]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {!usingLiveDb && !catalogLoading && (
          <div className="flex flex-wrap items-center justify-between gap-3 border border-[#D9B26F]/40 bg-[#12110E] p-4">
            <p className="text-xs sm:text-sm text-[#F5EFE4]">
              Import the 13 starter dresses to edit or delete them anytime.
            </p>
            <button
              type="button"
              onClick={() => void handleSeedCloud()}
              disabled={seedingCloud}
              className="inline-flex min-h-[44px] items-center gap-2 border border-[#D9B26F] bg-[#D9B26F] px-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B1312] hover:bg-[#E8CB92] disabled:opacity-60"
            >
              {seedingCloud ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Database className="h-4 w-4" />
              )}
              Import Starter Dresses
            </button>
          </div>
        )}

        {/* Compact Summary + Search/Filter */}
        <section className="space-y-3 border border-white/10 bg-[#111D1B] p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3 text-xs tabular-nums">
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-[#A6B5B0]">
                Total <strong className="text-[#F5EFE4]">{stats.total}</strong>
              </span>
              <span className="text-[#A6B5B0]">
                In Stock <strong className="text-[#D9B26F]">{stats.inStock}</strong>
              </span>
              <span className="text-[#A6B5B0]">
                Sold Out <strong className="text-[#F5EFE4]">{stats.soldOut}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => void refreshCatalog()}
              disabled={catalogLoading}
              aria-label="Refresh stock"
              className="inline-flex min-h-[36px] items-center gap-1.5 border border-white/15 px-3 text-[11px] uppercase tracking-[0.12em] text-[#A6B5B0] hover:text-[#F5EFE4]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${catalogLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A6B5B0]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dresses..."
                className="min-h-[44px] w-full border border-white/15 bg-[#0B1312] pl-9 pr-3 text-sm text-[#F5EFE4] placeholder-[#A6B5B0]/60 focus:border-[#D9B26F] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <div className="flex border border-white/15 bg-[#0B1312]">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'men', label: 'Men' },
                    { id: 'women', label: 'Women' },
                    { id: 'kids', label: 'Kids' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCategoryFilter(tab.id)}
                    className={`min-h-[42px] px-3 text-xs uppercase tracking-[0.12em] transition ${
                      categoryFilter === tab.id
                        ? 'bg-[#D9B26F] font-semibold text-[#0B1312]'
                        : 'text-[#A6B5B0] hover:text-[#F5EFE4]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex border border-white/15 bg-[#0B1312]">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'in', label: 'In Stock' },
                    { id: 'out', label: 'Sold Out' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStockFilter(tab.id)}
                    className={`min-h-[42px] px-3 text-xs uppercase tracking-[0.12em] transition ${
                      stockFilter === tab.id
                        ? 'bg-white/15 font-medium text-[#F5EFE4]'
                        : 'text-[#A6B5B0] hover:text-[#F5EFE4]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Product List */}
        <section className="border border-white/10 bg-[#111D1B]">
          {catalogLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-[#D9B26F]" />
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <p className="font-editorial text-2xl text-[#F5EFE4]">No dresses found</p>
              <button
                type="button"
                onClick={openAddModal}
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 border border-[#D9B26F] bg-[#D9B26F] px-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B1312]"
              >
                <Plus className="h-4 w-4" />
                Add Dress
              </button>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] uppercase tracking-[0.16em] text-[#A6B5B0]">
                      <th className="px-5 py-3.5 font-medium">Dress</th>
                      <th className="px-4 py-3.5 font-medium">Category</th>
                      <th className="px-4 py-3.5 font-medium">Price</th>
                      <th className="px-4 py-3.5 font-medium">Sizes</th>
                      <th className="px-4 py-3.5 font-medium">Stock</th>
                      <th className="px-5 py-3.5 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-sm">
                    {filteredProducts.map((product) => {
                      const isBusy = busyProductId === product.id;
                      const isConfirmingDelete = confirmDeleteId === product.id;
                      const isAvailable = product.inStock && product.stockCount > 0;
                      const photoCount =
                        product.galleryImages?.length || (product.primaryImage ? 1 : 0);
                      return (
                        <tr key={product.id} className="hover:bg-white/[0.02]">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3.5">
                              <div className="relative h-16 w-12 shrink-0 overflow-hidden border border-white/10 bg-[#0B1312]">
                                <ProductVisual
                                  src={product.primaryImage}
                                  alt={product.name}
                                  silhouette={product.silhouette}
                                  palette={product.atelierPalette}
                                />
                                {photoCount > 1 && (
                                  <span className="absolute right-0.5 bottom-0.5 bg-black/80 px-1 text-[10px] text-[#F5EFE4] tabular-nums">
                                    +{photoCount - 1}
                                  </span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="font-medium text-[#F5EFE4] truncate max-w-xs">
                                  {product.name}
                                </p>
                                <p className="mt-0.5 text-xs text-[#A6B5B0]">
                                  {product.colors.length} {product.colors.length === 1 ? 'color' : 'colors'}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="text-[#F5EFE4]">{product.subCategory}</p>
                            <p className="text-xs uppercase text-[#A6B5B0]">{product.categorySlug}</p>
                          </td>
                          <td className="px-4 py-3.5 tabular-nums">
                            <p className="font-medium text-[#F5EFE4]">{formatINR(product.price)}</p>
                            {product.originalPrice && product.originalPrice > product.price && (
                              <p className="text-xs text-[#A6B5B0] line-through">
                                {formatINR(product.originalPrice)}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-[#A6B5B0] max-w-[170px]">
                            {product.sizes.join(', ')}
                          </td>
                          <td className="px-4 py-3.5">
                            <button
                              type="button"
                              onClick={() => void handleToggleStock(product)}
                              disabled={isBusy}
                              className={`inline-flex min-h-[38px] items-center gap-2 border px-3 text-xs uppercase tracking-[0.12em] disabled:opacity-50 ${
                                isAvailable
                                  ? 'border-[#D9B26F]/50 bg-[#1B1811] text-[#E8CB92]'
                                  : 'border-white/15 bg-[#172724] text-[#A6B5B0]'
                              }`}
                            >
                              {isBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                              <span className="tabular-nums">
                                {isAvailable ? `In Stock (${product.stockCount})` : 'Sold Out'}
                              </span>
                            </button>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            {isConfirmingDelete ? (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteProduct(product)}
                                  disabled={isBusy}
                                  className="min-h-[38px] border border-red-500/70 bg-red-600/90 px-3 text-xs uppercase text-white"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="min-h-[38px] border border-white/15 px-3 text-xs uppercase text-[#A6B5B0]"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(product)}
                                  className="inline-flex min-h-[38px] items-center gap-1.5 border border-white/15 px-3 text-xs uppercase text-[#F5EFE4] hover:border-[#D9B26F]"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(product.id)}
                                  aria-label={`Delete ${product.name}`}
                                  className="inline-flex min-h-[38px] items-center justify-center border border-white/15 px-3 text-[#A6B5B0] hover:border-red-500/60 hover:text-red-300"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Stacked Cards */}
              <div className="divide-y divide-white/10 lg:hidden">
                {filteredProducts.map((product) => {
                  const isBusy = busyProductId === product.id;
                  const isConfirmingDelete = confirmDeleteId === product.id;
                  const isAvailable = product.inStock && product.stockCount > 0;
                  const photoCount =
                    product.galleryImages?.length || (product.primaryImage ? 1 : 0);
                  return (
                    <div key={product.id} className="p-4 space-y-3.5">
                      <div className="flex gap-3.5">
                        <div className="relative h-24 w-[72px] shrink-0 overflow-hidden border border-white/10 bg-[#0B1312]">
                          <ProductVisual
                            src={product.primaryImage}
                            alt={product.name}
                            silhouette={product.silhouette}
                            palette={product.atelierPalette}
                          />
                          {photoCount > 1 && (
                            <span className="absolute right-0.5 bottom-0.5 bg-black/80 px-1 text-[10px] text-[#F5EFE4] tabular-nums">
                              +{photoCount - 1}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] uppercase tracking-[0.14em] text-[#D9B26F]">
                            {product.category}
                          </p>
                          <h3 className="mt-0.5 font-medium text-[#F5EFE4] leading-snug">
                            {product.name}
                          </h3>
                          <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
                            <span className="text-base font-semibold text-[#F5EFE4]">
                              {formatINR(product.price)}
                            </span>
                            {product.originalPrice && product.originalPrice > product.price && (
                              <span className="text-xs text-[#A6B5B0] line-through">
                                {formatINR(product.originalPrice)}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-[#A6B5B0] truncate">
                            {product.sizes.join(', ')}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleToggleStock(product)}
                          disabled={isBusy}
                          className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 border px-3 text-xs uppercase tracking-[0.12em] disabled:opacity-50 ${
                            isAvailable
                              ? 'border-[#D9B26F]/50 bg-[#1B1811] text-[#E8CB92]'
                              : 'border-white/15 bg-[#172724] text-[#A6B5B0]'
                          }`}
                        >
                          {isBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                          <span className="tabular-nums">
                            {isAvailable ? `In Stock (${product.stockCount})` : 'Sold Out'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 border border-white/15 px-4 text-xs uppercase tracking-[0.12em] text-[#F5EFE4] hover:border-[#D9B26F]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>

                        {isConfirmingDelete ? (
                          <div className="flex w-full gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => void handleDeleteProduct(product)}
                              disabled={isBusy}
                              className="min-h-[44px] flex-1 border border-red-500/70 bg-red-600/90 text-xs font-medium uppercase text-white"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="min-h-[44px] flex-1 border border-white/15 text-xs uppercase text-[#A6B5B0]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(product.id)}
                            aria-label={`Delete ${product.name}`}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-white/15 text-[#A6B5B0] hover:border-red-500/60 hover:text-red-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>
      </main>

      {/* Simple Mobile-Friendly Add / Edit Dress Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 sm:items-center sm:p-5 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dress-modal-title"
        >
          <div className="flex max-h-[94vh] w-full max-w-2xl flex-col border border-white/15 bg-[#111D1B] text-[#F5EFE4]">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5 sm:px-6">
              <h2 id="dress-modal-title" className="font-editorial text-2xl text-[#F5EFE4]">
                {editingId ? 'Edit Dress' : 'Add New Dress'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center text-[#A6B5B0] hover:text-[#F5EFE4]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Hidden inputs for multi-photo gallery and per-color photo upload */}
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => void handleGalleryPhotosSelect(e)}
              className="hidden"
            />
            <input
              ref={colorFileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handleColorPhotoSelect(e)}
              className="hidden"
            />

            <form onSubmit={handleSaveDress} className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 space-y-6">
              {formError && (
                <div className="border border-red-500/40 bg-red-950/30 px-3.5 py-2.5 text-xs text-red-200">
                  {formError}
                </div>
              )}

              {/* 1. Multiple Product Photos */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs uppercase tracking-[0.14em] text-[#D9B26F]">
                    Product Photos ({form.galleryImages.length}/{MAX_GALLERY_PHOTOS})
                  </span>
                  {form.galleryImages.length < MAX_GALLERY_PHOTOS && (
                    <button
                      type="button"
                      onClick={() => galleryInputRef.current?.click()}
                      disabled={compressingPhoto}
                      className="inline-flex min-h-[40px] items-center gap-2 border border-[#D9B26F] bg-[#D9B26F] px-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#0B1312] hover:bg-[#E8CB92] disabled:opacity-60"
                    >
                      {compressingPhoto ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Camera className="h-4 w-4" />
                      )}
                      {compressingPhoto ? 'Uploading...' : 'Add Photos'}
                    </button>
                  )}
                </div>

                {form.galleryImages.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    disabled={compressingPhoto}
                    className="flex min-h-[112px] w-full flex-col items-center justify-center gap-2 border border-dashed border-white/25 bg-[#0B1312] p-5 text-center transition hover:border-[#D9B26F]"
                  >
                    <ImagePlus className="h-6 w-6 text-[#D9B26F]" />
                    <span className="text-xs text-[#F5EFE4]">
                      Tap to upload 1 or more dress photos
                    </span>
                  </button>
                ) : (
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                    {form.galleryImages.map((imgSrc, idx) => (
                      <div
                        key={`${idx}-${imgSrc.slice(0, 24)}`}
                        className="group relative aspect-[3/4] overflow-hidden border border-white/15 bg-[#0B1312]"
                      >
                        <img
                          src={imgSrc}
                          alt={`Product ${idx + 1}`}
                          className="h-full w-full object-cover object-top"
                        />
                        {idx === 0 ? (
                          <span className="absolute top-1 left-1 bg-[#D9B26F] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[#0B1312]">
                            Cover
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setAsCoverPhoto(idx)}
                            title="Set as cover photo"
                            className="absolute bottom-1 left-1 inline-flex items-center gap-1 bg-black/80 px-1.5 py-1 text-[10px] text-[#F5EFE4] hover:text-[#D9B26F]"
                          >
                            <Star className="h-3 w-3" />
                            <span>Cover</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeGalleryPhoto(idx)}
                          aria-label="Remove photo"
                          className="absolute top-1 right-1 flex h-7 w-7 items-center justify-center bg-black/80 text-white hover:bg-red-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 2. Basic Info */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#A6B5B0]">
                    Dress Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g. Ivory Cotton Formal Shirt"
                    className="mt-1.5 min-h-[44px] w-full border border-white/15 bg-[#0B1312] px-3.5 text-sm text-[#F5EFE4] focus:border-[#D9B26F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#A6B5B0]">
                    Department *
                  </label>
                  <div className="mt-1.5 grid grid-cols-3 border border-white/15 bg-[#0B1312]">
                    {(['men', 'women', 'kids'] as const).map((slug) => (
                      <button
                        key={slug}
                        type="button"
                        onClick={() => handleCategoryChange(slug)}
                        className={`min-h-[44px] text-xs uppercase tracking-[0.12em] ${
                          form.categorySlug === slug
                            ? 'bg-[#D9B26F] font-semibold text-[#0B1312]'
                            : 'text-[#A6B5B0] hover:text-[#F5EFE4]'
                        }`}
                      >
                        {slug}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#A6B5B0]">
                    Category Type *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={50}
                    value={form.subCategory}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        subCategory: e.target.value,
                        silhouette: getDefaultSilhouette(prev.categorySlug, e.target.value),
                      }))
                    }
                    placeholder="e.g. Oversized T-Shirts, Baggy Pants, Indian Traditional"
                    className="mt-1.5 min-h-[44px] w-full border border-white/15 bg-[#0B1312] px-3.5 text-sm text-[#F5EFE4] focus:border-[#D9B26F] focus:outline-none"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {availableCategoryTypes.map((preset) => {
                      const isActive =
                        form.subCategory.trim().toLowerCase() === preset.toLowerCase();
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              subCategory: preset,
                              silhouette: getDefaultSilhouette(prev.categorySlug, preset),
                              sizes: editingId
                                ? prev.sizes
                                : getDefaultSizes(prev.categorySlug, preset),
                            }))
                          }
                          className={`min-h-[38px] border px-3 text-xs transition-colors ${
                            isActive
                              ? 'border-[#D9B26F] bg-[#D9B26F]/15 text-[#D9B26F]'
                              : 'border-white/10 text-[#A6B5B0] hover:border-white/25 hover:text-[#F5EFE4]'
                          }`}
                        >
                          {preset}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => {
                        setShowCustomCategoryInput((prev) => !prev);
                        setFormError(null);
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1 border border-dashed border-[#D9B26F]/60 px-3 text-xs text-[#D9B26F] hover:border-[#D9B26F]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Create Custom
                    </button>
                  </div>

                  {showCustomCategoryInput && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2 border border-white/10 bg-[#0B1312] p-2.5">
                      <input
                        type="text"
                        value={customCategoryInput}
                        onChange={(e) => setCustomCategoryInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleCreateCustomCategory();
                          }
                        }}
                        maxLength={50}
                        placeholder="New category name (e.g. Cargo Pants, Sarees, Co-ord Sets)"
                        className="min-h-[42px] min-w-[180px] flex-1 border border-white/15 bg-[#111D1B] px-3 text-sm text-[#F5EFE4] placeholder:text-[#A6B5B0]/60 focus:border-[#D9B26F] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleCreateCustomCategory}
                        className="min-h-[42px] bg-[#D9B26F] px-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#0B1312]"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowCustomCategoryInput(false);
                          setCustomCategoryInput('');
                        }}
                        className="min-h-[42px] border border-white/15 px-3 text-xs text-[#A6B5B0] hover:text-[#F5EFE4]"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#A6B5B0]">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={250000}
                    value={form.price}
                    onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
                    placeholder="1899"
                    className="mt-1.5 min-h-[44px] w-full border border-white/15 bg-[#0B1312] px-3.5 text-sm text-[#F5EFE4] tabular-nums focus:border-[#D9B26F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#A6B5B0]">
                    Original MRP (₹)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={500000}
                    value={form.originalPrice}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, originalPrice: e.target.value }))
                    }
                    placeholder="Optional"
                    className="mt-1.5 min-h-[44px] w-full border border-white/15 bg-[#0B1312] px-3.5 text-sm text-[#F5EFE4] tabular-nums focus:border-[#D9B26F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#A6B5B0]">
                    Stock Count *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={10000}
                    value={form.stockCount}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        stockCount: e.target.value,
                        inStock: Number(e.target.value) > 0 ? prev.inStock : false,
                      }))
                    }
                    className="mt-1.5 min-h-[44px] w-full border border-white/15 bg-[#0B1312] px-3.5 text-sm text-[#F5EFE4] tabular-nums focus:border-[#D9B26F] focus:outline-none"
                  />
                </div>

                <label className="flex min-h-[44px] cursor-pointer items-center justify-between border border-white/15 bg-[#0B1312] px-3.5 self-end">
                  <span className="text-xs uppercase tracking-[0.12em] text-[#F5EFE4]">
                    In Stock
                  </span>
                  <input
                    type="checkbox"
                    checked={form.inStock}
                    onChange={(e) => setForm((prev) => ({ ...prev, inStock: e.target.checked }))}
                    className="h-5 w-5 accent-[#D9B26F]"
                  />
                </label>
              </div>

              {/* 3. Sizes */}
              <div className="border-t border-white/10 pt-4 space-y-2.5">
                <span className="block text-xs uppercase tracking-[0.14em] text-[#D9B26F]">
                  Sizes
                </span>
                <div className="flex flex-wrap gap-2">
                  {Array.from(new Set([...sizePoolForCategory, ...form.sizes])).map((size) => {
                    const selected = form.sizes.includes(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggleSizeOption(size)}
                        className={`inline-flex min-h-[40px] items-center gap-1.5 border px-3 text-xs ${
                          selected
                            ? 'border-[#D9B26F] bg-[#D9B26F] font-semibold text-[#0B1312]'
                            : 'border-white/15 bg-[#0B1312] text-[#A6B5B0]'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3" />}
                        <span>{size}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2 max-w-xs">
                  <input
                    type="text"
                    value={customSizeInput}
                    onChange={(e) => setCustomSizeInput(e.target.value)}
                    placeholder="Other size (e.g. XXL)"
                    className="min-h-[40px] flex-1 border border-white/15 bg-[#0B1312] px-3 text-xs text-[#F5EFE4] focus:border-[#D9B26F] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addCustomSize}
                    className="min-h-[40px] border border-white/20 px-4 text-xs uppercase text-[#F5EFE4]"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* 4. Colors & Per-Color Photos */}
              <div className="border-t border-white/10 pt-4 space-y-3">
                <span className="block text-xs uppercase tracking-[0.14em] text-[#D9B26F]">
                  Colors &amp; Color Photos
                </span>

                <div className="flex flex-wrap gap-2">
                  {COLOR_PRESETS.map((c) => {
                    const selected = form.colors.some(
                      (fc) => fc.name.toLowerCase() === c.name.toLowerCase()
                    );
                    return (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => toggleColorPreset(c)}
                        className={`inline-flex min-h-[40px] items-center gap-2 border px-3 text-xs ${
                          selected
                            ? 'border-[#D9B26F] bg-[#1B1811] text-[#F5EFE4]'
                            : 'border-white/15 bg-[#0B1312] text-[#A6B5B0]'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-white/30"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span>{c.name}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Add custom color */}
                <div className="flex items-center gap-2 max-w-md">
                  <input
                    type="color"
                    value={customColorHex}
                    onChange={(e) => setCustomColorHex(e.target.value)}
                    aria-label="Color picker"
                    className="h-10 w-10 cursor-pointer border border-white/15 bg-[#0B1312] p-1"
                  />
                  <input
                    type="text"
                    value={customColorName}
                    onChange={(e) => setCustomColorName(e.target.value)}
                    placeholder="Add custom color (e.g. Bottle Green)"
                    className="min-h-[40px] flex-1 border border-white/15 bg-[#0B1312] px-3 text-xs text-[#F5EFE4] focus:border-[#D9B26F] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addCustomColor}
                    className="min-h-[40px] border border-white/20 px-4 text-xs uppercase text-[#F5EFE4]"
                  >
                    Add
                  </button>
                </div>

                {/* Selected colors with simple Upload Photo button per color */}
                <div className="divide-y divide-white/10 border border-white/10 bg-[#0B1312]">
                  {form.colors.map((color) => {
                    const isUploadingThis = compressingColorName === color.name;
                    return (
                      <div
                        key={color.name}
                        className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5"
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-4 w-4 rounded-full border border-white/30 shrink-0"
                            style={{ backgroundColor: color.hex }}
                          />
                          <span className="text-xs font-medium text-[#F5EFE4]">
                            {color.name}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {color.image && (
                            <img
                              src={color.image}
                              alt={color.name}
                              className="h-10 w-8 object-cover border border-white/20"
                            />
                          )}

                          <button
                            type="button"
                            onClick={() => triggerColorPhotoPicker(color.name)}
                            disabled={Boolean(compressingColorName)}
                            className="inline-flex min-h-[38px] items-center gap-1.5 border border-white/20 px-3 text-[11px] uppercase tracking-[0.1em] text-[#F5EFE4] hover:border-[#D9B26F]"
                          >
                            {isUploadingThis ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Camera className="h-3.5 w-3.5 text-[#D9B26F]" />
                            )}
                            <span>{color.image ? 'Change Photo' : 'Upload Photo'}</span>
                          </button>

                          {color.image && (
                            <button
                              type="button"
                              onClick={() => removeColorPhoto(color.name)}
                              aria-label={`Remove ${color.name} photo`}
                              className="flex min-h-[38px] min-w-[38px] items-center justify-center border border-white/15 text-[#A6B5B0] hover:text-red-300"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}

                          {form.colors.length > 1 && (
                            <button
                              type="button"
                              onClick={() => toggleColorPreset(color)}
                              aria-label={`Remove color ${color.name}`}
                              className="flex min-h-[38px] min-w-[38px] items-center justify-center border border-white/15 text-[#A6B5B0] hover:text-red-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 5. Optional Details Accordion */}
              <div className="border-t border-white/10 pt-3">
                <button
                  type="button"
                  onClick={() => setShowMoreDetails((v) => !v)}
                  className="flex min-h-[42px] w-full items-center justify-between text-xs uppercase tracking-[0.14em] text-[#A6B5B0] hover:text-[#F5EFE4]"
                >
                  <span>More Details (Fabric, Tag, Notes)</span>
                  {showMoreDetails ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>

                {showMoreDetails && (
                  <div className="mt-3 grid gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs uppercase tracking-[0.12em] text-[#A6B5B0]">
                        Fabric
                      </label>
                      <input
                        type="text"
                        value={form.fabric}
                        onChange={(e) => setForm((prev) => ({ ...prev, fabric: e.target.value }))}
                        placeholder="e.g. 100% Cotton"
                        className="mt-1 min-h-[42px] w-full border border-white/15 bg-[#0B1312] px-3 text-sm text-[#F5EFE4] focus:border-[#D9B26F] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-[0.12em] text-[#A6B5B0]">
                        Highlight Tag
                      </label>
                      <select
                        value={form.tag}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            tag: e.target.value as DressFormState['tag'],
                          }))
                        }
                        className="mt-1 min-h-[42px] w-full border border-white/15 bg-[#0B1312] px-3 text-sm text-[#F5EFE4] focus:border-[#D9B26F] focus:outline-none"
                      >
                        <option value="">None</option>
                        <option value="New Arrival">New Arrival</option>
                        <option value="Best Seller">Best Seller</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-[0.12em] text-[#A6B5B0]">
                        Fit
                      </label>
                      <input
                        type="text"
                        value={form.fit}
                        onChange={(e) => setForm((prev) => ({ ...prev, fit: e.target.value }))}
                        placeholder="Regular Fit"
                        className="mt-1 min-h-[42px] w-full border border-white/15 bg-[#0B1312] px-3 text-sm text-[#F5EFE4] focus:border-[#D9B26F] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-[0.12em] text-[#A6B5B0]">
                        Wash Care
                      </label>
                      <input
                        type="text"
                        value={form.care}
                        onChange={(e) => setForm((prev) => ({ ...prev, care: e.target.value }))}
                        placeholder="Gentle cold wash"
                        className="mt-1 min-h-[42px] w-full border border-white/15 bg-[#0B1312] px-3 text-sm text-[#F5EFE4] focus:border-[#D9B26F] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs uppercase tracking-[0.12em] text-[#A6B5B0]">
                        Description
                      </label>
                      <textarea
                        rows={2}
                        value={form.description}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, description: e.target.value }))
                        }
                        placeholder="Short product note..."
                        className="mt-1 w-full border border-white/15 bg-[#0B1312] p-3 text-sm text-[#F5EFE4] focus:border-[#D9B26F] focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div className="flex gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[46px] flex-1 border border-white/15 text-xs uppercase tracking-[0.14em] text-[#A6B5B0] hover:text-[#F5EFE4]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingForm || compressingPhoto || Boolean(compressingColorName)}
                  className="inline-flex min-h-[46px] flex-[2] items-center justify-center gap-2 border border-[#D9B26F] bg-[#D9B26F] text-xs font-semibold uppercase tracking-[0.16em] text-[#0B1312] hover:bg-[#E8CB92] disabled:opacity-60"
                >
                  {savingForm && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingId ? 'Save Changes' : 'Publish Dress'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
