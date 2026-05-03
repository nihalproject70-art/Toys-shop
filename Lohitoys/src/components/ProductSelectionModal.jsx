import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineX, HiOutlineSearch, HiOutlineCheck } from 'react-icons/hi';
import { getProducts, updateProduct } from '../firebase/firestore';
import LoadingSpinner from './LoadingSpinner';
import toast from 'react-hot-toast';

const ProductSelectionModal = ({ isOpen, onClose, field, title }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const fetchProducts = async () => {
        setLoading(true);
        try {
          const all = await getProducts();
          setProducts(all);
        } catch (err) {
          console.error(err);
          toast.error('Failed to load products');
        } finally {
          setLoading(false);
        }
      };
      fetchProducts();
    }
  }, [isOpen]);

  const toggleProduct = async (id, currentVal) => {
    // Optimistic UI update
    setProducts(prev => prev.map(p => p.id === id ? { ...p, [field]: !currentVal } : p));
    
    try {
      await updateProduct(id, { [field]: !currentVal });
    } catch (err) {
      console.error(err);
      toast.error('Failed to update product');
      // Revert UI
      setProducts(prev => prev.map(p => p.id === id ? { ...p, [field]: currentVal } : p));
    }
  };

  const filtered = products.filter(p => p.name?.toLowerCase().includes(search.toLowerCase()));

  const selectedCount = products.filter(p => p[field]).length;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="bg-white dark:bg-dark-800 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-6 border-b border-dark-100 dark:border-dark-700 flex items-center justify-between bg-white dark:bg-dark-800 sticky top-0 z-10">
              <div>
                <h3 className="font-outfit font-extrabold text-2xl text-black">{title}</h3>
                <p className="text-sm font-bold text-primary-500 mt-1">
                  {selectedCount} products selected
                </p>
              </div>
              <button 
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-dark-100 dark:hover:bg-dark-700 transition-colors"
              >
                <HiOutlineX size={24} />
              </button>
            </div>

            {/* Search */}
            <div className="p-4 bg-dark-50/50 dark:bg-dark-900/50 border-b border-dark-100 dark:border-dark-700">
              <div className="relative">
                <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" size={20} />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white dark:bg-dark-800 border border-dark-200 dark:border-dark-600 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all font-medium"
                  autoComplete="off"
                />
              </div>
            </div>

            {/* Product List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
              {loading ? (
                <div className="py-20 flex justify-center"><LoadingSpinner /></div>
              ) : filtered.length === 0 ? (
                <div className="py-20 text-center text-dark-400 font-medium">No products found</div>
              ) : (
                filtered.map(p => (
                  <div 
                    key={p.id}
                    onClick={() => toggleProduct(p.id, p[field])}
                    className={`flex items-center gap-4 p-3 rounded-2xl border-2 transition-all cursor-pointer group ${
                      p[field] 
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10' 
                        : 'border-dark-100 dark:border-dark-700 hover:border-dark-200 dark:hover:border-dark-600'
                    }`}
                  >
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-dark-100 dark:bg-dark-700 shrink-0">
                      <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                      {p[field] && (
                        <div className="absolute inset-0 bg-primary-500/20 flex items-center justify-center">
                          <div className="bg-primary-500 text-white rounded-full p-1 shadow-lg">
                            <HiOutlineCheck size={14} />
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-black truncate">{p.name}</h4>
                      <p className="text-xs text-dark-500 font-bold uppercase tracking-wider">{p.category}</p>
                    </div>
                    <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                      p[field] ? 'bg-primary-500 border-primary-500 text-white' : 'border-dark-200 dark:border-dark-600 group-hover:border-dark-300'
                    }`}>
                      {p[field] && <HiOutlineCheck size={14} />}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-dark-100 dark:border-dark-700 bg-dark-50/50 dark:bg-dark-900/50 flex justify-end">
              <button 
                onClick={onClose}
                className="btn-primary !px-10"
              >
                Done
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ProductSelectionModal;
