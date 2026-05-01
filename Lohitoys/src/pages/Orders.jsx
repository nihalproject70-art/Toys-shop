import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../hooks/useOrders';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency, formatDate } from '../utils/formatters';
import { ORDER_STATUSES } from '../utils/constants';

const Orders = () => {
  const { user } = useAuth();
  const { orders, loading } = useOrders(user?.uid);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="page-enter gradient-mesh min-h-screen py-8">
      <div className="container-custom">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="font-outfit font-extrabold text-3xl mb-8">My Orders 📋</motion.h1>

        {orders.length === 0 ? (
          <EmptyState icon="📦" title="No Orders Yet" message="You haven't placed any orders. Start shopping!" actionText="Shop Now" actionLink="/shop" />
        ) : (
          <div className="space-y-4">
            {orders.map((order, i) => (
              <motion.div key={order.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }} className="glass-card p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <div>
                    <h3 className="font-outfit font-bold text-lg">Order #{order.orderId || order.id.slice(0, 8).toUpperCase()}</h3>
                    <p className="text-sm text-dark-400">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`badge ${ORDER_STATUSES[order.status]?.color || 'bg-gray-100 text-gray-600'}`}>
                      {ORDER_STATUSES[order.status]?.label || order.status}
                    </span>
                    <span className="font-outfit font-bold text-lg text-primary-500">{formatCurrency(order.total)}</span>
                  </div>
                </div>
                {order.adminMessage && (
                  <div className="mb-4 p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-sm text-blue-700 dark:text-blue-300">
                    💬 {order.adminMessage}
                  </div>
                )}
                <div className="flex flex-wrap gap-3">
                  {(order.items || []).slice(0, 4).map((item, j) => (
                    <div key={j} className="flex items-center gap-2 px-3 py-2 bg-dark-50 dark:bg-dark-800 rounded-xl text-sm">
                      <img src={item.image || ''} alt="" className="w-8 h-8 rounded-lg object-cover" />
                      <span className="truncate max-w-[120px]">{item.name}</span>
                      <span className="text-dark-400">×{item.quantity}</span>
                    </div>
                  ))}
                  {(order.items || []).length > 4 && <span className="text-sm text-dark-400 self-center">+{order.items.length - 4} more</span>}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
