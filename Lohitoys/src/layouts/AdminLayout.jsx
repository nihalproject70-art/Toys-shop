import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { signOut } from '../firebase/auth';
import SEO from '../components/SEO';
import {
  HiOutlineHome,
  HiOutlineCube,
  HiOutlineShoppingCart,
  HiOutlineUsers,
  HiOutlineChartBar,
  HiOutlineLogout,
  HiOutlineSun,
  HiOutlineMoon,
  HiOutlineMenu,
  HiOutlineX,
  HiOutlineArrowLeft,
} from 'react-icons/hi';
import toast from 'react-hot-toast';

const sidebarLinks = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: HiOutlineHome },
  { name: 'Products', path: '/admin/products', icon: HiOutlineCube },
  { name: 'Orders', path: '/admin/orders', icon: HiOutlineShoppingCart },
  { name: 'Users', path: '/admin/users', icon: HiOutlineUsers },
];

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, userProfile } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out successfully');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-dark-50 dark:bg-dark-950 flex">
      <SEO title="Admin Dashboard" noindex={true} />
      {/* Sidebar Overlay (Mobile) */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 
          bg-white dark:bg-dark-900 border-r border-dark-100 dark:border-dark-800
          transform transition-transform duration-300 ease-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-dark-100 dark:border-dark-800">
          <NavLink to="/admin/dashboard" className="flex items-center gap-2">
            <span className="text-2xl">🧸</span>
            <span className="font-outfit font-bold text-xl text-gradient">Lohi Toys</span>
          </NavLink>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-dark-500 hover:text-dark-700"
          >
            <HiOutlineX size={24} />
          </button>
        </div>

        {/* Admin Info */}
        <div className="px-6 py-4 border-b border-dark-100 dark:border-dark-800">
          <p className="text-base text-black dark:text-dark-300 font-bold">Welcome back,</p>
          <p className="font-outfit font-black text-lg text-black dark:text-white truncate">
            {userProfile?.name || 'Admin'}
          </p>
          <span className="badge-primary mt-1 text-[10px]">ADMIN</span>
        </div>

        {/* Nav Links */}
        <nav className="p-4 space-y-1 flex-1">
          {sidebarLinks.map(link => {
            // ONLY show Users page to the super admin
            if (link.name === 'Users' && user?.email !== 'dharshlohith@gmail.com') {
              return null;
            }
            
            return (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl font-inter text-base font-black transition-all duration-200 ${
                    isActive
                      ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 shadow-sm'
                      : 'text-black dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-800'
                  }`
                }
              >
                <link.icon size={22} />
                {link.name}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-dark-100 dark:border-dark-800 space-y-1">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-3 px-4 py-3 rounded-xl w-full text-base font-black
              text-black dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-800 transition-all"
          >
            <HiOutlineArrowLeft size={22} />
            Back to Store
          </button>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 px-4 py-3 rounded-xl w-full text-base font-black
              text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
          >
            <HiOutlineLogout size={22} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top Bar */}
        <header className="h-16 bg-white dark:bg-dark-900 border-b border-dark-100 dark:border-dark-800 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-dark-600 dark:text-dark-400 hover:text-dark-800"
          >
            <HiOutlineMenu size={24} />
          </button>

          <div className="flex items-center gap-3 ml-auto">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors"
            >
              {isDark ? <HiOutlineSun size={20} className="text-accent-400" /> : <HiOutlineMoon size={20} className="text-dark-500" />}
            </button>

            <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-white font-bold text-sm">
              {userProfile?.name?.charAt(0) || 'A'}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-8 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
