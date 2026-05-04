import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { onOrdersSnapshot, updateOrderStatus, deleteOrder } from '../../firebase/firestore';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { ORDER_STATUSES } from '../../utils/constants';
import LoadingSpinner from '../../components/LoadingSpinner';
import SkeletonLoader from '../../components/SkeletonLoader';
import toast from 'react-hot-toast';
import { HiOutlineEye, HiOutlineX, HiOutlineTrash } from 'react-icons/hi';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusUpdate, setStatusUpdate] = useState({ status: '', message: '' });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    const unsubscribe = onOrdersSnapshot((data) => {
      setOrders(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleStatusUpdate = async (orderId) => {
    if (!statusUpdate.status) return;
    try {
      await updateOrderStatus(orderId, statusUpdate.status, statusUpdate.message);
      toast.success('Status updated!');
      setSelectedOrder(null);
      setStatusUpdate({ status: '', message: '' });
    } catch (err) { toast.error('Update failed'); }
  };

  const handleDeleteOrder = async (orderId) => {
    const loadingToast = toast.loading('Deleting order from database...');
    try {
      await deleteOrder(orderId);
      toast.success('Order deleted from Firestore', { id: loadingToast });
      setDeleteConfirm(null);
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(null);
      }
    } catch (err) {
      toast.error('Failed to delete order from database', { id: loadingToast });
    }
  };

  return (
    <div className="space-y-6">
      <div><h1 className="font-outfit font-extrabold text-3xl text-black">Orders 📋</h1><p className="text-black font-black text-base">{orders.length} total orders</p></div>

      <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-sm border border-dark-100 dark:border-dark-700 overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-dark-100 dark:border-dark-700">
            <th className="text-left p-4 font-outfit font-bold text-black">Order ID</th>
            <th className="text-left p-4 font-outfit font-bold text-black hidden sm:table-cell">Customer</th>
            <th className="text-left p-4 font-outfit font-bold text-black hidden md:table-cell">Date</th>
            <th className="text-left p-4 font-outfit font-bold text-black">Total</th>
            <th className="text-left p-4 font-outfit font-bold text-black">Status</th>
            <th className="text-right p-4 font-outfit font-bold text-black">Actions</th>
          </tr></thead>
          <tbody>
            {loading ? (
              <SkeletonLoader type="table-row" count={5} />
            ) : orders.map(order => (
              <tr key={order.id} className="border-b border-dark-50 dark:border-dark-700/50 hover:bg-dark-50 dark:hover:bg-dark-700/30">
                <td className="p-4 font-mono text-xs text-black font-bold">{order.orderId || order.id.slice(0, 8).toUpperCase()}</td>
                <td className="p-4 hidden sm:table-cell text-black font-bold">{order.userName || order.userEmail}</td>
                <td className="p-4 hidden md:table-cell text-black font-bold">{formatDate(order.createdAt)}</td>
                <td className="p-4 font-bold text-black">{formatCurrency(order.totalAmount || order.total)}</td>
                <td className="p-4"><span className={`badge text-xs !text-black font-bold ${ORDER_STATUSES[order.status]?.color || ''}`}>{ORDER_STATUSES[order.status]?.label || order.status}</span></td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => { setSelectedOrder(order); setStatusUpdate({ status: order.status, message: '' }); }}
                      className="p-2 rounded-lg hover:bg-blue-50 text-blue-500 transition-colors" title="View Details">
                      <HiOutlineEye size={18} />
                    </button>
                    <button onClick={() => setDeleteConfirm(order.id)}
                      className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors" title="Delete Order">
                      <HiOutlineTrash size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && orders.length === 0 && <p className="text-center text-black font-bold py-8">No orders yet</p>}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setDeleteConfirm(null)}
        >
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            onClick={e => e.stopPropagation()}
            className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl text-center space-y-6"
          >
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto">
              <HiOutlineTrash size={40} />
            </div>
            <div className="space-y-2">
              <h3 className="font-outfit font-black text-2xl text-black">Delete Order?</h3>
              <p className="text-black font-bold leading-relaxed">
                This will permanently delete the order
              </p>
            </div>
            <div className="flex gap-4 pt-2">
              <button 
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-4 bg-gray-100 text-black font-black rounded-2xl hover:bg-gray-200 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={() => handleDeleteOrder(deleteConfirm)}
                className="flex-1 py-4 bg-red-600 text-white font-black rounded-2xl hover:bg-red-700 transition-all shadow-lg shadow-red-200"
              >
                Delete Now
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" 
          onClick={() => setSelectedOrder(null)}
        >
          <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: 20 }} 
            animate={{ scale: 1, opacity: 1, y: 0 }}
            onClick={e => e.stopPropagation()} 
            className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            {/* Modal Header */}
            <div className="sticky top-0 bg-white/80 backdrop-blur-md px-8 py-6 border-b border-gray-100 flex items-center justify-between z-10">
              <div>
                <h3 className="font-outfit font-black text-2xl text-black">Order Details</h3>
                <p className="text-sm font-bold text-gray-500 mt-0.5">#{selectedOrder.orderId || selectedOrder.id.slice(0, 8).toUpperCase()}</p>
              </div>
              <button 
                onClick={() => setSelectedOrder(null)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 transition-colors"
              >
                <HiOutlineX size={24} />
              </button>
            </div>
            
            <div className="p-8 space-y-8">
              {/* Customer & Shipping Details Section */}
              <div className="space-y-6">
                <h4 className="font-outfit font-black text-black uppercase tracking-wider text-sm border-b-2 border-black pb-2">Order Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                  <div className="flex flex-col gap-1">
                    <span className="text-black text-xs font-black uppercase tracking-widest">Customer Name</span>
                    <span className="text-black font-black text-xl">{selectedOrder.userName || 'N/A'}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-black text-xs font-black uppercase tracking-widest">Phone Number</span>
                    <span className="text-black font-black text-xl">{selectedOrder.shipping?.phone || 'N/A'}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-black text-xs font-black uppercase tracking-widest">Email Address</span>
                    <span className="text-black font-black text-lg">{selectedOrder.userEmail}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-black text-xs font-black uppercase tracking-widest">Order Date</span>
                    <span className="text-black font-black text-lg">{formatDate(selectedOrder.createdAt)}</span>
                  </div>
                  <div className="flex flex-col gap-1 md:col-span-2">
                    <span className="text-black text-xs font-black uppercase tracking-widest">Shipping Address</span>
                    <span className="text-black font-black text-xl leading-relaxed">
                      {selectedOrder.shipping ? (
                        `${selectedOrder.shipping.address}, ${selectedOrder.shipping.city} - ${selectedOrder.shipping.pincode}`
                      ) : (
                        'No address provided'
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {/* Items Section */}
              <div className="space-y-4">
                <h4 className="font-outfit font-black text-black uppercase tracking-wider text-sm border-b-2 border-black pb-2">Order Items</h4>
                <div className="bg-gray-50 rounded-3xl p-8 space-y-6">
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
                          <span className="text-gray-500 font-bold uppercase">Delivery Charge ({selectedOrder.userState || selectedOrder.shipping?.state || 'Unknown State'})</span>
                          <span className="text-black font-black">{formatCurrency(selectedOrder.deliveryCharge)}</span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="pt-6 flex justify-between items-center border-t-4 border-black mt-4">
                    <div className="flex flex-col">
                      <span className="text-black font-black text-2xl uppercase">Total Amount</span>
                      <span className="text-black font-black text-xs uppercase tracking-widest">Paid via UPI</span>
                    </div>
                    <span className="text-primary-600 font-black text-4xl">{formatCurrency(selectedOrder.totalAmount || selectedOrder.total)}</span>
                  </div>
                </div>
              </div>

              {/* Action Section */}
              <div className="pt-4 border-t border-gray-100">
                <div className="space-y-2">
                  <label className="text-xs font-black text-black uppercase tracking-wider">Update Order Status</label>
                  <select 
                    value={statusUpdate.status} 
                    onChange={e => setStatusUpdate(p => ({ ...p, status: e.target.value }))} 
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-black focus:ring-2 focus:ring-primary-500 transition-all outline-none"
                  >
                    {Object.entries(ORDER_STATUSES).map(([k, v]) => (
                      <option key={k} value={k}>{v.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="flex gap-4">
                <button 
                  onClick={() => handleStatusUpdate(selectedOrder.id)} 
                  className="flex-1 py-4 bg-black text-white font-black rounded-2xl hover:bg-gray-900 transition-all shadow-xl shadow-black/10 active:scale-[0.98]"
                >
                  Save Status Changes
                </button>
                <button 
                  onClick={() => setDeleteConfirm(selectedOrder.id)} 
                  className="px-6 py-4 bg-red-50 text-red-600 font-black rounded-2xl hover:bg-red-100 transition-all active:scale-[0.98]"
                  title="Delete Order"
                >
                  <HiOutlineTrash size={24} />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default AdminOrders;
