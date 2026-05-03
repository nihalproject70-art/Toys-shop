export const CATEGORIES = [
  { id: 'action-figures', name: 'Action Figures', icon: '🦸', color: 'from-primary-400 to-primary-600' },
  { id: 'building-blocks', name: 'Building Blocks', icon: '🧱', color: 'from-secondary-400 to-secondary-600' },
  { id: 'dolls', name: 'Dolls & Plush', icon: '🧸', color: 'from-pink-400 to-pink-600' },
  { id: 'educational', name: 'Educational', icon: '📚', color: 'from-blue-400 to-blue-600' },
  { id: 'outdoor', name: 'Outdoor Play', icon: '⚽', color: 'from-green-400 to-green-600' },
  { id: 'puzzles', name: 'Puzzles & Games', icon: '🧩', color: 'from-purple-400 to-purple-600' },
  { id: 'rc-vehicles', name: 'RC Vehicles', icon: '🚗', color: 'from-orange-400 to-orange-600' },
  { id: 'arts-crafts', name: 'Arts & Crafts', icon: '🎨', color: 'from-accent-400 to-accent-600' },
];

export const ORDER_STATUSES = {
  'Pending Payment Verification': { label: 'Awaiting Payment', color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300' },
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' },
  confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' },
  processing: { label: 'Processing', color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300' },
  shipped: { label: 'Shipped', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' },
};

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'name-desc', label: 'Name: Z to A' },
  { value: 'rating', label: 'Highest Rated' },
];

export const PRICE_RANGES = [
  { value: 'all', label: 'All Prices' },
  { value: '0-500', label: 'Under ₹500' },
  { value: '500-1000', label: '₹500 - ₹1,000' },
  { value: '1000-2000', label: '₹1,000 - ₹2,000' },
  { value: '2000-5000', label: '₹2,000 - ₹5,000' },
  { value: '5000+', label: 'Above ₹5,000' },
];

export const DEFAULT_PRODUCT_IMAGE = 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=400&h=400&fit=crop';

export const HERO_SLIDES = [
  {
    id: 1,
    title: 'Discover Magical Toys',
    subtitle: 'Where imagination meets play! Explore our premium collection of toys for every age.',
    cta: 'Shop Now',
    gradient: 'from-primary-600 via-purple-600 to-indigo-600',
    emoji: '🎪',
  },
  {
    id: 2,
    title: 'New Arrivals Are Here!',
    subtitle: 'Check out the latest toys, games, and educational kits that kids absolutely love.',
    cta: 'Explore New',
    gradient: 'from-secondary-600 via-blue-600 to-purple-600',
    emoji: '🚀',
  },
  {
    id: 3,
    title: 'Special Offers Today',
    subtitle: 'Up to 50% off on selected toys. Limited time deals you don\'t want to miss!',
    cta: 'View Deals',
    gradient: 'from-pink-600 via-primary-600 to-orange-600',
    emoji: '🎁',
  },
];

export const TESTIMONIALS = [
  {
    id: 1,
    name: 'Priya Sharma',
    avatar: '👩',
    rating: 5,
    text: 'Lohi Toys has the best selection of toys! My kids love everything we\'ve ordered. Fast delivery too!',
  },
  {
    id: 2,
    name: 'Rahul Patel',
    avatar: '👨',
    rating: 5,
    text: 'Amazing quality educational toys. My daughter learned so much from the science kits. Highly recommended!',
  },
  {
    id: 3,
    name: 'Anita Desai',
    avatar: '👩',
    rating: 4,
    text: 'Great prices and the packaging was perfect. The building blocks set was exactly as described.',
  },
  {
    id: 4,
    name: 'Vikram Singh',
    avatar: '👨',
    rating: 5,
    text: 'Customer service is excellent! They helped me choose the perfect birthday gift for my son.',
  },
];

export const STATS = [
  { label: 'Happy Customers', value: 1000, suffix: '+', icon: '😊' },
  { label: 'Products', value: 150, suffix: '+', icon: '🎮' },
  { label: 'Categories', value: 8, suffix: '', icon: '📦' },
  { label: 'Years Trusted', value: 5, suffix: '+', icon: '⭐' },
];

export const FOOTER_LINKS = {
  shop: [
    { name: 'All Products', path: '/shop' },
    { name: 'New Arrivals', path: '/shop?sort=newest' },
    { name: 'Best Sellers', path: '/shop?sort=rating' },
    { name: 'Special Offers', path: '/shop?discount=true' },
  ],
  support: [
    { name: 'Contact Us', path: '/contact' },
    { name: 'About Us', path: '/about' },
    { name: 'FAQs', path: '/contact' },
    { name: 'Shipping Info', path: '/about' },
  ],
  account: [
    { name: 'My Account', path: '/dashboard' },
    { name: 'My Orders', path: '/orders' },
    { name: 'Wishlist', path: '/wishlist' },
    { name: 'Cart', path: '/cart' },
  ],
};

export const CONTACT_INFO = {
  address: 'LOHI TOYS, 16, Rayappa Gownder Street, Rathinapuri, Coimbatore - 641027',
  phone: '+91 63821 03727',
  email: 'dharshlohith@gmail.com',
  hours: 'Mon - Sat: 9:00 AM - 10:00 PM',
};
