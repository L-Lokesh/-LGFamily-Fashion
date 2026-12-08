import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import api, { apiErrorMessage } from '../lib/api';
import { useAuth } from './AuthContext';

const STORAGE_KEY = 'gw_guest_cart_v1';
const FREE_SHIPPING = 999;
const SHIPPING_FEE = 79;

const CartContext = createContext(null);

function readGuestCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function totalsFor(items) {
  const itemsPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingPrice = itemsPrice >= FREE_SHIPPING || itemsPrice === 0 ? 0 : SHIPPING_FEE;
  return { itemsPrice, shippingPrice, totalPrice: itemsPrice + shippingPrice };
}

function decorateGuestItems(items) {
  return items
    .filter((item) => item && item.product && item.variant)
    .map((item) => ({
      ...item,
      lineTotal: item.price * item.quantity,
      key: `${item.product._id}:${item.variant._id}`,
    }));
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [serverSummary, setServerSummary] = useState(totalsFor([]));
  const [warnings, setWarnings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const lastUser = useRef(null);

  const summary = useMemo(() => (user ? serverSummary : totalsFor(items)), [items, user, serverSummary]);

  const count = useMemo(() => items.reduce((sum, item) => sum + (item.quantity || 0), 0), [items]);

  const applyServerCart = useCallback((cart) => {
    setItems(cart?.items || []);
    setServerSummary(cart?.summary || totalsFor(cart?.items || []));
    setWarnings(cart?.warnings || []);
  }, []);

  const loadServerCart = useCallback(async () => {
    try {
      const { data } = await api.get('/cart');
      applyServerCart(data.cart);
    } catch {
      setItems([]);
    }
  }, [applyServerCart]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (user) {
        const guest = readGuestCart();
        setLoading(true);
        try {
          if (guest.length && lastUser.current !== user._id) {
            const { data } = await api.post('/cart/merge', {
              items: guest.map((item) => ({
                productId: item.product._id,
                variantId: item.variant._id,
                quantity: item.quantity,
              })),
            });
            if (active) applyServerCart(data.cart);
            localStorage.removeItem(STORAGE_KEY);
            if (data.merged) toast.success('Your guest bag was saved to your account');
          } else {
            const { data } = await api.get('/cart');
            if (active) applyServerCart(data.cart);
          }
          lastUser.current = user._id;
        } catch {
          if (active) setItems([]);
        } finally {
          if (active) setLoading(false);
        }
      } else {
        lastUser.current = null;
        const guest = decorateGuestItems(readGuestCart());
        if (active) {
          setItems(guest);
          setWarnings([]);
          setLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [user, applyServerCart]);

  const addToCart = useCallback(
    async (product, variant, quantity = 1) => {
      if (!product?._id || !variant?._id) return;
      setBusy(true);
      try {
        if (user) {
          const { data } = await api.post('/cart', {
            productId: product._id,
            variantId: variant._id,
            quantity,
          });
          applyServerCart(data.cart);
          toast.success('Added to your bag');
        } else {
          const guest = decorateGuestItems(readGuestCart());
          const existing = guest.find((item) => item.variant._id === variant._id);
          const max = Math.min(variant.stock || 10, 10);
          if (existing) {
            existing.quantity = Math.min(existing.quantity + quantity, max);
          } else {
            guest.push({
              product: {
                _id: product._id,
                name: product.name,
                slug: product.slug,
                brand: product.brand,
                image: product.images?.[0] || product.image,
                price: product.price,
                mrp: product.mrp,
              },
              variant: {
                _id: variant._id,
                size: variant.size,
                color: variant.color,
                colorHex: variant.colorHex,
                stock: variant.stock,
              },
              price: variant.priceOverride ?? product.price,
              mrp: product.mrp,
              quantity: Math.min(quantity, max),
            });
          }
          writeGuestCart(guest);
          setItems(decorateGuestItems(guest));
          toast.success('Added to your bag');
        }
      } catch (error) {
        toast.error(apiErrorMessage(error));
      } finally {
        setBusy(false);
      }
    },
    [user, applyServerCart]
  );

  const updateQuantity = useCallback(
    async (variantId, quantity) => {
      setBusy(true);
      try {
        if (user) {
          const { data } = await api.patch(`/cart/${variantId}`, { quantity });
          applyServerCart(data.cart);
        } else {
          const guest = decorateGuestItems(readGuestCart());
          const next =
            quantity <= 0
              ? guest.filter((item) => item.variant._id !== variantId)
              : guest.map((item) =>
                  item.variant._id === variantId
                    ? { ...item, quantity: Math.min(quantity, item.variant.stock || 10, 10) }
                    : item
                );
          writeGuestCart(next);
          setItems(decorateGuestItems(next));
        }
      } catch (error) {
        toast.error(apiErrorMessage(error));
      } finally {
        setBusy(false);
      }
    },
    [user, applyServerCart]
  );

  const removeItem = useCallback(
    async (variantId) => {
      setBusy(true);
      try {
        if (user) {
          const { data } = await api.delete(`/cart/${variantId}`);
          applyServerCart(data.cart);
        } else {
          const next = decorateGuestItems(readGuestCart()).filter((item) => item.variant._id !== variantId);
          writeGuestCart(next);
          setItems(next);
        }
        toast.success('Item removed');
      } catch (error) {
        toast.error(apiErrorMessage(error));
      } finally {
        setBusy(false);
      }
    },
    [user, applyServerCart]
  );

  const clearCart = useCallback(async () => {
    if (user) {
      try {
        const { data } = await api.delete('/cart');
        applyServerCart(data.cart);
      } catch {
        setItems([]);
      }
    } else {
      localStorage.removeItem(STORAGE_KEY);
      setItems([]);
      setServerSummary(totalsFor([]));
    }
  }, [user, applyServerCart]);

  const value = useMemo(
    () => ({
      items,
      count,
      summary: summary?.totalPrice !== undefined ? summary : totalsFor(items),
      warnings,
      loading,
      busy,
      addToCart,
      updateQuantity,
      removeItem,
      clearCart,
      refreshCart: user ? loadServerCart : async () => {},
    }),
    [items, count, summary, warnings, loading, busy, addToCart, updateQuantity, removeItem, clearCart, user, loadServerCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
