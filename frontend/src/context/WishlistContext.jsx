import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { apiErrorMessage } from '../lib/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!user) {
      setProducts([]);
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.get('/wishlist');
      setProducts(data.products || []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const ids = useMemo(() => new Set(products.map((product) => product._id)), [products]);

  const toggle = useCallback(
    async (product) => {
      if (!user) {
        toast.error('Sign in to save pieces to your wishlist');
        navigate('/login', { state: { from: window.location.pathname } });
        return;
      }
      const saved = ids.has(product._id);
      try {
        if (saved) {
          await api.delete(`/wishlist/${product._id}`);
          setProducts((current) => current.filter((item) => item._id !== product._id));
          toast.success('Removed from wishlist');
        } else {
          await api.post('/wishlist', { productId: product._id });
          setProducts((current) => [...current, product]);
          toast.success('Saved to wishlist');
        }
      } catch (error) {
        toast.error(apiErrorMessage(error));
      }
    },
    [user, ids, navigate]
  );

  const remove = useCallback(
    async (productId) => {
      try {
        await api.delete(`/wishlist/${productId}`);
        setProducts((current) => current.filter((item) => item._id !== productId));
        toast.success('Removed from wishlist');
      } catch (error) {
        toast.error(apiErrorMessage(error));
      }
    },
    []
  );

  const moveToCart = useCallback(
    async (productId) => {
      try {
        await api.post(`/wishlist/${productId}/move-to-cart`, {});
        setProducts((current) => current.filter((item) => item._id !== productId));
        toast.success('Moved to your bag');
        return true;
      } catch (error) {
        toast.error(apiErrorMessage(error));
        return false;
      }
    },
    []
  );

  const value = useMemo(
    () => ({ products, ids, loading, toggle, remove, moveToCart, refresh: load, count: products.length }),
    [products, ids, loading, toggle, remove, moveToCart, load]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used inside WishlistProvider');
  return context;
}
