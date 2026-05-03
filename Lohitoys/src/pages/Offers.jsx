import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import ProductCard from '../components/ProductCard';
import SkeletonLoader from '../components/SkeletonLoader';
import EmptyState from '../components/EmptyState';
import ProductSelectionModal from '../components/ProductSelectionModal';
import { getProducts } from '../firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { HiOutlineAdjustments } from 'react-icons/hi';

const Offers = () => {
  const [offerProducts, setOfferProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const { isAdmin } = useAuth();

  const fetchOffers = async () => {
    try {
      const allProducts = await getProducts();
      // Filter products that have the isOffer flag set by admin
      const discounted = allProducts.filter(p => p.isOffer);
      discounted.sort((a, b) => b.discount - a.discount);
      setOfferProducts(discounted);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  return (
    <div className="page-enter gradient-mesh min-h-screen">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 py-16 relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }} />
        <div className="container-custom text-center relative z-10">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', bounce: 0.5 }}
            className="inline-block bg-white/20 backdrop-blur-md px-6 py-2 rounded-full mb-6 border border-white/30"
          >
            <span className="text-white font-bold tracking-wider uppercase text-sm">🔥 Limited Time Deals</span>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }}
            className="font-outfit font-extrabold text-5xl md:text-6xl text-white mb-4 drop-shadow-lg"
          >
            Top Special Offers! 🎁
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-white/90 text-lg md:text-xl max-w-2xl mx-auto"
          >
            Grab these exclusive discounts before they're gone. The best toys at the best prices for your little ones.
          </motion.p>

          {isAdmin && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => setIsManageModalOpen(true)}
              className="mt-8 flex items-center gap-2 mx-auto px-6 py-3 bg-white text-orange-600 font-bold rounded-2xl shadow-xl hover:bg-orange-50 transition-all active:scale-95"
            >
              <HiOutlineAdjustments size={20} />
              Manage Offer Products
            </motion.button>
          )}
        </div>
      </div>

      <div className="container-custom py-12">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            <SkeletonLoader type="card" count={4} />
          </div>
        ) : offerProducts.length === 0 ? (
          <EmptyState 
            icon="🏷️" 
            title="No Active Offers" 
            message="Check back later for new amazing deals!" 
            actionText="Browse Shop" 
            actionLink="/shop" 
          />
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
          >
            {offerProducts.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </motion.div>
        )}
      </div>

      <ProductSelectionModal 
        isOpen={isManageModalOpen}
        onClose={() => {
          setIsManageModalOpen(false);
          fetchOffers(); // Refresh list after managing
        }}
        field="isOffer"
        title="Select Offer Products"
      />
    </div>
  );
};

export default Offers;
