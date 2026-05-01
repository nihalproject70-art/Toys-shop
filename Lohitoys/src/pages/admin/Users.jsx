import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getAllUsers, updateUserProfile } from '../../firebase/firestore';
import { formatDate, getInitials } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { HiOutlineSearch } from 'react-icons/hi';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchUsers = async () => {
    try { setUsers(await getAllUsers()); } catch (err) { console.error(err); }
    setLoading(false);
  };
  useEffect(() => { fetchUsers(); }, []);

  const toggleAdmin = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    if (!confirm(`Change role to ${newRole}?`)) return;
    try {
      await updateUserProfile(userId, { role: newRole });
      toast.success(`Role updated to ${newRole}`);
      fetchUsers();
    } catch (err) { toast.error('Failed'); }
  };

  const filtered = users.filter(u => u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div><h1 className="font-outfit font-extrabold text-2xl">Users 👥</h1><p className="text-dark-400 text-sm">{users.length} registered users</p></div>

      <div className="relative max-w-md">
        <HiOutlineSearch size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users..." className="input-field !pl-11" />
      </div>

      <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-sm border border-dark-100 dark:border-dark-700 overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-dark-100 dark:border-dark-700">
            <th className="text-left p-4 font-outfit font-semibold text-dark-500">User</th>
            <th className="text-left p-4 font-outfit font-semibold text-dark-500 hidden sm:table-cell">Email</th>
            <th className="text-left p-4 font-outfit font-semibold text-dark-500">Role</th>
            <th className="text-left p-4 font-outfit font-semibold text-dark-500 hidden md:table-cell">Joined</th>
            <th className="text-right p-4 font-outfit font-semibold text-dark-500">Action</th>
          </tr></thead>
          <tbody>
            {filtered.map(u => (
              <tr key={u.id} className="border-b border-dark-50 dark:border-dark-700/50 hover:bg-dark-50 dark:hover:bg-dark-700/30">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-bold">
                      {getInitials(u.name)}
                    </div>
                    <span className="font-medium">{u.name || 'No Name'}</span>
                  </div>
                </td>
                <td className="p-4 hidden sm:table-cell text-dark-400 text-xs break-all">{u.email}</td>
                <td className="p-4">
                  <span className={`badge text-xs ${u.role === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' : 'bg-dark-100 text-dark-600 dark:bg-dark-700 dark:text-dark-300'}`}>
                    {u.role || 'user'}
                  </span>
                </td>
                <td className="p-4 hidden md:table-cell text-dark-400">{formatDate(u.createdAt)}</td>
                <td className="p-4 text-right">
                  <button onClick={() => toggleAdmin(u.id, u.role)}
                    className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${u.role === 'admin' ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20' : 'text-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/20'}`}>
                    {u.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="text-center text-dark-400 py-8">No users</p>}
      </div>
    </div>
  );
};

export default AdminUsers;
