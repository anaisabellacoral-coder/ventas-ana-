import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  CartItem,
  CityCodRule,
  Product,
  ProductVariant,
  Review,
  Subscription,
  WishList,
} from '../types';

export type ActiveView = 'storefront' | 'subscriptions' | 'lists' | 'about' | 'admin';
export type LegalDocType = 'habeas' | 'consumer' | null;

interface StoreContextValue {
  calmMode: boolean;
  setCalmMode: (value: boolean) => void;
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  products: Product[];
  reviews: Review[];
  wishlists: WishList[];
  subscriptions: Subscription[];
  cityCodRules: CityCodRule[];
  loading: boolean;
  error: string | null;
  refreshData: () => Promise<void>;
  cart: CartItem[];
  addToCart: (product: Product, variant: ProductVariant, qty?: number) => void;
  updateCartQty: (productId: string, variantId: string, qty: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  sharedListSlug: string | null;
  setSharedListSlug: (slug: string | null) => void;
  legalDoc: LegalDocType;
  setLegalDoc: (doc: LegalDocType) => void;
  toastMessage: string | null;
  notify: (msg: string) => void;
  setReviews: React.Dispatch<React.SetStateAction<Review[]>>;
  setWishlists: React.Dispatch<React.SetStateAction<WishList[]>>;
  setSubscriptions: React.Dispatch<React.SetStateAction<Subscription[]>>;
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  setCityCodRules: React.Dispatch<React.SetStateAction<CityCodRule[]>>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [calmMode, setCalmModeState] = useState<boolean>(() => {
    try {
      return localStorage.getItem('cs_calm_mode') === 'true';
    } catch {
      return false;
    }
  });

  const [activeView, setActiveView] = useState<ActiveView>('storefront');
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [wishlists, setWishlists] = useState<WishList[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [cityCodRules, setCityCodRules] = useState<CityCodRule[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('cs_cart');
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [sharedListSlug, setSharedListSlug] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('lista');
  });
  const [legalDoc, setLegalDoc] = useState<LegalDocType>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const setCalmMode = useCallback((value: boolean) => {
    setCalmModeState(value);
    try {
      localStorage.setItem('cs_calm_mode', String(value));
    } catch {
      // ignore storage failure
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-calm', calmMode ? 'true' : 'false');
  }, [calmMode]);

  useEffect(() => {
    try {
      localStorage.setItem('cs_cart', JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    if (sharedListSlug) {
      setActiveView('lists');
    }
  }, [sharedListSlug]);

  const refreshData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/bootstrap');
      if (!res.ok) throw new Error('No se pudo cargar el catálogo');
      const data = await res.json();
      setProducts(data.products || []);
      setReviews(data.reviews || []);
      setWishlists(data.wishlists || []);
      setCityCodRules(data.cityCodRules || []);
      setSubscriptions(data.subscriptions || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de conexión');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const addToCart = useCallback(
    (product: Product, variant: ProductVariant, qty = 1) => {
      if (variant.stock <= 0) {
        notify('Esta variante se encuentra temporalmente agotada.');
        return;
      }
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.product.id === product.id && i.variant.id === variant.id
        );
        if (idx >= 0) {
          const updated = [...prev];
          const nextQty = Math.min(variant.stock, updated[idx].quantity + qty);
          updated[idx] = { ...updated[idx], product, variant, quantity: nextQty };
          return updated;
        }
        return [...prev, { product, variant, quantity: Math.min(variant.stock, qty) }];
      });
      notify(`Agregado a la bolsa: ${product.name}`);
    },
    [notify]
  );

  const updateCartQty = useCallback((productId: string, variantId: string, qty: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId && item.variant.id === variantId) {
            return { ...item, quantity: Math.min(item.variant.stock, qty) };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter((i) => !(i.product.id === productId && i.variant.id === variantId))
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  return (
    <StoreContext.Provider
      value={{
        calmMode,
        setCalmMode,
        activeView,
        setActiveView,
        products,
        reviews,
        wishlists,
        subscriptions,
        cityCodRules,
        loading,
        error,
        refreshData,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartOpen,
        setCartOpen,
        selectedProduct,
        setSelectedProduct,
        sharedListSlug,
        setSharedListSlug,
        legalDoc,
        setLegalDoc,
        toastMessage,
        notify,
        setReviews,
        setWishlists,
        setSubscriptions,
        setProducts,
        setCityCodRules,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
