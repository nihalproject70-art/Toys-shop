import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getAnalytics, getProducts, updateProduct } from '../../firebase/firestore';
import { formatCurrency } from '../../utils/formatters';
import { ORDER_STATUSES } from '../../utils/constants';
import LoadingSpinner from '../../components/LoadingSpinner';
import { HiOutlineCube, HiOutlineShoppingCart, HiOutlineUsers, HiOutlineCash, HiOutlinePhotograph } from 'react-icons/hi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from 'recharts';
import toast from 'react-hot-toast';

// Map product names → correct local image paths
const IMAGE_MAP = {
  'Glowing Red Heart Light':          '/products/red_heart_light.jpeg',
  'Snuggle Blue Bear Night Light':    '/products/bear_blue_plush_light.jpeg',
  'Shinchan Yellow Hoodie Figure':    '/products/shinchan_yellow_hoodie.jpeg',
  'Round Bunny Night Light':          '/products/bunny_round_light.jpeg',
  'Winter Panda Night Light':         '/products/panda_scarf_light.jpeg',
  'Musical Bunny Night Light':        '/products/bunny_with_guitar_light.jpeg',
  'Tom & Jerry Keychains':            '/products/tom_jerry_keychain.jpeg',
  'Bunny with Lollipop Light':        '/products/bunny_blue_lollipop_light.jpeg',
  'Sleeping Bunny Night Light':       '/products/bunny_sleeping_light.jpeg',
  'Panda with Yellow Hat Light':      '/products/panda_yellow_hat_light.jpeg',
  'Panda with Green Hat Light':       '/products/panda_green_hat_light.jpeg',
  'Realistic Sleeping Cat Plush':     '/products/cat_sleeping_plush.jpeg',
  'Sleeping Shinchan Wind-up Toy':    '/products/shinchan_sleeping_toy.jpeg',
  'Lovable Panda with Heart Light':   '/products/panda_holding_heart_light.jpeg',
  'Classic White Bunny Night Light':  '/products/bunny_white_light.jpeg',
  'Magical Unicorn Night Light':      '/products/unicorn_light.jpeg',
  'Bunny Holding Guitar Light':       '/products/bunny_holding_guitar_light.jpeg',
  'Sleeping Panda Night Light':       '/products/panda_sleeping_light.jpeg',
  'Sitting Unicorn Night Light':      '/products/unicorn_sitting_light.jpeg',
};

