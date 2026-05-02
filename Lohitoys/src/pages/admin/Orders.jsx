import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getAllOrders, updateOrderStatus } from '../../firebase/firestore';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { ORDER_STATUSES } from '../../utils/constants';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { HiOutlineEye, HiOutlineX } from 'react-icons/hi';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusUpdate, setStatusUpdate] = useState({ status: '', message: '' });

  const fetchOrders = async () => {
    try { setOrders(await getAllOrders()); } catch (err) { console.error(err); }
    setLoading(false);
  };
  useEffect(() => { fetchOrders(); }, []);

  const handleStatusUpdate = async (orderId) => {
    if (!statusUpdate.status) return;
    try {
      await updateOrderStatus(orderId, statusUpdate.status, statusUpdate.message);
      toast.success('Status updated!');
      setSelectedOrder(null);
      setStatusUpdate({ status: '', message: '' });
      fetchOrders();
    } catch (err) { toast.error('Update failed'); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div><h1 className="font-outfit font-extrabold text-2xl text-black">Orders 📋</h1><p className="text-black font-bold text-sm">{orders.length} total orders</p></div>

      <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-sm border border-dark-100 dark:border-dark-700 overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-dark-100 dark:border-dark-700">
            <th className="text-left p-4 font-outfit font-bold text-black">Order ID</th>
            <th className="text-left p-4 font-outfit font-bold text-black hidden sm:table-cell">Customer</th>
            <th className="text-left p-4 font-outfit font-bold text-black hidden md:table-cell">Date</th>
            <th className="text-left p-4 font-outfit font-bold text-black">Total</th>
            <th className="text-left p-4 font-outfit font-bold text-black">Status</th>
            <th className="text-right p-4 font-outfit font-bold text-black">Action</th>
          </tr></thead>
          <tbody>
            {orders.map(order => (
              <tr key={order.id} className="border-b border-dark-50 dark:border-dark-700/50 hover:bg-dark-50 dark:hover:bg-dark-700/30">
                <td className="p-4 font-mono text-xs text-black font-bold">{order.orderId || order.id.slice(0, 8).toUpperCase()}</td>
                <td className="p-4 hidden sm:table-cell text-black font-bold">{order.userName || order.userEmail}</td>
                <td className="p-4 hidden md:table-cell text-black font-bold">{formatDate(order.createdAt)}</td>
                <td className="p-4 font-bold text-black">{formatCurrency(order.total)}</td>
                <td className="p-4"><span className={`badge text-xs !text-black font-bold ${ORDER_STATUSES[order.status]?.color || ''}`}>{ORDER_STATUSES[order.status]?.label || order.status}</span></td>
                <td className="p-4 text-right">
                  <button onClick={() => { setSelectedOrder(order); setStatusUpdate({ status: order.status, message: '' }); }}
                    className="p-2 rounded-lg hover:bg-blue-50 text-blue-500"><HiOutlineEye size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <p className="text-center text-black font-bold py-8">No orders yet</p>}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setSelectedOrder(null)}>
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
            onClick={e => e.stopPropagation()} className="bg-white dark:bg-dark-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-outfit font-bold text-xl">Order Details</h3>
              <button onClick={() => setSelectedOrder(null)}><HiOutlineX size={20} /></button>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between"><span className="text-dark-400">Order ID</span><span className="font-mono font-semibold">{selectedOrder.orderId || selectedOrder.id.slice(0, 8)}</span></div>
              <div className="flex justify-between"><span className="text-dark-400">Customer</span><span>{selectedOrder.userName}</span></div>
              <div className="flex justify-between"><span className="text-dark-400">Email</span><span className="text-sm">{selectedOrder.userEmail}</span></div>
              <div className="flex justify-between"><span className="text-dark-400">Date</span><span>{formatDate(selectedOrder.createdAt)}</span></div>
              <div className="flex justify-between"><span className="text-dark-400">Total</span><span className="font-bold text-primary-500">{formatCurrency(selectedOrder.total)}</span></div>

              {selectedOrder.shipping && (
                <div className="p-3 bg-dark-50 dark:bg-dark-700 rounded-xl text-sm">
                  <p className="font-semibold mb-1">Shipping Address</p>
                  <p className="text-dark-400">{selectedOrder.shipping.address}, {selectedOrder.shipping.city} - {selectedOrder.shipping.pincode}</p>
                  <p className="text-dark-400">Phone: {selectedOrder.shipping.phone}</p>
                </div>
              )}

              <div>
                <p className="font-semibold mb-2">Items</p>
                {(selectedOrder.items || []).map((item, i) => (
                  <div key={i} className="flex items-center gap-3 py-2 border-b border-dark-50 dark:border-dark-700 last:border-0">
                    <img src={item.image} alt="" className="w-10 h-10 rounded-lg object-cover" />
                    <div className="flex-1"><p className="text-sm font-medium">{item.name}</p><p className="text-xs text-dark-400">×{item.quantity}</p></div>
                    <p className="font-semibold text-sm">{formatCurrency(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>

              <div>
                <label className="text-sm font-medium block mb-1">Update Status</label>
                <select value={statusUpdate.status} onChange={e => setStatusUpdate(p => ({ ...p, status: e.target.value }))} className="input-field">
                  {Object.entries(ORDER_STATUSES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Message to Customer</label>
                <input value={statusUpdate.message} onChange={e => setStatusUpdate(p => ({ ...p, message: e.target.value }))} placeholder="Optional message" className="input-field" />
              </div>
              <button onClick={() => handleStatusUpdate(selectedOrder.id)} className="btn-primary w-full justify-center">Update Status</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default AdminOrders;
