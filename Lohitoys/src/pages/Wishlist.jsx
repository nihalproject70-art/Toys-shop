import { motion } from 'framer-motion';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import EmptyState from '../components/EmptyState';

const Wishlist = () => {
  const { wishlistItems } = useWishlist();

  return (
    <div className="page-enter gradient-mesh min-h-screen py-8">
      <div className="container-custom">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="font-outfit font-extrabold text-3xl mb-8">My Wishlist ❤️ <span className="text-dark-400 text-xl font-normal">({wishlistItems.length})</span></motion.h1>

        {wishlistItems.length === 0 ? (
          <EmptyState icon="💝" title="Wishlist is Empty" message="Save your favorite toys here and buy them later!" actionText="Explore Toys" actionLink="/shop" />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {wishlistItems.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
