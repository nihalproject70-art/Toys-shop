import { memo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineShoppingCart, HiOutlineHeart, HiHeart, HiStar, HiOutlineLightningBolt } from 'react-icons/hi';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatCurrency, calculateDiscount } from '../utils/formatters';
import { DEFAULT_PRODUCT_IMAGE } from '../utils/constants';

const ProductCard = memo(({ product, index = 0 }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const wishlisted = isInWishlist(product.id);
  const discountedPrice = product.discount ? calculateDiscount(product.price, product.discount) : product.price;

  const handleBuyNow = (e) => {
    e.preventDefault();
    if (product.stock > 0) {
      addToCart(product);
      navigate('/checkout');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="card-3d group relative"
    >
      {/* Image container */}
      <div className="relative overflow-hidden bg-gradient-to-br from-dark-100 to-dark-50 dark:from-dark-700 dark:to-dark-800">
        <Link to={`/product/${product.id}`} className="block">
          <img
            src={product.image || DEFAULT_PRODUCT_IMAGE}
            alt={product.name}
            className="w-full h-56 sm:h-60 object-cover transition-all duration-700 ease-out
              group-hover:scale-110 group-hover:rotate-1"
            loading="lazy"
          />
          {/* Hover overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent
            opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </Link>

        {/* Discount badge */}
        {product.discount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300 }}
            className="absolute top-3 left-3 bg-gradient-to-r from-primary-500 to-primary-600 
              text-white text-[11px] font-bold px-3 py-1.5 rounded-xl shadow-lg shadow-primary-500/30"
          >
            -{product.discount}% OFF
          </motion.span>
        )}

        {/* Out of stock overlay */}
        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="bg-dark-900/90 text-white text-xs font-bold px-5 py-2.5 rounded-xl border border-white/10">
              Out of Stock
            </span>
          </div>
        )}

        {/* Wishlist button */}
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={(e) => { e.preventDefault(); toggleWishlist(product); }}
          className={`absolute top-3 right-3 w-10 h-10 rounded-xl
            flex items-center justify-center shadow-lg transition-all duration-300
            ${wishlisted
              ? 'bg-primary-500 text-white shadow-primary-500/30'
              : 'bg-white/95 dark:bg-dark-800/95 text-dark-500 hover:text-primary-500'
            }`}
        >
          {wishlisted ? <HiHeart size={18} /> : <HiOutlineHeart size={18} />}
        </motion.button>

        {/* Desktop hover buttons */}
        <div className="hidden sm:flex absolute bottom-0 left-0 right-0 p-3 flex-col gap-2
          translate-y-full group-hover:translate-y-0 opacity-0 group-hover:opacity-100
          transition-all duration-400 ease-out">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={(e) => { e.preventDefault(); product.stock > 0 && addToCart(product); }}
            disabled={product.stock <= 0}
            className="w-full py-2.5 rounded-xl bg-white/95 dark:bg-dark-800/95
              text-dark-800 dark:text-white text-xs font-outfit font-bold
              flex items-center justify-center gap-2
              shadow-xl shadow-black/10
              hover:bg-gray-50 dark:hover:bg-dark-700
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all duration-200"
          >
            <HiOutlineShoppingCart size={14} /> Add to Cart
          </motion.button>
          
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleBuyNow}
            disabled={product.stock <= 0}
            className="w-full py-2.5 rounded-xl bg-primary-500 text-white
              text-xs font-outfit font-bold
              flex items-center justify-center gap-2
              shadow-xl shadow-primary-500/20
              hover:bg-primary-600
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all duration-200"
          >
            <HiOutlineLightningBolt size={14} /> Buy Now
          </motion.button>
        </div>
      </div>

      {/* Info section */}
      <div className="p-4 sm:p-5">
        <Link to={`/product/${product.id}`} className="block">
          {/* Category */}
          <span className="text-[11px] font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-[1.5px]">
            {product.category?.replace('-', ' ')}
          </span>

          {/* Name */}
          <h3 className="font-outfit font-bold text-dark-800 dark:text-dark-100 mt-1.5 line-clamp-1
            group-hover:text-primary-500 transition-colors duration-300 text-[15px]">
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1.5 mt-2">
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map(star => (
                <HiStar
                  key={star}
                  size={13}
                  className={star <= (product.rating || 4)
                    ? 'text-accent-500'
                    : 'text-dark-200 dark:text-dark-600'
                  }
                />
              ))}
            </div>
            <span className="text-[11px] text-dark-400 font-medium">({product.reviews || 0})</span>
          </div>

          {/* Price row */}
          <div className="flex items-baseline gap-2 mt-3">
            <span className="font-outfit font-extrabold text-lg text-dark-800 dark:text-white">
              {formatCurrency(discountedPrice)}
            </span>
            {(product.discount > 0 || (product.mrpPrice && product.mrpPrice > product.price)) && (
              <span className="text-[13px] text-dark-400 line-through font-medium">
                {formatCurrency(product.mrpPrice || product.price)}
              </span>
            )}
          </div>

          {/* Low stock warning */}
          {product.stock > 0 && product.stock <= 5 && (
            <div className="mt-2 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
              <p className="text-[11px] text-orange-500 font-semibold">Only {product.stock} left!</p>
            </div>
          )}
        </Link>

        {/* Mobile buttons - Always visible below content */}
        <div className="mt-3 flex flex-col gap-2 sm:hidden">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={(e) => { e.preventDefault(); product.stock > 0 && addToCart(product); }}
            disabled={product.stock <= 0}
            className="w-full py-3 rounded-xl bg-black text-white text-xs font-outfit font-black
              flex items-center justify-center gap-2 shadow-lg active:bg-gray-900 transition-colors"
          >
            <HiOutlineShoppingCart size={16} /> Add to Cart
          </motion.button>
          
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleBuyNow}
            disabled={product.stock <= 0}
            className="w-full py-3 rounded-xl bg-primary-600 text-white text-xs font-outfit font-black
              flex items-center justify-center gap-2 shadow-lg active:bg-primary-700 transition-colors"
          >
            <HiOutlineLightningBolt size={16} /> Buy Now
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
});

export default ProductCard;
