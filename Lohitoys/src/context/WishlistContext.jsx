import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { getUserWishlist, updateUserWishlist } from '../firebase/firestore';
import toast from 'react-hot-toast';

const WishlistContext = createContext(null);

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadWishlist = async () => {
      if (user) {
        setLoading(true);
        try {
          const items = await getUserWishlist(user.uid);
          setWishlistItems(items);
        } catch (error) {
          console.error('Error loading wishlist:', error);
        }
        setLoading(false);
      } else {
        setWishlistItems([]);
      }
    };
    loadWishlist();
  }, [user]);

  const syncWishlist = async (items) => {
    if (user) {
      try {
        await updateUserWishlist(user.uid, items);
      } catch (error) {
        console.error('Error syncing wishlist:', error);
      }
    }
  };

  const addToWishlist = (product) => {
    setWishlistItems(prev => {
      const exists = prev.find(item => item.id === product.id);
      if (exists) {
        toast.error('Already in wishlist!');
        return prev;
      }
      const newItems = [...prev, product];
      syncWishlist(newItems);
      toast.success(`${product.name} added to wishlist! ❤️`);
      return newItems;
    });
  };

  const removeFromWishlist = (productId) => {
    setWishlistItems(prev => {
      const newItems = prev.filter(item => item.id !== productId);
      syncWishlist(newItems);
      toast.success('Removed from wishlist');
      return newItems;
    });
  };

  const isInWishlist = (productId) => {
    return wishlistItems.some(item => item.id === productId);
  };

  const toggleWishlist = (product) => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const value = {
    wishlistItems,
    loading,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    toggleWishlist,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};

export default WishlistContext;
