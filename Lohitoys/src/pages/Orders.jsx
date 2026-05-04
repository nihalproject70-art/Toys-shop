import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../hooks/useOrders';
import EmptyState from '../components/EmptyState';
import SkeletonLoader from '../components/SkeletonLoader';
import { formatCurrency, formatDate } from '../utils/formatters';
import { ORDER_STATUSES } from '../utils/constants';
import { HiOutlineX, HiOutlineEye } from 'react-icons/hi';

const Orders = () => {
  const { user, loading: authLoading } = useAuth();
  const { orders, loading: ordersLoading } = useOrders(user?.uid);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loading = authLoading || (user && ordersLoading);

  return (
    <div className="page-enter gradient-mesh min-h-screen py-8">
      <div className="container-custom">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="font-outfit font-extrabold text-3xl mb-8">My Orders 📋</motion.h1>

        {loading ? (
          <div className="space-y-4">
            <SkeletonLoader type="order" count={3} />
          </div>
        ) : orders.length === 0 ? (
          <EmptyState icon="📦" title="No Orders Yet" message="You haven't placed any orders. Start shopping!" actionText="Shop Now" actionLink="/shop" />
        ) : (
          <div className="space-y-4">
            {orders.map((order, i) => (
              <motion.div key={order.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.03, 0.3) }} className="glass-card p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <div>
                    <h3 className="font-outfit font-bold text-lg text-dark-800 dark:text-white">Order Placed</h3>
                    <p className="text-sm text-black dark:text-white font-bold">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`badge ${ORDER_STATUSES[order.status]?.color || 'bg-gray-100 text-gray-600'}`}>
                      {ORDER_STATUSES[order.status]?.label || order.status}
                    </span>
                    <span className="font-outfit font-bold text-lg text-primary-500">{formatCurrency(order.totalAmount || order.total)}</span>
                  </div>
                </div>
                {order.adminMessage && (
                  <div className="mb-4 p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-sm text-blue-700 dark:text-blue-300">
                    💬 {order.adminMessage}
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-3">
                    {(order.items || []).slice(0, 4).map((item, j) => (
                      <div key={j} className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-dark-700 border border-dark-100 dark:border-dark-600 rounded-xl text-sm shadow-sm">
                        <img src={item.image || ''} alt="" className="w-10 h-10 rounded-lg object-cover" />
                        <span className="truncate max-w-[140px] text-black dark:text-white font-bold">{item.name}</span>
                        <span className="text-black dark:text-white font-black text-base ml-1">×{item.quantity}</span>
                      </div>
                    ))}
                    {(order.items || []).length > 4 && <span className="text-sm text-dark-400 self-center">+{order.items.length - 4} more</span>}
                  </div>
                  <button 
                    onClick={() => setSelectedOrder(order)}
                    className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-xl text-sm font-bold hover:bg-gray-800 transition-colors"
                  >
                    <HiOutlineEye size={18} /> View Details
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" 
            onClick={() => setSelectedOrder(null)}
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }} 
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={e => e.stopPropagation()} 
              className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="sticky top-0 bg-white/80 backdrop-blur-md px-8 py-6 border-b border-gray-100 flex items-center justify-between z-10">
                <div>
                  <h3 className="font-outfit font-black text-2xl text-black">Order Details</h3>
                  <p className="text-sm font-bold text-gray-500 mt-0.5">#{selectedOrder.orderId || selectedOrder.id.slice(0, 8).toUpperCase()}</p>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="p-2 rounded-full hover:bg-gray-100 text-gray-400">
                  <HiOutlineX size={24} />
                </button>
              </div>
                   <div className="p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h4 className="font-outfit font-black text-black uppercase tracking-wider text-sm border-b-2 border-black pb-2">Order Information</h4>
                    <div className="space-y-3">
                      <div className="flex flex-col gap-1">
                        <span className="text-black text-[10px] font-black uppercase tracking-widest">Order Date</span>
                        <span className="text-black font-black text-xl">{formatDate(selectedOrder.createdAt)}</span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-black text-[10px] font-black uppercase tracking-widest">Order Status</span>
                        <span className={`inline-block w-fit px-3 py-1 rounded-lg text-xs font-black uppercase tracking-widest ${ORDER_STATUSES[selectedOrder.status]?.color || 'bg-gray-100'}`}>
                          {ORDER_STATUSES[selectedOrder.status]?.label || selectedOrder.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-outfit font-black text-black uppercase tracking-wider text-sm border-b-2 border-black pb-2">Delivery Details</h4>
                    {selectedOrder.shipping ? (
                      <div className="space-y-3">
                        <div className="flex flex-col gap-1">
                          <span className="text-black text-[10px] font-black uppercase tracking-widest">Delivery Address</span>
                          <span className="text-black font-black text-xl leading-relaxed">
                            {selectedOrder.shipping.address}<br />
                            {selectedOrder.shipping.city} - {selectedOrder.shipping.pincode}
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-black text-[10px] font-black uppercase tracking-widest">Contact Phone</span>
                          <span className="text-black font-black text-xl">{selectedOrder.shipping.phone}</span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-black font-black text-lg italic">Standard Delivery</p>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-outfit font-black text-black uppercase tracking-wider text-sm border-b-2 border-black pb-2">Items Purchased</h4>
                  <div className="bg-gray-50 rounded-[2rem] p-8 space-y-6">
                    {(selectedOrder.items || []).map((item, i) => {
                      const discountedPrice = item.discount ? item.price - (item.price * item.discount / 100) : item.price;
                      return (
                        <div key={i} className="flex items-center gap-6 py-4 border-b-2 border-gray-200 last:border-0">
                          <img src={item.image} alt="" className="w-20 h-20 rounded-2xl object-cover shadow-md border-2 border-white" />
                          <div className="flex-1 min-w-0">
                            <p className="text-black font-black text-xl truncate">{item.name}</p>
                            <p className="text-black text-base font-bold mt-1">Quantity: {item.quantity}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-black font-black text-2xl">{formatCurrency(discountedPrice * item.quantity)}</p>
                            <p className="text-black text-xs font-black uppercase tracking-wider">
                              {formatCurrency(discountedPrice)} each
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    {(selectedOrder.subtotal !== undefined || selectedOrder.deliveryCharge !== undefined) && (
                      <div className="pt-4 space-y-2 border-t-2 border-gray-200">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500 font-bold uppercase">Subtotal</span>
                          <span className="text-black font-black">
                            {formatCurrency(selectedOrder.subtotal ?? ((selectedOrder.totalAmount || selectedOrder.total) - (selectedOrder.deliveryCharge || 0)))}
                          </span>
                        </div>
                        {selectedOrder.deliveryCharge > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500 font-bold uppercase">Delivery Charge</span>
                            <span className="text-black font-black">{formatCurrency(selectedOrder.deliveryCharge)}</span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="pt-6 flex justify-between items-center border-t-4 border-black mt-4">
                      <div className="flex flex-col">
                        <span className="text-black font-black text-2xl uppercase">Total Amount Paid</span>
                        <span className="text-black font-black text-xs uppercase tracking-widest">Transaction Verified</span>
                      </div>
                      <span className="text-primary-600 font-black text-4xl">{formatCurrency(selectedOrder.totalAmount || selectedOrder.total)}</span>
                    </div>
                  </div>
                </div>
                
                {selectedOrder.adminMessage && (
                  <div className="p-6 bg-blue-50 border-2 border-blue-200 rounded-[1.5rem]">
                    <h4 className="text-xs font-black text-blue-900 uppercase tracking-widest mb-2 flex items-center gap-2">
                      <span className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
                      Message from Store
                    </h4>
                    <p className="text-blue-900 font-black text-lg leading-relaxed">{selectedOrder.adminMessage}</p>
                  </div>
                )}

                <button onClick={() => setSelectedOrder(null)} className="w-full py-5 bg-black text-white font-black text-xl rounded-2xl hover:bg-gray-900 transition-all shadow-xl active:scale-[0.98]">Close Order Details</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Orders;
