import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

import { getUserCart, updateUserCart } from '../firebase/firestore';

const CartContext = createContext(null);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. Initial load (Local + Cloud)
  useEffect(() => {
    const loadCart = async () => {
      setLoading(true);
      
      // Get from localStorage first for instant UI
      const localCart = localStorage.getItem('cart');
      const initialItems = localCart ? JSON.parse(localCart) : [];
      setCartItems(initialItems);

      // If user is logged in, fetch from cloud and merge
      if (user) {
        try {
          const cloudItems = await getUserCart(user.uid);
          if (cloudItems && cloudItems.length > 0) {
            // Merge logic: local items + cloud items (cloud items take precedence if IDs match)
            setCartItems(prev => {
              const combined = [...prev];
              cloudItems.forEach(cloudItem => {
                const existingIdx = combined.findIndex(item => item.id === cloudItem.id);
                if (existingIdx > -1) {
                  // If both have it, take the cloud one (standard sync behavior)
                  combined[existingIdx] = cloudItem;
                } else {
                  combined.push(cloudItem);
                }
              });
              return combined;
            });
          }
        } catch (error) {
          console.error("Error syncing cart from cloud:", error);
        }
      }
      setLoading(false);
    };

    loadCart();
  }, [user]);

  // 2. Sync to LocalStorage and Cloud whenever cartItems changes
  useEffect(() => {
    if (!loading) {
      localStorage.setItem('cart', JSON.stringify(cartItems));
      
      if (user) {
        // Debounce cloud sync to avoid excessive writes
        const timer = setTimeout(() => {
          updateUserCart(user.uid, cartItems);
        }, 1000);
        return () => clearTimeout(timer);
      }
    }
  }, [cartItems, user, loading]);

  const updateCart = (newItems) => {
    setCartItems(newItems);
  };

  const addToCart = (product, quantity = 1) => {
    const existing = cartItems.find(item => item.id === product.id);
    let newItems;
    if (existing) {
      newItems = cartItems.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    } else {
      newItems = [...cartItems, { ...product, quantity }];
    }
    updateCart(newItems);
    toast.success(`${product.name} added to cart! 🛒`);
  };

  const removeFromCart = (productId) => {
    const newItems = cartItems.filter(item => item.id !== productId);
    updateCart(newItems);
    toast.success('Item removed from cart');
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) return;
    const newItems = cartItems.map(item =>
      item.id === productId ? { ...item, quantity } : item
    );
    updateCart(newItems);
  };

  const clearCart = () => {
    updateCart([]);
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => {
      const price = item.discount
        ? item.price - (item.price * item.discount) / 100
        : item.price;
      return total + price * item.quantity;
    }, 0);
  };

  const getCartCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  const value = {
    cartItems,
    loading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartCount,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export default CartContext;
