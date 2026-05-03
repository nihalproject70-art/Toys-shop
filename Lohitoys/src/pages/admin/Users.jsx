import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getAllUsers, updateUserProfile } from '../../firebase/firestore';
import { formatDate, getInitials } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { HiOutlineSearch, HiOutlineLockClosed } from 'react-icons/hi';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase/config';

const PROTECTED_ADMIN_EMAIL = 'dharshlohith@gmail.com';

const AdminUsers = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const isSuperAdmin = user?.email === PROTECTED_ADMIN_EMAIL;

  const fetchUsers = async () => {
    try { setUsers(await getAllUsers()); } catch (err) { console.error(err); }
    setLoading(false);
  };
  useEffect(() => { fetchUsers(); }, []);

  const toggleAdmin = async (userId, currentRole, userEmail) => {
    if (!isSuperAdmin) {
      toast.error('Only the owner can manage admin roles.');
      return;
    }
    // ⛔ NEVER allow toggling the protected admin account
    if ((userEmail || '').toLowerCase().trim() === PROTECTED_ADMIN_EMAIL) {
      toast.error('This admin account is permanently protected and cannot be changed.');
      return;
    }
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      // Directly update only the role field in Firestore (bypassing updateUserProfile which strips role)
      await updateDoc(doc(db, 'users', userId), { role: newRole });
      toast.success(`Role updated to "${newRole}" successfully.`);
      fetchUsers();
    } catch (err) {
      toast.error('Failed to update role. Check Firebase permissions.');
      console.error(err);
    }
  };

  const filtered = users.filter(u => u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <LoadingSpinner />;

  if (!isSuperAdmin) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-4">
        <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center text-red-500 mb-6">
          <HiOutlineLockClosed size={40} />
        </div>
        <h2 className="font-outfit font-black text-3xl text-dark-800 dark:text-white mb-2">Access Denied</h2>
        <p className="text-dark-500 dark:text-dark-400 max-w-md">
          Only the store owner has permission to manage user roles and administrative access.
        </p>
        <button onClick={() => navigate('/admin/dashboard')} className="btn-primary mt-8">
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div><h1 className="font-outfit font-extrabold text-2xl text-black">Users 👥</h1><p className="text-black font-bold text-sm">{users.length} registered users</p></div>

      <div className="relative max-w-md">
        <HiOutlineSearch size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-black" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users..." className="input-field !pl-11" autoComplete="off" />
      </div>

      <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-sm border border-dark-100 dark:border-dark-700 overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-dark-100 dark:border-dark-700">
            <th className="text-left p-4 font-outfit font-bold text-black">User</th>
            <th className="text-left p-4 font-outfit font-bold text-black hidden sm:table-cell">Email</th>
            <th className="text-left p-4 font-outfit font-bold text-black">Role</th>
            <th className="text-left p-4 font-outfit font-bold text-black hidden md:table-cell">Joined</th>
            {isSuperAdmin && <th className="text-right p-4 font-outfit font-bold text-black">Action</th>}
          </tr></thead>
          <tbody>
            {filtered.map(u => (
              <tr key={u.id} className="border-b border-dark-50 dark:border-dark-700/50 hover:bg-dark-50 dark:hover:bg-dark-700/30">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-bold">
                      {getInitials(u.name)}
                    </div>
                    <span className="font-bold text-black">{u.name || 'No Name'}</span>
                  </div>
                </td>
                <td className="p-4 hidden sm:table-cell text-black font-bold text-xs break-all">{u.email}</td>
                <td className="p-4">
                  <span className={`badge text-xs !text-black font-bold ${u.role === 'admin' ? 'bg-purple-100 dark:bg-purple-900/30' : 'bg-dark-100 dark:bg-dark-700'}`}>
                    {u.role || 'user'}
                  </span>
                </td>
                <td className="p-4 hidden md:table-cell text-black font-bold">{formatDate(u.createdAt)}</td>
                {isSuperAdmin && (
                  <td className="p-4 text-right">
                    {(u.email || '').toLowerCase().trim() === PROTECTED_ADMIN_EMAIL ? (
                      <span className="inline-flex items-center gap-1 text-xs text-purple-500 font-bold px-3 py-1.5">
                        <HiOutlineLockClosed size={13} /> Protected
                      </span>
                    ) : (
                      <button onClick={() => toggleAdmin(u.id, u.role, u.email)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-colors ${u.role === 'admin' ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20' : 'text-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/20'}`}>
                        {u.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="text-center text-black font-bold py-8">No users</p>}
      </div>
    </div>
  );
};

export default AdminUsers;
