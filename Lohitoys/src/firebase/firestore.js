import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  onSnapshot,
  setDoc,
  increment,
} from 'firebase/firestore';
import { db } from './config';

const LOCAL_PRODUCTS = [
  { id: 'p1', name: 'Glowing Red Heart Light', description: 'A beautiful glowing red heart light perfect for gifting or decorating your room.', category: 'arts-crafts', price: 499, discount: 10, stock: 50, image: '/products/red_heart_light.jpeg', featured: true, rating: 4.8, reviews: 34 },
  { id: 'p2', name: 'Snuggle Blue Bear Night Light', description: 'A beautiful snuggle blue bear night light perfect for gifting or decorating your room.', category: 'dolls', price: 899, discount: 15, stock: 30, image: '/products/bear_blue_plush_light.jpeg', featured: true, rating: 4.5, reviews: 21 },
  { id: 'p3', name: 'Shinchan Yellow Hoodie Figure', description: 'A beautiful shinchan yellow hoodie figure perfect for gifting or decorating your room.', category: 'action-figures', price: 699, discount: 5, stock: 40, image: '/products/shinchan_yellow_hoodie.jpeg', featured: true, rating: 4.9, reviews: 45 },
  { id: 'p4', name: 'Round Bunny Night Light', description: 'A beautiful round bunny night light perfect for gifting or decorating your room.', category: 'dolls', price: 599, discount: 20, stock: 60, image: '/products/bunny_round_light.jpeg', featured: true, rating: 4.2, reviews: 15 },
  { id: 'p5', name: 'Winter Panda Night Light', description: 'A beautiful winter panda night light perfect for gifting or decorating your room.', category: 'dolls', price: 799, discount: 0, stock: 25, image: '/products/panda_scarf_light.jpeg', featured: false, rating: 4.6, reviews: 28 },
  { id: 'p6', name: 'Musical Bunny Night Light', description: 'A beautiful musical bunny night light perfect for gifting or decorating your room.', category: 'dolls', price: 999, discount: 10, stock: 15, image: '/products/bunny_with_guitar_light.jpeg', featured: false, rating: 4.7, reviews: 32 },
  { id: 'p7', name: 'Tom & Jerry Keychains', description: 'A beautiful tom & jerry keychains perfect for gifting or decorating your room.', category: 'action-figures', price: 299, discount: 0, stock: 100, image: '/products/tom_jerry_keychain.jpeg', featured: false, rating: 4.4, reviews: 19 },
  { id: 'p8', name: 'Bunny with Lollipop Light', description: 'A beautiful bunny with lollipop light perfect for gifting or decorating your room.', category: 'dolls', price: 649, discount: 5, stock: 35, image: '/products/bunny_blue_lollipop_light.jpeg', featured: false, rating: 4.8, reviews: 41 },
  { id: 'p9', name: 'Sleeping Bunny Night Light', description: 'A beautiful sleeping bunny night light perfect for gifting or decorating your room.', category: 'dolls', price: 699, discount: 10, stock: 45, image: '/products/bunny_sleeping_light.jpeg', featured: false, rating: 4.3, reviews: 22 },
  { id: 'p10', name: 'Panda with Yellow Hat Light', description: 'A beautiful panda with yellow hat light perfect for gifting or decorating your room.', category: 'dolls', price: 749, discount: 0, stock: 20, image: '/products/panda_yellow_hat_light.jpeg', featured: false, rating: 4.5, reviews: 27 },
  { id: 'p11', name: 'Panda with Green Hat Light', description: 'A beautiful panda with green hat light perfect for gifting or decorating your room.', category: 'dolls', price: 749, discount: 0, stock: 20, image: '/products/panda_green_hat_light.jpeg', featured: false, rating: 4.1, reviews: 12 },
  { id: 'p12', name: 'Realistic Sleeping Cat Plush', description: 'A beautiful realistic sleeping cat plush perfect for gifting or decorating your room.', category: 'dolls', price: 1299, discount: 25, stock: 10, image: '/products/cat_sleeping_plush.jpeg', featured: false, rating: 4.9, reviews: 55 },
  { id: 'p13', name: 'Sleeping Shinchan Wind-up Toy', description: 'A beautiful sleeping shinchan wind-up toy perfect for gifting or decorating your room.', category: 'action-figures', price: 399, discount: 0, stock: 80, image: '/products/shinchan_sleeping_toy.jpeg', featured: false, rating: 4.4, reviews: 33 },
  { id: 'p14', name: 'Lovable Panda with Heart Light', description: 'A beautiful lovable panda with heart light perfect for gifting or decorating your room.', category: 'dolls', price: 849, discount: 15, stock: 30, image: '/products/panda_holding_heart_light.jpeg', featured: false, rating: 4.8, reviews: 48 },
  { id: 'p15', name: 'Classic White Bunny Night Light', description: 'A beautiful classic white bunny night light perfect for gifting or decorating your room.', category: 'dolls', price: 549, discount: 5, stock: 55, image: '/products/bunny_white_light.jpeg', featured: false, rating: 4.3, reviews: 18 },
  { id: 'p16', name: 'Magical Unicorn Night Light', description: 'A beautiful magical unicorn night light perfect for gifting or decorating your room.', category: 'dolls', price: 999, discount: 20, stock: 25, image: '/products/unicorn_light.jpeg', featured: false, rating: 4.7, reviews: 39 },
  { id: 'p17', name: 'Bunny Holding Guitar Light', description: 'A beautiful bunny holding guitar light perfect for gifting or decorating your room.', category: 'dolls', price: 949, discount: 10, stock: 20, image: '/products/bunny_holding_guitar_light.jpeg', featured: false, rating: 4.6, reviews: 25 },
  { id: 'p18', name: 'Sleeping Panda Night Light', description: 'A beautiful sleeping panda night light perfect for gifting or decorating your room.', category: 'dolls', price: 799, discount: 0, stock: 40, image: '/products/panda_sleeping_light.jpeg', featured: false, rating: 4.5, reviews: 31 },
  { id: 'p19', name: 'Sitting Unicorn Night Light', description: 'A beautiful sitting unicorn night light perfect for gifting or decorating your room.', category: 'dolls', price: 899, discount: 15, stock: 35, image: '/products/unicorn_sitting_light.jpeg', featured: false, rating: 4.4, reviews: 20 }
];

