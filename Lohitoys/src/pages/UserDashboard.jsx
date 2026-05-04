import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../hooks/useOrders';
import { updateUserProfile } from '../firebase/firestore';
import { formatCurrency, formatDate, getInitials } from '../utils/formatters';
import { ORDER_STATUSES } from '../utils/constants';
import toast from 'react-hot-toast';
import { HiOutlineShoppingCart, HiOutlineHeart, HiOutlineCog, HiOutlineClipboardList } from 'react-icons/hi';

const UserDashboard = () => {
  const { user, userProfile, refreshProfile } = useAuth();
  const { orders } = useOrders(user?.uid);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: userProfile?.name || '', phone: userProfile?.phone || '', address: userProfile?.address || '' });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateUserProfile(user.uid, form);
      await refreshProfile();
      setEditing(false);
      toast.success('Profile updated!');
    } catch (err) { toast.error('Update failed'); }
    setSaving(false);
  };

  const totalSpent = orders.reduce((s, o) => s + (o.totalAmount || o.total || 0), 0);

  return (
    <div className="page-enter gradient-mesh min-h-screen py-8">
      <div className="container-custom">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Welcome */}
          <div className="glass-card p-6 md:p-8 mb-8 flex flex-col md:flex-row items-center gap-6">
            <div className="w-20 h-20 rounded-full gradient-hero flex items-center justify-center text-white text-2xl font-bold">
              {getInitials(userProfile?.name)}
            </div>
            <div className="text-center md:text-left flex-1 font-sans">
              <h1 className="font-sans font-black text-3xl md:text-4xl text-black dark:text-white">Hello, {userProfile?.name || 'User'}! 👋</h1>
              <p className="text-black dark:text-white text-base font-bold mt-1.5">{user?.email}</p>
            </div>
            <button onClick={() => setEditing(!editing)} className="btn-outline !py-2 !px-4 text-sm">
              <HiOutlineCog size={16} className="mr-1.5" /> {editing ? 'Cancel' : 'Edit Profile'}
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { icon: HiOutlineClipboardList, label: 'Total Orders', value: orders.length, color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20' },
              { icon: HiOutlineShoppingCart, label: 'Total Spent', value: formatCurrency(totalSpent), color: 'text-green-500 bg-green-50 dark:bg-green-900/20' },
              { icon: HiOutlineHeart, label: 'Wishlist', value: '—', color: 'text-primary-500 bg-primary-50 dark:bg-primary-900/20' },
              { icon: HiOutlineCog, label: 'Member Since', value: formatDate(userProfile?.createdAt), color: 'text-purple-500 bg-purple-50 dark:bg-purple-900/20' },
            ].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="glass-card p-4">
                <div className={`w-12 h-12 rounded-xl ${s.color} flex items-center justify-center mb-4`}>
                  <s.icon size={24} />
                </div>
                <p className="text-sm text-black dark:text-white font-bold mb-1 font-sans">{s.label}</p>
                <p className="font-sans font-black text-xl text-black dark:text-white">{s.value}</p>
              </motion.div>
            ))}
          </div>

          {/* Edit Profile */}
          {editing && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
              className="glass-card p-6 mb-8 overflow-hidden">
              <h3 className="font-outfit font-bold text-lg mb-4">Edit Profile</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="text-sm font-medium mb-1 block text-dark-500">Name</label><input value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} className="input-field" autoComplete="off" /></div>
                <div><label className="text-sm font-medium mb-1 block text-dark-500">Phone</label><input value={form.phone} onChange={(e) => setForm(p => ({ ...p, phone: e.target.value }))} className="input-field" autoComplete="off" /></div>
                <div className="sm:col-span-2"><label className="text-sm font-medium mb-1 block text-dark-500">Address</label><textarea value={form.address} onChange={(e) => setForm(p => ({ ...p, address: e.target.value }))} className="input-field" rows="2" /></div>
              </div>
              <button onClick={handleSave} disabled={saving} className="btn-primary mt-4">{saving ? 'Saving...' : 'Save Changes'}</button>
            </motion.div>
          )}

          {/* Recent Orders */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-outfit font-bold text-lg">Recent Orders</h3>
              <Link to="/orders" className="text-sm text-primary-500 hover:text-primary-600 font-medium">View All →</Link>
            </div>
            {orders.length === 0 ? (
              <p className="text-dark-400 text-center py-8">No orders yet. <Link to="/shop" className="text-primary-500">Start shopping!</Link></p>
            ) : (
              <div className="space-y-3">
                {orders.slice(0, 5).map(order => (
                  <div key={order.id} className="group flex flex-col sm:flex-row sm:items-center justify-between p-5 rounded-2xl bg-white dark:bg-dark-800 border border-dark-100 dark:border-dark-700 hover:shadow-lg transition-all duration-300 gap-4">
                    <div className="flex-1">
                      <p className="font-sans font-black text-lg text-black dark:text-white leading-tight mb-1 group-hover:text-primary-500 transition-colors">
                        {order.items?.[0]?.name || 'Order Details'}
                        {order.items?.length > 1 && <span className="text-primary-500 ml-1">+{order.items.length - 1}</span>}
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-dark-200 dark:bg-dark-600" />
                        <p className="text-sm text-black dark:text-white font-bold font-sans opacity-70">{formatDate(order.createdAt)}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center sm:flex-col sm:items-end justify-between gap-2 border-t sm:border-t-0 border-dark-50 dark:border-dark-700 pt-3 sm:pt-0">
                      <p className="font-sans font-black text-xl text-black dark:text-white">{formatCurrency(order.totalAmount || order.total)}</p>
                      <span className={`text-[10px] uppercase tracking-widest px-3 py-1 rounded-full font-black ${ORDER_STATUSES[order.status]?.color || 'bg-gray-100 text-gray-600'}`}>
                        {ORDER_STATUSES[order.status]?.label || order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default UserDashboard;
