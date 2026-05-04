import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getProducts, addProduct, updateProduct, deleteProduct, onProductsSnapshot } from '../../firebase/firestore';
import { formatCurrency } from '../../utils/formatters';
import { CATEGORIES, DEFAULT_PRODUCT_IMAGE } from '../../utils/constants';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineX, HiOutlineSearch } from 'react-icons/hi';

const emptyForm = { name: '', description: '', price: '', mrpPrice: '', discount: '', category: 'action-figures', image: '', featured: false, isOffer: false, rating: 4, reviews: 0, stock: 99 };

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null); // { id, name, image }

  useEffect(() => {
    const unsubscribe = onProductsSnapshot((data) => {
      setProducts(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setModalOpen(true); };
  const openEdit = (p) => {
    setForm({ 
      name: p.name, 
      description: p.description || '', 
      price: p.price, 
      mrpPrice: p.mrpPrice || '',
      discount: p.discount || '', 
      category: p.category, 
      image: p.image || '', 
      featured: p.featured || false, 
      isOffer: p.isOffer || false, 
      rating: p.rating || 4, 
      reviews: p.reviews || 0,
      stock: p.stock || 99
    });
    setEditingId(p.id); setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.price) { toast.error('Name and price required'); return; }
    setSaving(true);
    try {
      const data = { ...form, price: Number(form.price), mrpPrice: Number(form.mrpPrice) || 0, discount: Number(form.discount) || 0, stock: Number(form.stock) || 0 };
      
      if (editingId) { 
        setModalOpen(false);
        toast.success('Updated!');
        await updateProduct(editingId, data); 
      } else { 
        await addProduct(data); 
        setModalOpen(false);
        toast.success('Added!'); 
      }
    } catch (err) { toast.error('Failed'); }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    const productToDelete = deleteConfirm;
    
    // Optimistic UI update: instantly remove from screen!
    setProducts(prev => prev.filter(p => p.id !== productToDelete.id));
    setDeleteConfirm(null);
    
    try {
      // Delete from Firebase in the background
      await deleteProduct(productToDelete.id);
      toast.success(`"${productToDelete.name}" deleted!`);
    } catch (err) {
      // Revert the UI if Firebase fails
      toast.error('Failed to delete. Reverting.');
      fetchProducts(); 
      console.error(err);
    }
  };



  const filtered = products.filter(p => p.name?.toLowerCase().includes(search.toLowerCase()));
  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="font-outfit font-extrabold text-3xl text-black">Products 📦</h1><p className="text-black font-black text-base">{products.length} products total</p></div>
        <div className="flex gap-2">
          <button onClick={openAdd} className="btn-primary"><HiOutlinePlus size={18} className="mr-1" /> Add Product</button>
        </div>
      </div>

      <div className="relative max-w-md">
        <HiOutlineSearch size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="input-field !pl-11" autoComplete="off" />
      </div>

      <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-sm border border-dark-100 dark:border-dark-700 overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-dark-100 dark:border-dark-700">
            <th className="text-left p-4 font-outfit font-bold text-black">Product</th>
            <th className="text-left p-4 font-outfit font-bold text-black hidden sm:table-cell">Category</th>
            <th className="text-left p-4 font-outfit font-bold text-black">Price</th>
            <th className="text-center p-4 font-outfit font-bold text-black hidden md:table-cell">Featured</th>
            <th className="text-center p-4 font-outfit font-bold text-black hidden md:table-cell">Offer</th>
            <th className="text-right p-4 font-outfit font-bold text-black">Actions</th>
          </tr></thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.id} className="border-b border-dark-50 dark:border-dark-700/50 hover:bg-dark-50 dark:hover:bg-dark-700/30">
                <td className="p-4"><div className="flex items-center gap-3">
                  <img src={p.image || DEFAULT_PRODUCT_IMAGE} alt="" className="w-10 h-10 rounded-lg object-cover" />
                  <span className="font-bold text-black truncate max-w-[180px]">{p.name}</span>
                </div></td>
                <td className="p-4 hidden sm:table-cell"><span className="badge-secondary !text-black font-bold text-xs">{p.category}</span></td>
                <td className="p-4">
                  <div className="flex flex-col">
                    <span className="font-bold text-black">{formatCurrency(p.price)}</span>
                    {p.mrpPrice > 0 && (
                      <span className="text-[10px] text-dark-400 line-through">{formatCurrency(p.mrpPrice)}</span>
                    )}
                  </div>
                </td>
                <td className="p-4 text-center hidden md:table-cell">
                  <input 
                    type="checkbox" 
                    checked={p.featured} 
                    onChange={async (e) => {
                      const val = e.target.checked;
                      setProducts(prev => prev.map(item => item.id === p.id ? { ...item, featured: val } : item));
                      await updateProduct(p.id, { featured: val });
                    }}
                    className="rounded text-primary-500 cursor-pointer"
                  />
                </td>
                <td className="p-4 text-center hidden md:table-cell">
                  <input 
                    type="checkbox" 
                    checked={p.isOffer} 
                    onChange={async (e) => {
                      const val = e.target.checked;
                      setProducts(prev => prev.map(item => item.id === p.id ? { ...item, isOffer: val } : item));
                      await updateProduct(p.id, { isOffer: val });
                    }}
                    className="rounded text-orange-500 cursor-pointer"
                  />
                </td>
                <td className="p-4 text-right"><div className="flex justify-end gap-1">
                  <button onClick={() => openEdit(p)} className="p-2 rounded-lg hover:bg-blue-50 text-blue-500"><HiOutlinePencil size={16} /></button>
                  <button onClick={() => setDeleteConfirm({ id: p.id, name: p.name, image: p.image })} className="p-2 rounded-lg hover:bg-red-50 text-red-500"><HiOutlineTrash size={16} /></button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="text-center text-black font-bold py-8">No products</p>}
      </div>

      <AnimatePresence>
        {modalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setModalOpen(false)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              onClick={e => e.stopPropagation()} className="bg-white dark:bg-dark-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-outfit font-extrabold text-xl text-black">{editingId ? 'Edit' : 'Add'} Product</h3>
                <button onClick={() => setModalOpen(false)}><HiOutlineX size={20} /></button>
              </div>
              <div className="space-y-4">
                <input value={form.name} onChange={e => setForm(p=>({...p, name: e.target.value}))} placeholder="Name *" className="input-field" autoComplete="off" />
                <textarea value={form.description} onChange={e => setForm(p=>({...p, description: e.target.value}))} placeholder="Description" className="input-field" rows="2" />
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-black uppercase tracking-widest ml-1">MRP Price</label>
                    <input type="number" value={form.mrpPrice} onChange={e => setForm(p=>({...p, mrpPrice: e.target.value}))} placeholder="MRP Price" className="input-field" autoComplete="off" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-black uppercase tracking-widest ml-1">Selling Price *</label>
                    <input type="number" value={form.price} onChange={e => setForm(p=>({...p, price: e.target.value}))} placeholder="Selling Price *" className="input-field" autoComplete="off" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-black uppercase tracking-widest ml-1">Discount %</label>
                    <input type="number" value={form.discount} onChange={e => setForm(p=>({...p, discount: e.target.value}))} placeholder="Discount %" className="input-field" autoComplete="off" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-black uppercase tracking-widest ml-1">Stock Quantity</label>
                    <input type="number" value={form.stock} onChange={e => setForm(p=>({...p, stock: e.target.value}))} placeholder="Stock Quantity" className="input-field" autoComplete="off" />
                  </div>
                </div>
                <div className="grid grid-cols-1">
                  <select value={form.category} onChange={e => setForm(p=>({...p, category: e.target.value}))} className="input-field">
                    {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="flex flex-col gap-3 p-3 bg-dark-50 dark:bg-dark-700/50 rounded-xl border border-dark-100 dark:border-dark-700">
                  <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={form.image} 
                        onChange={e => { 
                          const cleanUrl = e.target.value.replace(/['"]/g, '').trim();
                          setForm(p => ({ ...p, image: cleanUrl })); 
                        }} 
                        placeholder="Paste Product Image URL here..." 
                        className="input-field flex-1" 
                        autoComplete="off"
                      />
                  </div>

                  {/* Image Preview Area */}
                  {form.image && (
                    <div className="flex items-center gap-3 mt-2 p-2 bg-white dark:bg-dark-800 rounded-xl border border-dark-100 dark:border-dark-700">
                      <span className="text-xs text-black font-bold uppercase tracking-wider pl-2">Preview:</span>
                      <img 
                        src={form.image} 
                        className="w-16 h-16 rounded-lg object-cover shadow-sm border border-dark-100 dark:border-dark-700" 
                        onError={(e) => { e.target.src = DEFAULT_PRODUCT_IMAGE; }}
                        alt="Preview"
                      />
                      <div className="flex flex-col text-xs text-black ml-2 overflow-hidden">
                        <span className="font-bold text-black">Product Image</span>
                        <span className="truncate max-w-[200px] font-medium">{form.image}</span>
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.featured} onChange={e => setForm(p=>({...p, featured: e.target.checked}))} className="rounded text-primary-500" />
                    <span className="text-sm text-black font-bold">Featured</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.isOffer} onChange={e => setForm(p=>({...p, isOffer: e.target.checked}))} className="rounded text-orange-500" />
                    <span className="text-sm font-bold text-black">Show in Offers Page</span>
                  </label>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center">{saving ? 'Saving...' : 'Save'}</button>
                <button onClick={() => setModalOpen(false)} className="btn-ghost border flex-1">Cancel</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== Delete Confirmation Modal ===== */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.85, opacity: 0 }}
              className="bg-white dark:bg-dark-800 rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center"
            >
              {/* Product preview */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-800/30 mb-5">
                {deleteConfirm.image && (
                  <img src={deleteConfirm.image} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" />
                )}
                <p className="text-sm font-semibold text-dark-700 dark:text-dark-200 text-left line-clamp-2">{deleteConfirm.name}</p>
              </div>

              {/* Warning icon */}
              <div className="w-14 h-14 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-4">
                <HiOutlineTrash size={24} className="text-red-500" />
              </div>

              <h3 className="font-outfit font-bold text-lg text-dark-800 dark:text-dark-100 mb-2">Delete Product?</h3>
              <p className="text-sm text-dark-400 mb-6">
                This will <span className="text-red-500 font-semibold">permanently delete</span> this product from <span className="font-semibold">Firestore</span>. This action cannot be undone.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 py-2.5 rounded-xl border border-dark-200 dark:border-dark-600 text-sm font-semibold hover:bg-dark-50 dark:hover:bg-dark-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-rose-500 text-white text-sm font-bold
                    hover:from-red-600 hover:to-rose-600 shadow-lg shadow-red-500/20 transition-all"
                >
                  Yes, Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminProducts;
