import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { signOut } from '../firebase/auth';
import {
  HiOutlineShoppingCart,
  HiOutlineHeart,
  HiOutlineUser,
  HiOutlineSearch,
  HiOutlineSun,
  HiOutlineMoon,
  HiOutlineMenu,
  HiOutlineX,
  HiOutlineLogout,
  HiOutlineCog,
  HiOutlineClipboardList,
  HiOutlineHome,
  HiOutlineViewGrid,
  HiOutlinePhone,
  HiOutlineInformationCircle,
  HiOutlineViewList,
  HiOutlineTag,
} from 'react-icons/hi';
import { CATEGORIES } from '../utils/constants';
import toast from 'react-hot-toast';

const navLinks = [
  { name: 'Home', path: '/', icon: HiOutlineHome },
  { name: 'Category', path: '/#categories', icon: HiOutlineViewList },
  { name: 'Shop', path: '/shop', icon: HiOutlineViewGrid },
  { name: 'Offers', path: '/offers', icon: HiOutlineTag },
  { name: 'About', path: '/about', icon: HiOutlineInformationCircle },
  { name: 'Contact', path: '/contact', icon: HiOutlinePhone },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const { user, userProfile, isAdmin } = useAuth();
  const { getCartCount } = useCart();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (!e.target.closest('.user-menu-container')) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success('Signed out successfully');
      navigate('/');
      setUserMenuOpen(false);
    } catch (error) {
      toast.error('Error signing out');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setSearchOpen(false);
    }
  };

  const cartCount = getCartCount();

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'glass-strong shadow-lg shadow-black/[0.03] dark:shadow-black/[0.15]'
            : 'bg-white/30 dark:bg-dark-900/30 backdrop-blur-sm'
        }`}
        style={scrolled ? { borderBottom: '1px solid rgba(255,107,107,0.08)' } : {}}
      >
        <div className="container-custom">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 shrink-0">
              <motion.span
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                className="text-2xl lg:text-3xl"
              >
                🧸
              </motion.span>
              <span className="font-outfit font-bold text-xl lg:text-2xl text-gradient">
                LohoToys
              </span>
            </Link>

            {/* Desktop Nav Links */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map(link => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={({ isActive }) =>
                    `px-4 py-2 rounded-xl font-inter text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'text-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'text-dark-600 dark:text-dark-300 hover:text-primary-500 hover:bg-dark-50 dark:hover:bg-dark-800'
                    }`
                  }
                >
                  {link.name}
                </NavLink>
              ))}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-1 lg:gap-2">
              {/* Search */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 lg:p-2.5 rounded-xl hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors"
                id="search-toggle"
              >
                <HiOutlineSearch size={20} className="text-dark-600 dark:text-dark-300" />
              </button>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="hidden sm:flex p-2 lg:p-2.5 rounded-xl hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors"
                id="theme-toggle"
              >
                {isDark ? (
                  <HiOutlineSun size={20} className="text-accent-400" />
                ) : (
                  <HiOutlineMoon size={20} className="text-dark-600" />
                )}
              </button>

              {/* Wishlist */}
              <Link
                to="/wishlist"
                className="hidden sm:flex p-2 lg:p-2.5 rounded-xl hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors"
                id="wishlist-link"
              >
                <HiOutlineHeart size={20} className="text-dark-600 dark:text-dark-300" />
              </Link>

              {/* Cart */}
              <Link
                to="/cart"
                className="relative p-2 lg:p-2.5 rounded-xl hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors"
                id="cart-link"
              >
                <HiOutlineShoppingCart size={20} className="text-dark-600 dark:text-dark-300" />
                {cartCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-primary-500 text-white text-[10px] font-bold 
                      rounded-full flex items-center justify-center"
                  >
                    {cartCount > 99 ? '99+' : cartCount}
                  </motion.span>
                )}
              </Link>

              {/* User Menu */}
              {user ? (
                <div className="relative user-menu-container">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 p-1.5 lg:p-2 rounded-xl hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors"
                    id="user-menu-toggle"
                  >
                    <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-bold">
                      {userProfile?.name?.charAt(0) || user.email?.charAt(0) || 'U'}
                    </div>
                    <span className="hidden lg:block text-sm font-medium text-dark-700 dark:text-dark-300 max-w-[100px] truncate">
                      {userProfile?.name || 'User'}
                    </span>
                  </button>

                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-dark-800 rounded-2xl shadow-xl 
                          border border-dark-100 dark:border-dark-700 overflow-hidden z-50"
                      >
                        <div className="px-4 py-3 border-b border-dark-100 dark:border-dark-700">
                          <p className="font-outfit font-semibold text-dark-800 dark:text-dark-100 truncate">
                            {userProfile?.name || 'User'}
                          </p>
                          <p className="text-xs text-dark-400 truncate">{user.email}</p>
                        </div>

                        <div className="py-2">
                          <Link
                            to="/dashboard"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-dark-600 dark:text-dark-300 
                              hover:bg-dark-50 dark:hover:bg-dark-700 transition-colors"
                          >
                            <HiOutlineCog size={18} /> My Dashboard
                          </Link>
                          <Link
                            to="/orders"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-dark-600 dark:text-dark-300 
                              hover:bg-dark-50 dark:hover:bg-dark-700 transition-colors"
                          >
                            <HiOutlineClipboardList size={18} /> My Orders
                          </Link>
                          <Link
                            to="/wishlist"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-dark-600 dark:text-dark-300 
                              hover:bg-dark-50 dark:hover:bg-dark-700 transition-colors"
                          >
                            <HiOutlineHeart size={18} /> Wishlist
                          </Link>
                          {isAdmin && (
                            <Link
                              to="/admin/dashboard"
                              onClick={() => setUserMenuOpen(false)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm text-purple-600 dark:text-purple-400 
                                hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
                            >
                              <HiOutlineViewGrid size={18} /> Admin Panel
                            </Link>
                          )}
                        </div>

                        <div className="border-t border-dark-100 dark:border-dark-700 py-2">
                          <button
                            onClick={handleSignOut}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 
                              hover:bg-red-50 dark:hover:bg-red-900/20 w-full transition-colors"
                          >
                            <HiOutlineLogout size={18} /> Sign Out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="btn-primary !px-4 !py-2 text-sm"
                  id="login-link"
                >
                  Sign In
                </Link>
              )}

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-xl hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors"
                id="mobile-menu-toggle"
              >
                {mobileMenuOpen ? (
                  <HiOutlineX size={22} className="text-dark-600 dark:text-dark-300" />
                ) : (
                  <HiOutlineMenu size={22} className="text-dark-600 dark:text-dark-300" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="border-t border-dark-100 dark:border-dark-800 overflow-hidden"
            >
              <form onSubmit={handleSearch} className="container-custom py-3">
                <div className="relative">
                  <HiOutlineSearch size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for toys, games, puzzles..."
                    className="input-field !pl-12 !pr-24"
                    autoFocus
                    id="search-input"
                  />
                  <button
                    type="submit"
                    className="absolute right-2 top-1/2 -translate-y-1/2 btn-primary !px-4 !py-1.5 text-sm"
                  >
                    Search
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed top-0 right-0 bottom-0 w-72 z-50 bg-white dark:bg-dark-900 
                shadow-2xl lg:hidden overflow-y-auto"
            >
              <div className="p-4 border-b border-dark-100 dark:border-dark-800 flex items-center justify-between">
                <span className="font-outfit font-bold text-lg text-gradient">Menu</span>
                <button onClick={() => setMobileMenuOpen(false)}>
                  <HiOutlineX size={24} className="text-dark-500" />
                </button>
              </div>

              <div className="p-4 space-y-1">
                {navLinks.map(link => (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-500'
                          : 'text-dark-600 dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-800'
                      }`
                    }
                  >
                    <link.icon size={20} />
                    {link.name}
                  </NavLink>
                ))}

                <hr className="my-3 border-dark-100 dark:border-dark-800" />

                <Link
                  to="/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium 
                    text-dark-600 dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-800"
                >
                  <HiOutlineHeart size={20} /> Wishlist
                </Link>

                <button
                  onClick={() => { toggleTheme(); }}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium w-full
                    text-dark-600 dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-800"
                >
                  {isDark ? <HiOutlineSun size={20} /> : <HiOutlineMoon size={20} />}
                  {isDark ? 'Light Mode' : 'Dark Mode'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Spacer for fixed navbar */}
      <div className="h-16 lg:h-20" />
    </>
  );
};

export default Navbar;
