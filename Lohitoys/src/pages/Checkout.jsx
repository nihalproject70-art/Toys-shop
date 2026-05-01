import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder } from '../firebase/firestore';
import { formatCurrency, generateOrderId } from '../utils/formatters';
import toast from 'react-hot-toast';
import { HiOutlineCheck } from 'react-icons/hi';

const Checkout = () => {
  const { cartItems, getCartTotal, clearCart } = useCart();
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const [form, setForm] = useState({
    name: userProfile?.name || '',
    email: user?.email || '',
    phone: userProfile?.phone || '',
    address: userProfile?.address || '',
    city: '',
    state: '',
    pincode: '',
    notes: '',
  });

  const subtotal = getCartTotal();
  const shipping = subtotal >= 499 ? 0 : 49;
  const total = subtotal + shipping;

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.address || !form.city || !form.pincode) {
      toast.error('Please fill all required fields'); return;
    }
    setLoading(true);
    try {
      const orderId = generateOrderId();
      await createOrder({
        orderId,
        userId: user.uid,
        userEmail: user.email,
        userName: form.name,
        items: cartItems.map(item => ({ id: item.id, name: item.name, price: item.price, discount: item.discount || 0, quantity: item.quantity, image: item.image || '' })),
        shipping: { name: form.name, email: form.email, phone: form.phone, address: form.address, city: form.city, state: form.state, pincode: form.pincode, notes: form.notes },
        subtotal, shippingCost: shipping, total,
        paymentMethod: 'COD',
      });
      clearCart();
      setShowSuccess(true);
    } catch (err) {
      console.error(err);
      toast.error('Failed to place order. Please try again.');
    }
    setLoading(false);
  };

  if (showSuccess) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center glass-card p-10 max-w-md mx-4">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring' }}
            className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
            <HiOutlineCheck size={40} className="text-green-500" />
          </motion.div>
          <h2 className="font-outfit font-extrabold text-2xl mb-2">Order Placed! 🎉</h2>
          <p className="text-dark-500 mb-6">Thank you for shopping with LohoToys! Your order is being processed.</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button onClick={() => navigate('/orders')} className="btn-primary flex-1">View Orders</button>
            <button onClick={() => navigate('/shop')} className="btn-outline flex-1">Continue Shopping</button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    navigate('/cart'); return null;
  }

  return (
    <div className="page-enter gradient-mesh min-h-screen py-8">
      <div className="container-custom">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="font-outfit font-extrabold text-3xl mb-8">Checkout 📦</motion.h1>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card p-6">
              <h3 className="font-outfit font-bold text-lg mb-4">Shipping Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-1 block">Full Name *</label><input name="name" value={form.name} onChange={handleChange} className="input-field" required /></div>
                <div><label className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-1 block">Email</label><input name="email" value={form.email} onChange={handleChange} className="input-field" type="email" /></div>
                <div><label className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-1 block">Phone *</label><input name="phone" value={form.phone} onChange={handleChange} className="input-field" required /></div>
                <div><label className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-1 block">Pincode *</label><input name="pincode" value={form.pincode} onChange={handleChange} className="input-field" required /></div>
                <div className="sm:col-span-2"><label className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-1 block">Address *</label><input name="address" value={form.address} onChange={handleChange} className="input-field" required /></div>
                <div><label className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-1 block">City *</label><input name="city" value={form.city} onChange={handleChange} className="input-field" required /></div>
                <div><label className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-1 block">State</label><input name="state" value={form.state} onChange={handleChange} className="input-field" /></div>
                <div className="sm:col-span-2"><label className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-1 block">Notes</label><textarea name="notes" value={form.notes} onChange={handleChange} className="input-field" rows="2" /></div>
              </div>
            </div>

            <div className="glass-card p-6">
              <h3 className="font-outfit font-bold text-lg mb-2">Payment Method</h3>
              <div className="flex items-center gap-3 p-4 border-2 border-primary-500 rounded-xl bg-primary-50 dark:bg-primary-900/10">
                <div className="w-5 h-5 rounded-full border-4 border-primary-500" />
                <span className="font-medium">Cash on Delivery (COD)</span>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="glass-card p-6 h-fit sticky top-24">
            <h3 className="font-outfit font-bold text-xl mb-4">Order Summary</h3>
            <div className="space-y-3 max-h-60 overflow-y-auto scrollbar-hide">
              {cartItems.map(item => (
                <div key={item.id} className="flex gap-3 text-sm">
                  <img src={item.image || ''} alt="" className="w-12 h-12 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-medium">{item.name}</p>
                    <p className="text-dark-400">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-semibold">{formatCurrency((item.discount ? item.price - item.price * item.discount / 100 : item.price) * item.quantity)}</p>
                </div>
              ))}
            </div>
            <hr className="my-4 border-dark-100 dark:border-dark-700" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-dark-500">Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-dark-500">Shipping</span><span>{shipping === 0 ? 'FREE' : formatCurrency(shipping)}</span></div>
            </div>
            <div className="flex justify-between mt-4 pt-4 border-t border-dark-100 dark:border-dark-700">
              <span className="font-outfit font-bold text-lg">Total</span>
              <span className="font-outfit font-extrabold text-xl text-primary-500">{formatCurrency(total)}</span>
            </div>
            <button type="submit" disabled={loading}
              className="btn-primary w-full mt-6 justify-center text-base disabled:opacity-50">
              {loading ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
