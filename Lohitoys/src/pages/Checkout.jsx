import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder, serverTimestamp } from '../firebase/firestore';
import { formatCurrency, generateOrderId } from '../utils/formatters';
import toast from 'react-hot-toast';
import { 
  HiOutlineCheck, 
  HiOutlineUser, 
  HiOutlinePhone, 
  HiOutlineMail, 
  HiOutlineLocationMarker,
  HiOutlineArrowRight,
  HiOutlineArrowLeft,
  HiOutlineDeviceMobile,
  HiOutlineIdentification,
  HiOutlineTrash
} from 'react-icons/hi';

import qrImage from '../assets/gpay-qr.jpeg';

const Checkout = () => {
  const { cartItems, getCartTotal, clearCart, updateQuantity, removeFromCart } = useCart();
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();
  
  const [orderId] = useState(() => generateOrderId());
  const [step, setStep] = useState(1); // 1: Details, 2: Payment
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    transactionId: '',
    notes: '',
  });
  
  const [errors, setErrors] = useState({});

  // Pre-fill form with user profile data when available
  useEffect(() => {
    if (userProfile) {
      setForm(prev => ({
        ...prev,
        name: prev.name || userProfile.displayName || userProfile.name || '',
        phone: prev.phone || userProfile.phone || '',
        email: prev.email || userProfile.email || user?.email || '',
        address: prev.address || userProfile.address || '',
        city: prev.city || userProfile.city || '',
        state: prev.state || userProfile.state || '',
        pincode: prev.pincode || userProfile.pincode || '',
      }));
    }
  }, [userProfile, user]);



  const subtotal = getCartTotal();
  const isTamilNadu = ['tamil nadu', 'tamilnadu', 'tn'].includes(form.state?.toLowerCase().trim());
  const deliveryCharge = form.state?.trim() ? (isTamilNadu ? 50 : 150) : 0;
  const totalAmount = subtotal + deliveryCharge;

  useEffect(() => {
    if (cartItems.length === 0 && !showSuccess) {
      navigate('/cart');
    }
    window.scrollTo(0, 0);
  }, [cartItems, showSuccess, navigate]);

  const validateField = (name, value) => {
    switch (name) {
      case 'name':
        if (!value.trim()) return 'Full Name is required';
        if (value.trim().length < 3) return 'Name must be at least 3 characters';
        return null;
      case 'phone':
        if (!value) return 'Phone number is required';
        if (!/^\d{10}$/.test(value)) return 'Enter a valid 10-digit mobile number';
        return null;
      case 'email':
        if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address';
        return null;
      case 'address':
        if (!value.trim()) return 'Full address is required';
        if (value.trim().length < 10) return 'Address is too short (min 10 chars)';
        return null;
      case 'city':
        if (!value.trim()) return 'City is required';
        return null;
      case 'state':
        if (!value.trim()) return 'State is required';
        return null;
      case 'pincode':
        if (!value) return 'Pincode is required';
        if (!/^\d{6}$/.test(value)) return 'Enter a valid 6-digit pincode';
        return null;
      case 'transactionId':
        if (!value) return 'Transaction ID (UTR) is required';
        if (!/^\d{12}$/.test(value)) return 'Enter a valid 12-digit UTR number';
        return null;
      default:
        return null;
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // For phone and pincode, allow only numbers
    if (name === 'phone' || name === 'pincode' || name === 'transactionId') {
      if (value !== '' && !/^\d+$/.test(value)) return;
    }

    setForm(prev => ({ ...prev, [name]: value }));
    
    // Clear error for this field if it's now valid
    const error = validateField(name, value);
    if (!error) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateDetails = () => {
    const fieldsToValidate = ['name', 'phone', 'email', 'address', 'city', 'state', 'pincode'];
    const newErrors = {};
    
    fieldsToValidate.forEach(field => {
      const error = validateField(field, form[field]);
      if (error) newErrors[field] = error;
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateDetails()) {
      setStep(2);
      window.scrollTo(0, 0);
    } else {
      toast.error('Please correct the errors in the form');
    }
  };

  const prevStep = () => {
    setStep(1);
    window.scrollTo(0, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const utrError = validateField('transactionId', form.transactionId);
    if (utrError) {
      setErrors(prev => ({ ...prev, transactionId: utrError }));
      toast.error(utrError);
      return;
    }
    
    setLoading(true);
    try {
      await createOrder({
        orderId,
        userId: user.uid,
        userEmail: user.email,
        userName: form.name,
        items: cartItems.map(item => ({ 
          id: item.id, 
          name: item.name, 
          price: item.price, 
          discount: item.discount || 0, 
          quantity: item.quantity, 
          image: item.image || '' 
        })),
        shipping: { 
          name: form.name, 
          email: form.email, 
          phone: form.phone, 
          address: form.address, 
          city: form.city, 
          state: form.state, 
          pincode: form.pincode 
        },
        payment: {
          method: 'UPI',
          transactionId: form.transactionId,
          notes: form.notes
        },
        subtotal, 
        deliveryCharge, 
        totalAmount,
        total: totalAmount, // Aliased for security rules compatibility
        userState: form.state,
        status: 'Pending Payment Verification',
        createdAt: serverTimestamp()
      });
      
      clearCart();
      setShowSuccess(true);
      toast.success('Order placed successfully!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to place order. Please try again.');
    }
    setLoading(false);
  };

  if (showSuccess) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }} 
          animate={{ scale: 1, opacity: 1 }} 
          className="text-center glass-card p-10 max-w-lg w-full shadow-2xl"
        >
          <motion.div 
            initial={{ scale: 0 }} 
            animate={{ scale: 1 }} 
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="w-24 h-24 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-8 shadow-inner"
          >
            <HiOutlineCheck size={48} className="text-green-500" />
          </motion.div>
          <h2 className="font-outfit font-black text-3xl mb-4 text-dark-800 dark:text-white">Thank you for your order! 🎉</h2>
          <p className="text-dark-500 dark:text-dark-400 text-lg mb-8 leading-relaxed">
            Your order has been placed successfully. Please check your <span className="font-bold text-green-500">WhatsApp after 1 hour</span> for your order update.
          </p>
          <div className="flex flex-col gap-4">
            <button 
              onClick={() => navigate('/orders')} 
              className="btn-primary py-4 text-lg font-bold shadow-lg shadow-primary-500/30"
            >
              View My Orders
            </button>
            <button 
              onClick={() => navigate('/shop')} 
              className="btn-ghost py-4 text-dark-600 dark:text-dark-300 font-semibold"
            >
              Continue Shopping
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="page-enter gradient-mesh min-h-screen pb-20">
      <div className="container-custom py-8">
        {/* Progress Header */}
        <div className="max-w-7xl mx-auto mb-10">
          <div className="flex items-center justify-between relative">
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-dark-100 dark:bg-dark-800 -translate-y-1/2 z-0" />
            
            <div className={`relative z-10 flex flex-col items-center gap-2 ${step >= 1 ? 'text-primary-500' : 'text-dark-400'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 1 ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/20' : 'bg-dark-100 dark:bg-dark-800 text-dark-400'}`}>1</div>
              <span className="text-xs font-bold uppercase tracking-wider">Details</span>
            </div>

            <div className={`relative z-10 flex flex-col items-center gap-2 ${step >= 2 ? 'text-primary-500' : 'text-dark-400'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 2 ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/20' : 'bg-dark-100 dark:bg-dark-800 text-dark-400'}`}>2</div>
              <span className="text-xs font-bold uppercase tracking-wider">Payment</span>
            </div>

            <div className={`relative z-10 flex flex-col items-center gap-2 text-dark-400`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold bg-dark-100 dark:bg-dark-800 text-dark-400`}>3</div>
              <span className="text-xs font-bold uppercase tracking-wider">Done</span>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-6"
                >
                  <div className="glass-card p-6 md:p-8">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-3 rounded-2xl bg-primary-100 dark:bg-primary-900/30 text-primary-500">
                        <HiOutlineUser size={24} />
                      </div>
                      <h2 className="font-outfit font-black text-2xl">Customer Details</h2>
                    </div>

                    <form autoComplete="off" className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {/* Robust hidden inputs to catch Chrome's initial autofill scan */}
                      <div className="absolute opacity-0 -z-50 pointer-events-none h-0 w-0 overflow-hidden" aria-hidden="true">
                        <input type="text" name="name" tabIndex="-1" />
                        <input type="email" name="email" tabIndex="-1" />
                        <input type="tel" name="phone" tabIndex="-1" />
                        <input type="text" name="address" tabIndex="-1" />
                        <input type="password" name="password" tabIndex="-1" />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-sm font-bold text-dark-600 dark:text-dark-300 ml-1">Full Name *</label>
                        <div className="relative">
                          <HiOutlineUser className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                          <input 
                            name="name" 
                            placeholder="Enter your name"
                            value={form.name} 
                            onChange={handleChange} 
                            className={`input-field !pl-11 ${errors.name ? 'border-red-500 ring-2 ring-red-100' : ''}`} 
                            required 
                            autoComplete="name"
                          />
                        </div>
                        {errors.name && <p className="text-[11px] text-red-500 font-bold mt-1 ml-1">{errors.name}</p>}
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-sm font-bold text-dark-600 dark:text-dark-300 ml-1">Phone Number *</label>
                        <div className="relative">
                          <HiOutlinePhone className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                          <input 
                            name="phone" 
                            placeholder="10-digit mobile number"
                            value={form.phone} 
                            onChange={handleChange} 
                            className={`input-field !pl-11 ${errors.phone ? 'border-red-500 ring-2 ring-red-100' : ''}`} 
                            required 
                            maxLength={10}
                            autoComplete="new-password"
                          />
                        </div>
                        {errors.phone && <p className="text-[11px] text-red-500 font-bold mt-1 ml-1">{errors.phone}</p>}
                      </div>

                      <div className="space-y-1.5 md:col-span-2">
                        <label className="text-sm font-bold text-dark-600 dark:text-dark-300 ml-1">Email (optional)</label>
                        <div className="relative">
                          <HiOutlineMail className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                          <input 
                            name="email" 
                            placeholder="Enter your email"
                            value={form.email} 
                            onChange={handleChange} 
                            className={`input-field !pl-11 ${errors.email ? 'border-red-500 ring-2 ring-red-100' : ''}`} 
                            type="email" 
                            autoComplete="new-password"
                          />
                        </div>
                        {errors.email && <p className="text-[11px] text-red-500 font-bold mt-1 ml-1">{errors.email}</p>}
                      </div>

                      <div className="space-y-1.5 md:col-span-2">
                        <label className="text-sm font-bold text-dark-600 dark:text-dark-300 ml-1">Full Address *</label>
                        <div className="relative">
                          <HiOutlineLocationMarker className="absolute left-4 top-4 text-dark-400" />
                          <textarea 
                            name="address" 
                            placeholder="Enter your house no, street, locality..."
                            value={form.address} 
                            onChange={handleChange} 
                            className={`input-field !pl-11 py-3 ${errors.address ? 'border-red-500 ring-2 ring-red-100' : ''}`} 
                            rows="3"
                            required 
                            autoComplete="off"
                          />
                        </div>
                        {errors.address && <p className="text-[11px] text-red-500 font-bold mt-1 ml-1">{errors.address}</p>}
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-sm font-bold text-dark-600 dark:text-dark-300 ml-1">City *</label>
                        <input 
                          name="city" 
                          placeholder="City"
                          value={form.city} 
                          onChange={handleChange} 
                          className={`input-field ${errors.city ? 'border-red-500 ring-2 ring-red-100' : ''}`} 
                          required 
                          autoComplete="new-password"
                        />
                        {errors.city && <p className="text-[11px] text-red-500 font-bold mt-1 ml-1">{errors.city}</p>}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-sm font-bold text-dark-600 dark:text-dark-300 ml-1">State *</label>
                          <input 
                            name="state" 
                            placeholder="State"
                            value={form.state} 
                            onChange={handleChange} 
                            className={`input-field ${errors.state ? 'border-red-500 ring-2 ring-red-100' : ''}`} 
                            required
                            autoComplete="new-password"
                          />
                          {errors.state && <p className="text-[11px] text-red-500 font-bold mt-1 ml-1">{errors.state}</p>}
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-sm font-bold text-dark-600 dark:text-dark-300 ml-1">Pincode *</label>
                          <input 
                            name="pincode" 
                            placeholder="6-digit"
                            value={form.pincode} 
                            onChange={handleChange} 
                            className={`input-field ${errors.pincode ? 'border-red-500 ring-2 ring-red-100' : ''}`} 
                            required 
                            maxLength={6}
                            autoComplete="new-password"
                          />
                          {errors.pincode && <p className="text-[11px] text-red-500 font-bold mt-1 ml-1">{errors.pincode}</p>}
                        </div>
                      </div>
                    </form>

                    <button 
                      onClick={nextStep}
                      className="btn-primary w-full mt-8 py-4 text-lg font-bold flex items-center justify-center gap-2 shadow-xl shadow-primary-500/20 group"
                    >
                      Proceed to Payment
                      <HiOutlineArrowRight className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <button 
                    onClick={prevStep}
                    className="flex items-center gap-2 text-sm font-bold text-dark-500 hover:text-primary-500 transition-colors mb-4"
                  >
                    <HiOutlineArrowLeft /> Edit Details
                  </button>

                  <div className="glass-card p-0 overflow-hidden border-2 border-primary-500/20 shadow-2xl">
                    <div className="p-6 md:p-8 bg-[#5f259f] text-white relative overflow-hidden">
                      {/* PhonePe Style Header */}
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
                      <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                              <span className="text-[#5f259f] font-black text-xl">पे</span>
                            </div>
                            <h2 className="font-outfit font-black text-3xl tracking-tight">PhonePe</h2>
                          </div>
                          <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border border-white/30 backdrop-blur-md">Official Merchant</span>
                        </div>
                        <p className="text-white/80 text-sm font-medium">Scan & Pay securely for your LOHI TOYS order</p>
                      </div>
                    </div>

                    <div className="p-6 md:p-8 space-y-8 bg-white dark:bg-dark-900">
                      {/* QR Code Area */}
                      <div className="flex flex-col items-center text-center">
                        <p className="inline-block px-4 py-1.5 bg-yellow-200 dark:bg-yellow-900/60 text-[12px] font-black text-black uppercase tracking-[0.2em] mb-8 rounded-full shadow-sm">
                          Scan with any UPI App
                        </p>
                        
                        <div className="relative group">
                          {/* Animated background glow */}
                          <div className="absolute -inset-6 bg-gradient-to-tr from-primary-500/30 via-purple-500/30 to-green-500/30 rounded-[3rem] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                          
                          <div className="relative bg-white p-6 rounded-[2.5rem] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.15)] border border-dark-100/50 mb-8 transform group-hover:scale-[1.02] transition-transform duration-500">
                            <img 
                              src={qrImage} 
                              alt="PhonePe QR" 
                              className="w-64 h-64 mx-auto object-contain"
                              onError={(e) => {
                                e.target.src = 'https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=upi://pay?pa=dharshlohith-3@oksbi&pn=LOHI%20TOYS&cu=INR';
                              }}
                            />
                            {/* Corner accents for a more "scanner" look */}
                            <div className="absolute top-4 left-4 w-6 h-6 border-t-4 border-l-4 border-primary-500/20 rounded-tl-xl" />
                            <div className="absolute top-4 right-4 w-6 h-6 border-t-4 border-r-4 border-primary-500/20 rounded-tr-xl" />
                            <div className="absolute bottom-4 left-4 w-6 h-6 border-b-4 border-l-4 border-primary-500/20 rounded-bl-xl" />
                            <div className="absolute bottom-4 right-4 w-6 h-6 border-b-4 border-r-4 border-primary-500/20 rounded-br-xl" />
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="flex flex-col items-center">
                            <h3 className="font-outfit font-black text-2xl text-dark-800 dark:text-white uppercase tracking-tight">LOHI TOYS</h3>
                            <div className="flex flex-col items-center gap-2 mt-3">
                              <p className="text-sm font-black text-black bg-yellow-200 dark:bg-yellow-900/60 px-5 py-2 rounded-full border-2 border-black shadow-lg">
                                UPI ID: dharshlohith-3@oksbi
                              </p>
                              <div className="flex flex-col items-center bg-blue-50 dark:bg-blue-900/20 px-6 py-3 rounded-2xl border-2 border-blue-500/30 mt-2 shadow-md">
                                <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-1">Google Pay</p>
                                <p className="text-lg font-black text-dark-900 dark:text-white">6382103727</p>
                                <p className="text-sm font-bold text-dark-500 dark:text-dark-400 mt-1">Lohith C.A.</p>
                              </div>
                            </div>
                          </div>
                          <div className="pt-4">
                            <p className="text-3xl font-outfit font-black text-[#5f259f] dark:text-primary-400">
                              {formatCurrency(totalAmount)}
                            </p>
                            <p className="inline-block px-2 py-0.5 bg-yellow-100 dark:bg-yellow-900/20 text-[12px] text-black mt-2 font-bold rounded">
                              Works with Google Pay, PhonePe, Paytm
                            </p>
                            
                            {/* Mobile Deep Link Button */}
                            <div className="mt-6 md:hidden">
                              <a 
                                href={`upi://pay?pa=dharshlohith-3@oksbi&pn=LOHI%20TOYS&am=${totalAmount}&cu=INR&tn=Order%20${orderId}`}
                                className="inline-flex items-center gap-2 bg-[#5f259f] text-white px-8 py-4 rounded-2xl font-black text-lg shadow-xl shadow-purple-500/30 animate-pulse"
                              >
                                <HiOutlineDeviceMobile size={24} />
                                PAY VIA UPI APP
                              </a>
                              <p className="text-[10px] text-dark-400 mt-2 font-bold uppercase tracking-widest">
                                Tap to open GPay, PhonePe, or Paytm
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Transaction Input */}
                      <div className="space-y-5 pt-4 border-t border-dark-100 dark:border-dark-800">
                        <div className="space-y-2">
                          <label className="text-sm font-black text-dark-800 dark:text-white ml-1 flex items-center gap-2">
                            <HiOutlineIdentification className="text-primary-500" size={18} />
                            UPI Transaction ID (UTR) *
                          </label>
                           <input 
                            name="transactionId" 
                            placeholder="Enter 12-digit UTR ID"
                            value={form.transactionId} 
                            onChange={handleChange} 
                            className={`input-field !border-2 ${errors.transactionId ? 'border-red-500 ring-2 ring-red-100' : 'border-black dark:border-white'} focus:!border-primary-500 !bg-white dark:!bg-dark-800 !text-black dark:!text-white`} 
                            required 
                            maxLength={12}
                            autoComplete="new-password"
                          />
                          {errors.transactionId && <p className="text-[11px] text-red-500 font-bold mt-1 ml-1">{errors.transactionId}</p>}
                          <div className="flex items-start gap-2 ml-1 mt-2">
                            <span className="text-amber-500 text-xs">ℹ️</span>
                            <p className="text-[11px] text-black font-bold leading-tight">Check your payment app's history for the 12-digit UTR/Transaction ID after payment.</p>
                          </div>
                        </div>

                        {/* WhatsApp Screenshot Instruction - HIGHLY HIGHLIGHTED */}
                        <motion.div 
                          animate={{ 
                            boxShadow: ["0px 0px 0px rgba(34, 197, 94, 0)", "0px 0px 20px rgba(34, 197, 94, 0.3)", "0px 0px 0px rgba(34, 197, 94, 0)"] 
                          }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className="p-5 rounded-[2rem] bg-gradient-to-br from-green-50 to-amber-50 dark:from-green-900/20 dark:to-amber-900/20 border-2 border-green-500/50 dark:border-green-500/30 flex items-center gap-4 relative overflow-hidden group shadow-xl"
                        >
                          {/* Animated Highlight Background */}
                          <div className="absolute top-0 left-0 w-1 h-full bg-green-500" />
                          <div className="absolute -right-4 -top-4 w-24 h-24 bg-green-500/10 rounded-full blur-2xl group-hover:bg-green-500/20 transition-colors" />

                          <div className="w-14 h-14 bg-green-500 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-green-500/30 group-hover:rotate-12 transition-transform duration-500">
                            <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
                              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72.937 3.659 1.432 5.631 1.433h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                            </svg>
                          </div>
                          <div className="relative z-10">
                            <p className="text-sm font-black text-green-900 dark:text-green-300 uppercase tracking-[0.2em] flex items-center gap-2">
                              <span className="w-2 h-2 bg-green-500 rounded-full animate-ping" />
                              Required Step
                            </p>
                            <p className="text-[14px] text-dark-800 dark:text-dark-100 mt-1 leading-snug font-bold">
                              Send payment screenshot to <span className="text-xl font-black text-green-600 underline decoration-green-500/50 underline-offset-4">6382103727</span> on WhatsApp for immediate approval.
                            </p>
                          </div>
                        </motion.div>

                      </div>

                      <button 
                        onClick={handleSubmit}
                        disabled={loading}
                        className="btn-primary w-full py-5 text-xl font-black shadow-2xl shadow-primary-500/40 disabled:opacity-50 flex items-center justify-center gap-3 !rounded-[1.5rem]"
                      >
                        {loading ? (
                          <>
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Processing...
                          </>
                        ) : (
                          'Complete Order'
                        )}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar Summary */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card p-6 sticky top-24">
              <h3 className="font-outfit font-black text-xl mb-6 pb-4 border-b border-dark-100 dark:border-dark-800">Order Summary</h3>
              
              <div className="space-y-5 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {cartItems.map(item => (
                  <div key={item.id} className="flex gap-4 p-2 rounded-2xl bg-white/50 dark:bg-dark-800/30 border border-dark-100/50 dark:border-dark-700/50">
                    <div className="w-20 h-20 rounded-xl bg-dark-50 dark:bg-dark-800 flex-shrink-0 overflow-hidden border border-dark-100 dark:border-dark-700 shadow-sm">
                      <img src={item.image || ''} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-black text-dark-800 dark:text-white line-clamp-2 leading-tight">{item.name}</p>
                          <button 
                            onClick={() => removeFromCart(item.id)}
                            className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all shrink-0"
                            title="Remove item"
                          >
                            <HiOutlineTrash size={18} />
                          </button>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between gap-2 mt-2">
                        <div className="flex items-center gap-2 bg-dark-50 dark:bg-dark-800 px-3 py-1.5 rounded-2xl border border-dark-100 dark:border-dark-700 shadow-inner">
                          <button 
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-8 h-8 flex items-center justify-center hover:bg-dark-100 dark:hover:bg-dark-700 rounded-xl transition-colors text-dark-900 dark:text-white font-black text-xl"
                          >
                            -
                          </button>
                          <span className="text-base font-black text-dark-900 dark:text-white min-w-[20px] text-center">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center hover:bg-dark-100 dark:hover:bg-dark-700 rounded-xl transition-colors text-dark-900 dark:text-white font-black text-xl"
                          >
                            +
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-black text-primary-500 whitespace-nowrap">
                            {formatCurrency((item.discount ? item.price - (item.price * item.discount / 100) : item.price) * item.quantity)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-dark-100 dark:border-dark-800">
                <div className="flex justify-between items-center mb-4 px-1">
                  <span className="text-xs font-black text-black uppercase tracking-widest">Subtotal</span>
                  <span className="text-lg font-black text-black">{formatCurrency(subtotal)}</span>
                </div>

                <div className="flex justify-between items-center mb-4 px-1">
                  <div className="flex flex-col">
                    <span className="text-xs font-black text-black uppercase tracking-widest">
                      Delivery Charge {form.state?.trim() ? `(${isTamilNadu ? 'Tamil Nadu' : 'Other State'})` : ''}
                    </span>
                    {!form.state?.trim() && (
                      <span className="text-[10px] text-amber-500 font-bold uppercase tracking-tight">Enter state for delivery charge</span>
                    )}
                  </div>
                  <span className={`text-lg font-black ${deliveryCharge > 0 ? 'text-black' : 'text-dark-400'}`}>
                    {deliveryCharge > 0 ? formatCurrency(deliveryCharge) : (form.state?.trim() ? formatCurrency(deliveryCharge) : '₹ --')}
                  </span>
                </div>
                
                <div className="flex justify-between items-center pt-5 border-t-2 border-dashed border-dark-100 dark:border-dark-800 px-1">
                  <div className="flex flex-col">
                    <span className="font-outfit font-black text-xl text-black uppercase tracking-tight">Total</span>
                    <span className="text-[10px] text-black font-bold uppercase tracking-widest">Tax Included</span>
                  </div>
                  <p className="text-3xl font-outfit font-black text-black">
                    {formatCurrency(totalAmount)}
                  </p>
                </div>
              </div>

              {step === 2 && (
                <div className="mt-6 p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/30 flex gap-3">
                  <div className="text-amber-500 mt-1 shrink-0">⚠️</div>
                  <p className="text-[11px] text-black font-black leading-relaxed bg-yellow-200 dark:bg-yellow-900/50 p-2 rounded-lg">
                    Please ensure you enter the correct **UTR Number** after paying. Orders without valid transaction IDs will be delayed or cancelled.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
