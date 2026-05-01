import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getProducts, addProduct, updateProduct, deleteProduct } from '../../firebase/firestore';
import { uploadImage } from '../../firebase/storage';
import { formatCurrency } from '../../utils/formatters';
import { CATEGORIES, DEFAULT_PRODUCT_IMAGE } from '../../utils/constants';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineX, HiOutlineSearch, HiOutlinePhotograph, HiOutlineCloudUpload } from 'react-icons/hi';

const emptyForm = { name: '', description: '', price: '', discount: '', stock: '', category: 'action-figures', image: '', featured: false, rating: 4, reviews: 0 };

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const fetchProducts = async () => {
    try { setProducts(await getProducts()); } catch (err) { console.error(err); }
    setLoading(false);
  };
  useEffect(() => { fetchProducts(); }, []);

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setImageFile(null); setModalOpen(true); };
  const openEdit = (p) => {
    setForm({ name: p.name, description: p.description || '', price: p.price, discount: p.discount || '', stock: p.stock || '', category: p.category, image: p.image || '', featured: p.featured || false, rating: p.rating || 4, reviews: p.reviews || 0 });
    setEditingId(p.id); setImageFile(null); setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.price) { toast.error('Name and price required'); return; }
    setSaving(true);
    try {
      let imageUrl = form.image;
      if (imageFile) { imageUrl = (await uploadImage(imageFile)).url; }
      const data = { ...form, price: Number(form.price), discount: Number(form.discount) || 0, stock: Number(form.stock) || 0, image: imageUrl };
      if (editingId) { await updateProduct(editingId, data); toast.success('Updated!'); }
      else { await addProduct(data); toast.success('Added!'); }
      setModalOpen(false); fetchProducts();
    } catch (err) { toast.error('Failed'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete?')) return;
    try { await deleteProduct(id); toast.success('Deleted!'); fetchProducts(); } catch (err) { toast.error('Failed'); }
  };

  const handleSeedProducts = async () => {
    if (!confirm('This will upload 19 local images to Firebase Storage and add them as products. Continue?')) return;
    setSaving(true);
    const toastId = toast.loading('Seeding products... (0/19)');
    
    const seedData = [
      { f: 'red_heart_light.jpeg', n: 'Glowing Red Heart Light', c: 'arts-crafts', p: 499, d: 10, s: 50 },
      { f: 'bear_blue_plush_light.jpeg', n: 'Snuggle Blue Bear Night Light', c: 'dolls', p: 899, d: 15, s: 30 },
      { f: 'shinchan_yellow_hoodie.jpeg', n: 'Shinchan Yellow Hoodie Figure', c: 'action-figures', p: 699, d: 5, s: 40 },
      { f: 'bunny_round_light.jpeg', n: 'Round Bunny Night Light', c: 'dolls', p: 599, d: 20, s: 60 },
      { f: 'panda_scarf_light.jpeg', n: 'Winter Panda Night Light', c: 'dolls', p: 799, d: 0, s: 25 },
      { f: 'bunny_with_guitar_light.jpeg', n: 'Musical Bunny Night Light', c: 'dolls', p: 999, d: 10, s: 15 },
      { f: 'tom_jerry_keychain.jpeg', n: 'Tom & Jerry Keychains', c: 'action-figures', p: 299, d: 0, s: 100 },
      { f: 'bunny_blue_lollipop_light.jpeg', n: 'Bunny with Lollipop Light', c: 'dolls', p: 649, d: 5, s: 35 },
      { f: 'bunny_sleeping_light.jpeg', n: 'Sleeping Bunny Night Light', c: 'dolls', p: 699, d: 10, s: 45 },
      { f: 'panda_yellow_hat_light.jpeg', n: 'Panda with Yellow Hat Light', c: 'dolls', p: 749, d: 0, s: 20 },
      { f: 'panda_green_hat_light.jpeg', n: 'Panda with Green Hat Light', c: 'dolls', p: 749, d: 0, s: 20 },
      { f: 'cat_sleeping_plush.jpeg', n: 'Realistic Sleeping Cat Plush', c: 'dolls', p: 1299, d: 25, s: 10 },
      { f: 'shinchan_sleeping_toy.jpeg', n: 'Sleeping Shinchan Wind-up Toy', c: 'action-figures', p: 399, d: 0, s: 80 },
      { f: 'panda_holding_heart_light.jpeg', n: 'Lovable Panda with Heart Light', c: 'dolls', p: 849, d: 15, s: 30 },
      { f: 'bunny_white_light.jpeg', n: 'Classic White Bunny Night Light', c: 'dolls', p: 549, d: 5, s: 55 },
      { f: 'unicorn_light.jpeg', n: 'Magical Unicorn Night Light', c: 'dolls', p: 999, d: 20, s: 25 },
      { f: 'bunny_holding_guitar_light.jpeg', n: 'Bunny Holding Guitar Light', c: 'dolls', p: 949, d: 10, s: 20 },
      { f: 'panda_sleeping_light.jpeg', n: 'Sleeping Panda Night Light', c: 'dolls', p: 799, d: 0, s: 40 },
      { f: 'unicorn_sitting_light.jpeg', n: 'Sitting Unicorn Night Light', c: 'dolls', p: 899, d: 15, s: 35 }
    ];

    try {
      let count = 0;
      for (const item of seedData) {
        // Add to Firestore directly using the local path to skip Storage permission issues
        await addProduct({
          name: item.n,
          description: `A beautiful ${item.n.toLowerCase()} perfect for gifting or decorating your room.`,
          price: item.p,
          discount: item.d,
          stock: item.s,
          category: item.c,
          image: `/products/${item.f}`,
          featured: count < 4, // Make first 4 featured
          rating: 4 + Math.random(), // 4.0 to 5.0
          reviews: Math.floor(Math.random() * 50) + 10
        });
        
        count++;
        toast.loading(`Seeding products... (${count}/19)`, { id: toastId });
      }
      toast.success('19 Products seeded successfully!', { id: toastId });
      fetchProducts();
    } catch (err) {
      console.error(err);
      toast.error('Failed to seed products', { id: toastId });
    }
    setSaving(false);
  };

  const filtered = products.filter(p => p.name?.toLowerCase().includes(search.toLowerCase()));
  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="font-outfit font-extrabold text-2xl">Products 📦</h1><p className="text-dark-400 text-sm">{products.length} products</p></div>
        <div className="flex gap-2">
          <button onClick={handleSeedProducts} disabled={saving} className="btn-ghost border border-primary-200 text-primary-600 hover:bg-primary-50">
            <HiOutlineCloudUpload size={18} className="mr-1" /> Seed Local Images
          </button>
          <button onClick={openAdd} className="btn-primary"><HiOutlinePlus size={18} className="mr-1" /> Add Product</button>
        </div>
      </div>

      <div className="relative max-w-md">
        <HiOutlineSearch size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="input-field !pl-11" />
      </div>

      <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-sm border border-dark-100 dark:border-dark-700 overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-dark-100 dark:border-dark-700">
            <th className="text-left p-4 font-outfit font-semibold text-dark-500">Product</th>
            <th className="text-left p-4 font-outfit font-semibold text-dark-500 hidden sm:table-cell">Category</th>
            <th className="text-left p-4 font-outfit font-semibold text-dark-500">Price</th>
            <th className="text-left p-4 font-outfit font-semibold text-dark-500 hidden md:table-cell">Stock</th>
            <th className="text-right p-4 font-outfit font-semibold text-dark-500">Actions</th>
          </tr></thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.id} className="border-b border-dark-50 dark:border-dark-700/50 hover:bg-dark-50 dark:hover:bg-dark-700/30">
                <td className="p-4"><div className="flex items-center gap-3">
                  <img src={p.image || DEFAULT_PRODUCT_IMAGE} alt="" className="w-10 h-10 rounded-lg object-cover" />
                  <span className="font-medium truncate max-w-[180px]">{p.name}</span>
                </div></td>
                <td className="p-4 hidden sm:table-cell"><span className="badge-secondary text-xs">{p.category}</span></td>
                <td className="p-4 font-semibold">{formatCurrency(p.price)}</td>
                <td className="p-4 hidden md:table-cell"><span className={p.stock > 0 ? 'text-green-500' : 'text-red-500'}>{p.stock || 0}</span></td>
                <td className="p-4 text-right"><div className="flex justify-end gap-1">
                  <button onClick={() => openEdit(p)} className="p-2 rounded-lg hover:bg-blue-50 text-blue-500"><HiOutlinePencil size={16} /></button>
                  <button onClick={() => handleDelete(p.id)} className="p-2 rounded-lg hover:bg-red-50 text-red-500"><HiOutlineTrash size={16} /></button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="text-center text-dark-400 py-8">No products</p>}
      </div>

      <AnimatePresence>
        {modalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setModalOpen(false)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              onClick={e => e.stopPropagation()} className="bg-white dark:bg-dark-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-outfit font-bold text-xl">{editingId ? 'Edit' : 'Add'} Product</h3>
                <button onClick={() => setModalOpen(false)}><HiOutlineX size={20} /></button>
              </div>
              <div className="space-y-4">
                <input value={form.name} onChange={e => setForm(p=>({...p, name: e.target.value}))} placeholder="Name *" className="input-field" />
                <textarea value={form.description} onChange={e => setForm(p=>({...p, description: e.target.value}))} placeholder="Description" className="input-field" rows="2" />
                <div className="grid grid-cols-2 gap-4">
                  <input type="number" value={form.price} onChange={e => setForm(p=>({...p, price: e.target.value}))} placeholder="Price *" className="input-field" />
                  <input type="number" value={form.discount} onChange={e => setForm(p=>({...p, discount: e.target.value}))} placeholder="Discount %" className="input-field" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input type="number" value={form.stock} onChange={e => setForm(p=>({...p, stock: e.target.value}))} placeholder="Stock" className="input-field" />
                  <select value={form.category} onChange={e => setForm(p=>({...p, category: e.target.value}))} className="input-field">
                    {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="flex items-center gap-4">
                  {(imageFile || form.image) && <img src={imageFile ? URL.createObjectURL(imageFile) : form.image} className="w-14 h-14 rounded-xl object-cover" />}
                  <label className="flex items-center gap-2 px-4 py-2 rounded-xl border border-dashed border-dark-300 cursor-pointer hover:border-primary-500">
                    <HiOutlinePhotograph size={18} /><span className="text-sm">Upload</span>
                    <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} className="hidden" />
                  </label>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.featured} onChange={e => setForm(p=>({...p, featured: e.target.checked}))} className="rounded text-primary-500" />
                  <span className="text-sm">Featured</span>
                </label>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center">{saving ? 'Saving...' : 'Save'}</button>
                <button onClick={() => setModalOpen(false)} className="btn-ghost border flex-1">Cancel</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminProducts;