// =================== PRODUCTS ===================
export const getProducts = async (filters = {}) => {
  try {
    // Prevent long network timeouts if Firebase is not configured
    if (db.app.options.apiKey === "YOUR_API_KEY" || !db.app.options.apiKey) {
      throw new Error("Bypass Firebase - using placeholder credentials");
    }

    let q = collection(db, 'products');
    const constraints = [];

    if (filters.category && filters.category !== 'all') {
      constraints.push(where('category', '==', filters.category));
    }

    if (filters.inStock) {
      constraints.push(where('stock', '>', 0));
    }

    constraints.push(orderBy('createdAt', 'desc'));

    if (filters.limit) {
      constraints.push(limit(filters.limit));
    }

    q = query(q, ...constraints);
    const snapshot = await getDocs(q);
    
    if (snapshot.empty && LOCAL_PRODUCTS.length > 0) {
      throw new Error("No products found, falling back to local");
    }
    
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.log("Firebase not configured or empty. Using local placeholder products.");
    let results = [...LOCAL_PRODUCTS];
    if (filters.category && filters.category !== 'all') {
      results = results.filter(p => p.category === filters.category);
    }
    if (filters.inStock) {
      results = results.filter(p => p.stock > 0);
    }
    if (filters.limit) {
      results = results.slice(0, filters.limit);
    }
    return results;
  }
};

