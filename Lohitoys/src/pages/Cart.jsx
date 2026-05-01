import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import CartItem from '../components/CartItem';
import EmptyState from '../components/EmptyState';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/formatters';
import { HiOutlineArrowRight, HiOutlineShoppingCart } from 'react-icons/hi';

const Cart = () => {
  const { cartItems, getCartTotal, getCartCount, clearCart } = useCart();
  const subtotal = getCartTotal();
  const shipping = subtotal >= 499 ? 0 : 49;
  const total = subtotal + shipping;

  if (cartItems.length === 0) {
    return <EmptyState icon="🛒" title="Your Cart is Empty" message="Looks like you haven't added any toys yet. Start shopping!" actionText="Browse Toys" actionLink="/shop" />;
  }

  return (
    <div className="page-enter gradient-mesh min-h-screen py-8">
      <div className="container-custom">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="font-outfit font-extrabold text-3xl mb-8">Shopping Cart 🛒 <span className="text-dark-400 text-xl font-normal">({getCartCount()} items)</span></motion.h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item, i) => (
              <motion.div key={item.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <CartItem item={item} />
              </motion.div>
            ))}
            <div className="flex justify-between items-center pt-4">
              <Link to="/shop" className="text-sm text-primary-500 hover:text-primary-600 font-medium">← Continue Shopping</Link>
              <button onClick={clearCart} className="text-sm text-red-500 hover:text-red-600 font-medium">Clear Cart</button>
            </div>
          </div>

          {/* Summary */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
            className="glass-card p-6 h-fit sticky top-24">
            <h3 className="font-outfit font-bold text-xl mb-6">Order Summary</h3>
            <div className="space-y-3 pb-4 border-b border-dark-100 dark:border-dark-700">
              <div className="flex justify-between text-sm"><span className="text-dark-500">Subtotal</span><span className="font-semibold">{formatCurrency(subtotal)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-dark-500">Shipping</span><span className="font-semibold">{shipping === 0 ? <span className="text-green-500">FREE</span> : formatCurrency(shipping)}</span></div>
            </div>
            <div className="flex justify-between py-4">
              <span className="font-outfit font-bold text-lg">Total</span>
              <span className="font-outfit font-extrabold text-xl text-primary-500">{formatCurrency(total)}</span>
            </div>
            {subtotal < 499 && <p className="text-xs text-dark-400 mb-4">Add {formatCurrency(499 - subtotal)} more for free shipping!</p>}
            <Link to="/checkout" className="btn-primary w-full justify-center text-base">
              Proceed to Checkout <HiOutlineArrowRight size={18} />
            </Link>
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-dark-400">
              <span>🔒</span> Secure Checkout
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
