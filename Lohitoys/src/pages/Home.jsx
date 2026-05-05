import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import HeroBanner from '../components/HeroBanner';
import ProductCard from '../components/ProductCard';
import CategoryCard from '../components/CategoryCard';
import SkeletonLoader from '../components/SkeletonLoader';
import ProductSelectionModal from '../components/ProductSelectionModal';
import SEO from '../components/SEO';
import { getFeaturedProducts, onFeaturedProductsSnapshot } from '../firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { CATEGORIES, STATS, TESTIMONIALS } from '../utils/constants';
import { HiOutlineArrowRight, HiStar, HiOutlineTruck, HiOutlineShieldCheck, HiOutlineRefresh, HiOutlineSupport, HiOutlineAdjustments } from 'react-icons/hi';
/* ---- Stagger container ---- */
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };
const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } } };

/* ---- Feature cards ---- */
const features = [
  { icon: HiOutlineTruck, title: 'Fast & Reliable Delivery', desc: 'Safe, quick, and delivery for all orders.', color: 'from-blue-400 to-blue-600' },
  { icon: HiOutlineShieldCheck, title: 'Secure Payment', desc: '100% safe checkout', color: 'from-green-400 to-green-600' },
  { icon: HiOutlineRefresh, title: 'Easy Returns', desc: '7-day return policy', color: 'from-orange-400 to-orange-600' },
  { icon: HiOutlineSupport, title: '24/7 Support', desc: 'Always here to help', color: 'from-purple-400 to-purple-600' },
];

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isManageFeaturedOpen, setIsManageFeaturedOpen] = useState(false);
  const { isAdmin } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (location.hash === '#categories') {
      setTimeout(() => {
        const element = document.getElementById('categories');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  }, [location]);

  useEffect(() => {
    const unsubscribe = onFeaturedProductsSnapshot((data) => {
      setFeaturedProducts(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="page-enter">
      <SEO 
        title="Home" 
        description="Welcome to Lohi Toys - Premium Toy Store for Kids. Discover amazing toys, games, and educational products for children of all ages." 
        schema={{
          "@context": "https://schema.org",
          "@type": "Organization",
          "name": "Lohi Toys",
          "url": "https://lohitoys-one.vercel.app",
          "logo": "https://lohitoys-one.vercel.app/favicon.svg",
          "contactPoint": {
            "@type": "ContactPoint",
            "telephone": "+91-XXXXXXXXXX",
            "contactType": "customer service"
          }
        }}
      />
      <HeroBanner />

      {/* ======== TRUST BAR ======== */}
      <section className="relative -mt-8 z-20">
        <div className="container-custom">
          <motion.div
            variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4"
          >
            {features.map((f, i) => (
              <motion.div key={i} variants={fadeUp}
                className="glass-card-hover flex items-center gap-3 p-4 md:p-5">
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center text-white shrink-0 shadow-lg`}>
                  <f.icon size={22} />
                </div>
                <div>
                  <p className="font-outfit font-bold text-sm text-black">{f.title}</p>
                  <p className="text-[11px] font-bold text-black mt-0.5">{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ======== CATEGORIES ======== */}
      <section id="categories" className="section relative overflow-hidden">
        {/* Simplified background decoration for better performance */}
        <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-b from-primary-50/50 to-transparent dark:from-primary-900/10 pointer-events-none" />

        <div className="container-custom relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="h-px w-8 bg-primary-400" />
              <span className="text-primary-500 font-outfit font-semibold text-sm uppercase tracking-[3px]">Categories</span>
              <div className="h-px w-8 bg-primary-400" />
            </div>
            <h2 className="section-title">Shop by Category 🎯</h2>
            <p className="section-subtitle">Discover the perfect toy from our curated categories</p>
          </motion.div>
          <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
            {CATEGORIES.map((cat, i) => (
              <motion.div key={cat.id} variants={fadeUp}>
                <CategoryCard category={cat} index={i} />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ======== FEATURED PRODUCTS ======== */}
      <section className="section relative">
        <div className="container-custom">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-12">
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <div className="flex items-center gap-3 mb-2">
                <div className="h-px w-6 bg-accent-400" />
                <span className="text-accent-600 dark:text-accent-400 font-outfit font-semibold text-sm uppercase tracking-[3px]">Trending</span>
              </div>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-outfit font-extrabold leading-tight">
                Featured Toys <span className="text-gradient">⭐</span>
              </h2>
              <p className="text-dark-500 dark:text-dark-400 mt-2 text-base">Handpicked favorites your kids will absolutely love</p>
            </motion.div>
            <div className="flex flex-col items-end gap-3">
              {isAdmin && (
                <button
                  onClick={() => setIsManageFeaturedOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-primary-100 text-primary-600 font-bold rounded-xl hover:bg-primary-200 transition-all text-sm"
                >
                  <HiOutlineAdjustments size={18} />
                  Manage Featured
                </button>
              )}
              <Link to="/shop" className="btn-outline !px-5 !py-2.5 text-sm hidden sm:flex items-center group">
                View All <HiOutlineArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {loading ? <SkeletonLoader type="card" count={8} /> :
              featuredProducts.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>

          {!loading && featuredProducts.length === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="text-center py-20 glass-card max-w-md mx-auto">
              <motion.span animate={{ y: [0, -10, 0] }} transition={{ duration: 2, repeat: Infinity }} className="text-6xl block mb-4">🎮</motion.span>
              <h3 className="font-outfit font-bold text-xl mb-2">Products Coming Soon!</h3>
              <p className="text-dark-400 text-sm">Add products from the admin panel to see them here.</p>
              <Link to="/admin/products" className="btn-primary mt-6 text-sm">Go to Admin</Link>
            </motion.div>
          )}

          <div className="sm:hidden text-center mt-10">
            <Link to="/shop" className="btn-primary">View All Products</Link>
          </div>
        </div>

        <ProductSelectionModal 
          isOpen={isManageFeaturedOpen}
          onClose={() => {
            setIsManageFeaturedOpen(false);
            fetchProducts(); // Refresh featured list
          }}
          field="featured"
          title="Select Featured Products"
        />
      </section>

      {/* ======== STATS ======== */}
      <section className="py-12 relative overflow-hidden bg-gradient-to-r from-primary-600 via-purple-600 to-secondary-600">
        <div className="container-custom relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {STATS.map((stat, i) => (
              <div key={i} className="text-center p-4">
                <span className="text-3xl block mb-2">{stat.icon}</span>
                <p className="font-outfit font-black text-3xl md:text-4xl text-white tracking-tight">
                  {stat.value.toLocaleString()}{stat.suffix}
                </p>
                <p className="text-white/80 text-xs mt-1 font-bold uppercase tracking-wider">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ======== PROMO BANNER ======== */}
      <section className="section">
        <div className="container-custom">
          <div className="relative rounded-3xl overflow-hidden shadow-2xl">
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-primary-500 to-accent-400" />
            <div className="absolute inset-0 opacity-5"
              style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '24px 24px' }} />

            <div className="relative p-8 md:p-14 lg:p-16 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="max-w-lg">
                <motion.span
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-white text-sm font-medium mb-5"
                >
                  ✨ Special Offer
                </motion.span>
                <h2 className="font-outfit font-black text-3xl md:text-4xl lg:text-5xl text-white mb-4 leading-tight">
                  Get 30% Offer Toys
                </h2>
                <p className="text-white/70 mb-8 text-base leading-relaxed">
                  Explore our premium collection and find the perfect toy. This offer won't last forever!
                </p>
                <Link to="/offers" className="btn-white group">
                  View All Offers <HiOutlineArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* ======== TESTIMONIALS ======== */}
      <section className="section bg-gradient-to-b from-dark-50 to-white dark:from-dark-900 dark:to-dark-900/50 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 divider-gradient" />

        <div className="container-custom relative">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="h-px w-8 bg-accent-400" />
              <span className="text-accent-600 dark:text-accent-400 font-outfit font-semibold text-sm uppercase tracking-[3px]">Reviews</span>
              <div className="h-px w-8 bg-accent-400" />
            </div>
            <h2 className="section-title">What Parents Say 💬</h2>
            <p className="section-subtitle">Trusted by hundred of happy families across India</p>
          </motion.div>

          <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {TESTIMONIALS.map((t) => (
              <motion.div key={t.id} variants={fadeUp}
                className="glass-card-hover p-6 relative">
                {/* Quote mark */}
                <span className="absolute -top-2 -left-1 text-5xl text-primary-200 dark:text-primary-800/30 font-serif leading-none">"</span>

                <div className="flex items-center gap-0.5 mb-4">
                  {[1,2,3,4,5].map(s => (
                    <HiStar key={s} size={15} className={s <= t.rating ? 'text-accent-500' : 'text-dark-200 dark:text-dark-600'} />
                  ))}
                </div>
                <p className="text-dark-600 dark:text-dark-300 text-sm leading-relaxed mb-5 italic">"{t.text}"</p>
                <div className="flex items-center gap-3 pt-4 border-t border-dark-100 dark:border-dark-700/50">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center text-white text-lg">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-outfit font-bold text-sm text-dark-700 dark:text-dark-200">{t.name}</p>
                    <p className="text-[11px] text-dark-400">Verified Buyer ✓</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ======== CTA ======== */}
      <section className="section relative overflow-hidden bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-dark-800 dark:to-dark-900">
        <div className="container-custom relative text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <motion.span
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-5xl md:text-6xl block mb-5"
            >
              🎉
            </motion.span>
            <h2 className="section-title">Ready to Make Playtime Special?</h2>
            <p className="section-subtitle">Browse our entire collection and find the perfect toy for your little one.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/shop" className="btn-primary text-base px-10 py-4">
                Explore All Toys <HiOutlineArrowRight size={18} />
              </Link>
              <Link to="/contact" className="btn-outline text-base px-10 py-4">
                Contact Us
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;