const COLORS = ['#FF6B6B', '#4ECDC4', '#A855F7', '#FFE66D', '#3B82F6', '#EF4444'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fixingImages, setFixingImages] = useState(false);

  const handleFixImageURLs = async () => {
    setFixingImages(true);
    const toastId = toast.loading('Fetching products from Firestore...');
    try {
      const products = await getProducts();
      let updated = 0;
      let skipped = 0;
      for (const product of products) {
        const correctImage = IMAGE_MAP[product.name];
        if (correctImage && product.image !== correctImage) {
          await updateProduct(product.id, { image: correctImage });
          updated++;
        } else {
          skipped++;
        }
      }
      toast.success(
        `✅ Done! Updated ${updated} product image URLs. (${skipped} already correct)`,
        { id: toastId, duration: 6000 }
      );
    } catch (err) {
      console.error(err);
      toast.error('Failed to update image URLs. Check Firebase rules.', { id: toastId, duration: 6000 });
    }
    setFixingImages(false);
  };

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getAnalytics();
        setAnalytics(data);
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    fetch();
  }, []);

  if (loading) return <LoadingSpinner />;

  const stats = [
    { icon: HiOutlineCash, label: 'Total Revenue', value: formatCurrency(analytics?.totalRevenue || 0), color: 'from-green-400 to-green-600', glow: 'shadow-green-500/20' },
    { icon: HiOutlineShoppingCart, label: 'Total Orders', value: analytics?.totalOrders || 0, color: 'from-blue-400 to-blue-600', glow: 'shadow-blue-500/20' },
    { icon: HiOutlineCube, label: 'Total Products', value: analytics?.totalProducts || 0, color: 'from-purple-400 to-purple-600', glow: 'shadow-purple-500/20' },
    { icon: HiOutlineUsers, label: 'Total Users', value: analytics?.totalUsers || 0, color: 'from-primary-400 to-primary-600', glow: 'shadow-primary-500/20' },
  ];

  // Process data for charts
  const statusCounts = {};
  const monthlyDataMap = {};
  const productSales = {};
  
  (analytics?.orders || []).forEach(order => {
    statusCounts[order.status] = (statusCounts[order.status] || 0) + 1;
    
    const date = order.createdAt?.toDate ? order.createdAt.toDate() : new Date(order.createdAt);
    const month = date.toLocaleString('default', { month: 'short' });
    
    if (!monthlyDataMap[month]) monthlyDataMap[month] = { name: month, revenue: 0, orders: 0 };
    monthlyDataMap[month].revenue += order.total || 0;
    monthlyDataMap[month].orders += 1;

    (order.items || []).forEach(item => {
      productSales[item.name] = (productSales[item.name] || 0) + (item.quantity || 1);
    });
  });

  const userGrowthMap = {};
  (analytics?.users || []).forEach(user => {
    const date = user.createdAt?.toDate ? user.createdAt.toDate() : new Date(user.createdAt);
    const month = date.toLocaleString('default', { month: 'short' });
    userGrowthMap[month] = (userGrowthMap[month] || 0) + 1;
  });

  const pieData = Object.entries(statusCounts).map(([name, value]) => ({ name: ORDER_STATUSES[name]?.label || name, value }));
  
  // Sort monthly data chronologically
  const sortedMonths = Object.values(monthlyDataMap).sort((a, b) => MONTHS.indexOf(a.name) - MONTHS.indexOf(b.name));
  const barData = sortedMonths.length > 0 ? sortedMonths : [{ name: 'No Data', revenue: 0, orders: 0 }];

  // Top Products
  const topProductsData = Object.entries(productSales)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, sales]) => ({ name: name.length > 12 ? name.substring(0, 12) + '...' : name, sales }));

  // User Growth (Cumulative)
  let cumulativeUsers = 0;
  const userGrowthData = MONTHS.slice(0, new Date().getMonth() + 1).map(month => {
    cumulativeUsers += userGrowthMap[month] || 0;
    return { name: month, users: cumulativeUsers };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-outfit font-extrabold text-2xl md:text-3xl">Dashboard 📊</h1>
          <p className="text-dark-400 text-sm mt-1">Welcome to your admin dashboard</p>
        </div>
        {/* Fix Image URLs utility */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleFixImageURLs}
          disabled={fixingImages}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500
            text-white text-sm font-bold shadow-lg shadow-purple-500/20
            hover:from-purple-600 hover:to-indigo-600
            disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200"
        >
          <HiOutlinePhotograph size={18} />
          {fixingImages ? 'Updating Images...' : 'Fix Product Image URLs'}
        </motion.button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className={`bg-white dark:bg-dark-800 rounded-2xl p-6 shadow-lg ${s.glow} border border-dark-100 dark:border-dark-700`}>
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center text-white mb-4`}>
              <s.icon size={24} />
            </div>
            <p className="text-sm text-dark-400">{s.label}</p>
            <p className="font-outfit font-extrabold text-2xl mt-1">{s.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Revenue Chart */}
        <div className="bg-white dark:bg-dark-800 rounded-2xl p-6 shadow-sm border border-dark-100 dark:border-dark-700">
          <h3 className="font-outfit font-bold text-lg mb-4">Monthly Sales</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="name" fontSize={12} axisLine={false} tickLine={false} />
              <YAxis fontSize={12} axisLine={false} tickLine={false} tickFormatter={(value) => `₹${value}`} />
              <Tooltip formatter={(v) => formatCurrency(v)} cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
              <Bar dataKey="revenue" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Order Status Pie */}
        <div className="bg-white dark:bg-dark-800 rounded-2xl p-6 shadow-sm border border-dark-100 dark:border-dark-700">
          <h3 className="font-outfit font-bold text-lg mb-4">Orders Overview</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" label={({ name, value }) => `${name} (${value})`} fontSize={11}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-dark-400 text-center py-16">No orders yet</p>}
        </div>

        {/* Top Selling Products */}
        <div className="bg-white dark:bg-dark-800 rounded-2xl p-6 shadow-sm border border-dark-100 dark:border-dark-700">
          <h3 className="font-outfit font-bold text-lg mb-4">Top Selling Products</h3>
          {topProductsData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={topProductsData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" fontSize={12} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" fontSize={11} axisLine={false} tickLine={false} width={100} />
                <Tooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
                <Bar dataKey="sales" fill="#A855F7" radius={[0, 4, 4, 0]} barSize={20}>
                  {topProductsData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-dark-400 text-center py-16">No sales yet</p>}
        </div>

        {/* User Growth Trend */}
        <div className="bg-white dark:bg-dark-800 rounded-2xl p-6 shadow-sm border border-dark-100 dark:border-dark-700">
          <h3 className="font-outfit font-bold text-lg mb-4">User Growth</h3>
          {userGrowthData.some(d => d.users > 0) ? (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={userGrowthData}>
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4ECDC4" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4ECDC4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" fontSize={12} axisLine={false} tickLine={false} />
                <YAxis fontSize={12} axisLine={false} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="users" stroke="#4ECDC4" strokeWidth={3} fillOpacity={1} fill="url(#colorUsers)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : <p className="text-dark-400 text-center py-16">No user data yet</p>}
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