export const getProductById = async (id) => {
  try {
    if (db.app.options.apiKey === "YOUR_API_KEY" || !db.app.options.apiKey) {
      throw new Error("Bypass Firebase - using placeholder credentials");
    }

    const docRef = doc(db, 'products', id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    // Fallback if not found in db but exists locally
    const localProduct = LOCAL_PRODUCTS.find(p => p.id === id);
    if (localProduct) return localProduct;
    return null;
  } catch (error) {
    console.log("Firebase not configured. Using local placeholder product for ID:", id);
    const localProduct = LOCAL_PRODUCTS.find(p => p.id === id);
    return localProduct || null;
  }
};

export const addProduct = async (productData) => {
  const docRef = await addDoc(collection(db, 'products'), {
    ...productData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
};

export const updateProduct = async (id, data) => {
  const docRef = doc(db, 'products', id);
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

export const deleteProduct = async (id) => {
  await deleteDoc(doc(db, 'products', id));
};

export const getFeaturedProducts = async (limitCount = 8) => {
  const q = query(
    collection(db, 'products'),
    where('featured', '==', true),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const getProductsByCategory = async (category) => {
  const q = query(
    collection(db, 'products'),
    where('category', '==', category),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// =================== USERS ===================
export const createUserProfile = async (uid, userData) => {
  // Only the specific admin email gets the 'admin' role, all others get 'user'
  const assignedRole = userData.email === 'dharshlohith@gmail.com' ? 'admin' : 'user';

  await setDoc(doc(db, 'users', uid), {
    ...userData,
    role: assignedRole,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

export const getUserProfile = async (uid) => {
  const docSnap = await getDoc(doc(db, 'users', uid));
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
};

export const updateUserProfile = async (uid, data) => {
  // Prevent users from manually escalating their own role
  const safeData = { ...data };
  if ('role' in safeData) {
    delete safeData.role;
  }

  await updateDoc(doc(db, 'users', uid), {
    ...safeData,
    updatedAt: serverTimestamp(),
  });
};

export const downgradeAccidentalAdmins = async () => {
  const q = query(collection(db, 'users'), where('role', '==', 'admin'));
  const snapshot = await getDocs(q);
  const promises = [];
  
  snapshot.forEach((userDoc) => {
    const data = userDoc.data();
    if (data.email !== 'dharshlohith@gmail.com') {
      console.log('Downgrading incorrect admin:', data.email);
      promises.push(updateDoc(doc(db, 'users', userDoc.id), { role: 'user' }));
    }
  });

  if (promises.length > 0) {
    await Promise.all(promises);
    console.log(`Successfully downgraded ${promises.length} accidental admins.`);
  }
};

export const getAllUsers = async () => {
  const snapshot = await getDocs(query(collection(db, 'users'), orderBy('createdAt', 'desc')));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// =================== ORDERS ===================
export const createOrder = async (orderData) => {
  const docRef = await addDoc(collection(db, 'orders'), {
    ...orderData,
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
};

export const getOrdersByUser = async (userId) => {
  const q = query(
    collection(db, 'orders'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const getAllOrders = async () => {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const updateOrderStatus = async (orderId, status, message = '') => {
  await updateDoc(doc(db, 'orders', orderId), {
    status,
    adminMessage: message,
    updatedAt: serverTimestamp(),
  });
};

export const getOrderById = async (orderId) => {
  const docSnap = await getDoc(doc(db, 'orders', orderId));
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
};

// =================== CART ===================
export const getUserCart = async (userId) => {
  const docSnap = await getDoc(doc(db, 'carts', userId));
  if (docSnap.exists()) {
    return docSnap.data().items || [];
  }
  return [];
};

export const updateUserCart = async (userId, items) => {
  await setDoc(doc(db, 'carts', userId), {
    items,
    updatedAt: serverTimestamp(),
  });
};

// =================== WISHLIST ===================
export const getUserWishlist = async (userId) => {
  const docSnap = await getDoc(doc(db, 'wishlists', userId));
  if (docSnap.exists()) {
    return docSnap.data().items || [];
  }
  return [];
};

export const updateUserWishlist = async (userId, items) => {
  await setDoc(doc(db, 'wishlists', userId), {
    items,
    updatedAt: serverTimestamp(),
  });
};

// =================== REALTIME LISTENERS ===================
export const onProductsSnapshot = (callback) => {
  const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(products);
  });
};

export const onOrdersSnapshot = (callback) => {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(orders);
  });
};

// =================== ANALYTICS ===================
export const getAnalytics = async () => {
  try {
    if (db.app.options.apiKey === "YOUR_API_KEY" || !db.app.options.apiKey) {
      throw new Error("Bypass Firebase - using placeholder credentials");
    }

    const [productsSnap, ordersSnap, usersSnap] = await Promise.all([
      getDocs(collection(db, 'products')),
      getDocs(collection(db, 'orders')),
      getDocs(collection(db, 'users')),
    ]);

    const orders = ordersSnap.docs.map(doc => doc.data());
    const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
    
    // Also need to get top selling products and user registrations over time
    // For now, returning basic data. Will map properly in Dashboard.jsx

    return {
      totalProducts: productsSnap.size,
      totalOrders: ordersSnap.size,
      totalUsers: usersSnap.size,
      totalRevenue,
      orders,
      users: usersSnap.docs.map(doc => doc.data())
    };
  } catch (error) {
    console.log("Firebase not configured. Using local mock analytics data.");
    
    // Generate some rich mock data for the dashboard
    const mockOrders = [];
    const statuses = ['delivered', 'processing', 'shipped', 'cancelled'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    
    for (let i = 0; i < 150; i++) {
      const monthIdx = Math.floor(Math.random() * 6);
      const date = new Date(2026, monthIdx, Math.floor(Math.random() * 28) + 1);
      
      mockOrders.push({
        id: `mock_order_${i}`,
        total: Math.floor(Math.random() * 3000) + 500,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        createdAt: date,
        items: [
          { name: LOCAL_PRODUCTS[Math.floor(Math.random() * LOCAL_PRODUCTS.length)].name, quantity: Math.floor(Math.random() * 3) + 1 },
          { name: LOCAL_PRODUCTS[Math.floor(Math.random() * LOCAL_PRODUCTS.length)].name, quantity: 1 }
        ]
      });
    }

    const mockUsers = [];
    for (let i = 0; i < 300; i++) {
      const monthIdx = Math.floor(Math.random() * 6);
      const date = new Date(2026, monthIdx, Math.floor(Math.random() * 28) + 1);
      mockUsers.push({
        id: `user_${i}`,
        createdAt: date
      });
    }

    return {
      totalProducts: LOCAL_PRODUCTS.length,
      totalOrders: mockOrders.length,
      totalUsers: mockUsers.length,
      totalRevenue: mockOrders.reduce((sum, o) => sum + o.total, 0),
      orders: mockOrders,
      users: mockUsers
    };
  }
};
