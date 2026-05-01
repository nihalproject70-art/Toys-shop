import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import HeroBanner from '../components/HeroBanner';
import ProductCard from '../components/ProductCard';
import CategoryCard from '../components/CategoryCard';
import SkeletonLoader from '../components/SkeletonLoader';
import { getProducts, addProduct } from '../firebase/firestore';
import { CATEGORIES, STATS, TESTIMONIALS } from '../utils/constants';
import { HiOutlineArrowRight, HiStar, HiOutlineTruck, HiOutlineShieldCheck, HiOutlineRefresh, HiOutlineSupport, HiDatabase } from 'react-icons/hi';
import toast from 'react-hot-toast';

/* ---- Animated Counter ---- */
const AnimatedCounter = ({ target, suffix = '' }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const dur = 2200;
    const step = target / (dur / 16);
    const t = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(t); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(t);
  }, [inView, target]);
  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
};

/* ---- Stagger container ---- */
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };
const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } } };

/* ---- Feature cards ---- */
const features = [
  { icon: HiOutlineTruck, title: 'Free Shipping', desc: 'On orders above ₹499', color: 'from-blue-400 to-blue-600' },
  { icon: HiOutlineShieldCheck, title: 'Secure Payment', desc: '100% safe checkout', color: 'from-green-400 to-green-600' },
  { icon: HiOutlineRefresh, title: 'Easy Returns', desc: '7-day return policy', color: 'from-orange-400 to-orange-600' },
  { icon: HiOutlineSupport, title: '24/7 Support', desc: 'Always here to help', color: 'from-purple-400 to-purple-600' },
];

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const handleQuickSeed = async () => {
    setSeeding(true);
    const toastId = toast.loading('Initializing database... Do not close window.');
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
      for (let i = 0; i < seedData.length; i++) {
        const item = seedData[i];
        await addProduct({
          name: item.n, description: `A beautiful ${item.n.toLowerCase()} perfect for gifting.`,
          price: item.p, discount: item.d, stock: item.s, category: item.c, image: `/products/${item.f}`,
          featured: i < 4, rating: 4.5, reviews: 25
        });
      }
      toast.success('SUCCESS! All 19 products are now in your Firebase Database!', { id: toastId, duration: 8000 });
      window.location.reload();
    } catch (err) {
      toast.error('FAILED! Permission Denied. Please set your Firebase Rules to: allow read, write: if true;', { id: toastId, duration: 10000 });
      console.error(err);
    }
    setSeeding(false);
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try { setFeaturedProducts(await getProducts({ limit: 8 })); } catch (err) { console.error(err); }
      setLoading(false);
    };
    fetchProducts();
  }, []);

  return (
    <div className="page-enter">
      
      {/* TEMP: One-Click Database Seeding Button */}
      <div className="bg-gradient-to-r from-red-500 to-orange-500 p-6 text-center shadow-xl relative z-50">
        <h2 className="text-white font-outfit font-black text-2xl mb-2 flex items-center justify-center gap-2">
          <HiDatabase /> DATABASE INITIALIZATION <HiDatabase />
        </h2>
        <p className="text-white/90 text-sm mb-4">Click the button below to instantly populate your Firebase Database with all 19 products.</p>
        <button 
          onClick={handleQuickSeed}
          disabled={seeding}
          className="bg-white text-red-600 font-bold px-8 py-4 rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all"
        >
          {seeding ? 'UPLOADING...' : 'CLICK HERE TO ADD 19 PRODUCTS'}
        </button>
      </div>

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
                  <p className="font-outfit font-bold text-sm text-dark-800 dark:text-dark-100">{f.title}</p>
                  <p className="text-[11px] text-dark-400 mt-0.5">{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ======== CATEGORIES ======== */}
      <section className="section gradient-mesh-strong relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-20 -right-40 w-80 h-80 rounded-full bg-primary-200/20 dark:bg-primary-900/10 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-secondary-200/20 dark:bg-secondary-900/10 blur-3xl" />

        <div className="container-custom relative">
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
            <Link to="/shop" className="btn-outline !px-5 !py-2.5 text-sm hidden sm:flex items-center group">
              View All <HiOutlineArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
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
      </section>

      {/* ======== STATS ======== */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-500 via-purple-500 to-secondary-500" />
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />

        <div className="container-custom relative z-10">
          <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {STATS.map((stat, i) => (
              <motion.div key={i} variants={fadeUp}
                className="text-center p-6 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10">
                <span className="text-4xl md:text-5xl block mb-3">{stat.icon}</span>
                <p className="font-outfit font-black text-4xl md:text-5xl text-white tracking-tight">
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-white/60 text-sm mt-2 font-medium">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ======== PROMO BANNER ======== */}
      <section className="section">
        <div className="container-custom">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden">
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
                  Get 30% Off on<br />Educational Toys!
                </h2>
                <p className="text-white/70 mb-8 text-base leading-relaxed">
                  Make learning fun with our premium educational toys and kits. This offer won't last forever!
                </p>
                <Link to="/shop?category=educational" className="btn-white group">
                  Shop Now <HiOutlineArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              {/* Promo decoration */}
              <motion.div
                animate={{ rotate: [0, 5, -5, 0], y: [0, -10, 0] }}
                transition={{ duration: 6, repeat: Infinity }}
                className="text-[120px] md:text-[160px] opacity-40 leading-none"
              >
                📚
              </motion.div>
            </div>
          </motion.div>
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
            <p className="section-subtitle">Trusted by thousands of happy families across India</p>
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
      <section className="section relative overflow-hidden">
        <div className="absolute inset-0 gradient-mesh-strong" />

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
