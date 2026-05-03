import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import ProductCard from '../components/ProductCard';
import SkeletonLoader from '../components/SkeletonLoader';
import SEO from '../components/SEO';
import EmptyState from '../components/EmptyState';
import { getProducts, onProductsSnapshot } from '../firebase/firestore';
import { CATEGORIES, SORT_OPTIONS, PRICE_RANGES } from '../utils/constants';
import { useDebounce } from '../hooks/useDebounce';
import { HiOutlineSearch, HiOutlineFilter, HiOutlineX, HiOutlineViewGrid, HiOutlineViewList } from 'react-icons/hi';

const Shop = () => {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [sortBy, setSortBy] = useState('newest');
  const [priceRange, setPriceRange] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [gridView, setGridView] = useState(true);

  const debouncedSearch = useDebounce(search, 300);

  // Sync state with URL params
  useEffect(() => {
    const catParam = searchParams.get('category');
    if (catParam) setCategory(catParam);
    
    const searchParam = searchParams.get('search');
    if (searchParam) setSearch(searchParam);
  }, [searchParams]);

  useEffect(() => {
    // Use real-time listener for faster loading (hits cache first)
    const unsubscribe = onProductsSnapshot((data) => {
      setProducts(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let result = [...products];
    if (category !== 'all') result = result.filter(p => p.category === category);
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      result = result.filter(p => p.name?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q));
    }
    if (priceRange !== 'all') {
      const [min, max] = priceRange.includes('+') ? [parseInt(priceRange), Infinity] : priceRange.split('-').map(Number);
      result = result.filter(p => p.price >= min && p.price <= max);
    }
    switch (sortBy) {
      case 'price-low': result.sort((a, b) => a.price - b.price); break;
      case 'price-high': result.sort((a, b) => b.price - a.price); break;
      case 'name-asc': result.sort((a, b) => (a.name || '').localeCompare(b.name || '')); break;
      case 'name-desc': result.sort((a, b) => (b.name || '').localeCompare(a.name || '')); break;
      case 'rating': result.sort((a, b) => (b.rating || 0) - (a.rating || 0)); break;
      default: break;
    }
    setFiltered(result);
  }, [products, category, debouncedSearch, sortBy, priceRange]);

  const clearFilters = () => { setSearch(''); setCategory('all'); setSortBy('newest'); setPriceRange('all'); };

  return (
    <div className="page-enter gradient-mesh min-h-screen">
      <SEO 
        title={category === 'all' ? 'Shop All Toys' : `${CATEGORIES.find(c => c.id === category)?.name || 'Toys'} for Kids`} 
        description={category === 'all' 
          ? 'Browse our extensive collection of premium toys, games, and educational products.' 
          : `Shop the best ${CATEGORIES.find(c => c.id === category)?.name.toLowerCase()} for kids online at Lohi Toys.`}
        keywords={category === 'all' ? 'all toys, shop toys' : `${category}, kids ${category}, buy ${category}`}
      />
      {/* Header */}
      <div className="bg-gradient-to-r from-secondary-400 via-secondary-500 to-secondary-600 py-12">
        <div className="container-custom text-center">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="font-outfit font-extrabold text-4xl text-white mb-2">
            {category === 'all' ? 'Shop All Toys 🛍️' : `Shop ${CATEGORIES.find(c => c.id === category)?.name || 'Toys'} 🛍️`}
          </motion.h1>
          <p className="text-white/80">
            {category === 'all' 
              ? 'Discover amazing toys for every age and interest' 
              : `Explore our collection of ${CATEGORIES.find(c => c.id === category)?.name.toLowerCase() || 'toys'}`}
          </p>
        </div>
      </div>

      <div className="container-custom py-8">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <HiOutlineSearch size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search toys..." className="input-field !pl-12" autoComplete="off" />
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowFilters(!showFilters)}
              className="btn-ghost border border-dark-200 dark:border-dark-600 flex items-center gap-2">
              <HiOutlineFilter size={18} /> Filters
            </button>
            <button onClick={() => setGridView(!gridView)} className="btn-ghost border border-dark-200 dark:border-dark-600">
              {gridView ? <HiOutlineViewList size={18} /> : <HiOutlineViewGrid size={18} />}
            </button>
          </div>
        </div>

        {/* Filters */}
        {showFilters && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="glass-card p-6 mb-6 overflow-hidden">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-2 block">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field">
                  <option value="all">All Categories</option>
                  {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-2 block">Price Range</label>
                <select value={priceRange} onChange={(e) => setPriceRange(e.target.value)} className="input-field">
                  {PRICE_RANGES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-2 block">Sort By</label>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="input-field">
                  {SORT_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
            </div>
            <button onClick={clearFilters} className="mt-4 text-sm text-primary-500 hover:text-primary-600 flex items-center gap-1">
              <HiOutlineX size={14} /> Clear All Filters
            </button>
          </motion.div>
        )}

        {/* Results */}
        <p className="text-sm text-dark-400 mb-4">{filtered.length} product{filtered.length !== 1 ? 's' : ''} found</p>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            <SkeletonLoader type="card" count={8} />
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState icon="🔍" title="No Products Found" message="Try adjusting your filters or search terms" actionText="Clear Filters" actionLink="/shop" />
        ) : (
          <div className={gridView ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6' : 'space-y-4'}>
            {filtered.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        )}
      </div>
    </div>
  );
};

export default Shop;
