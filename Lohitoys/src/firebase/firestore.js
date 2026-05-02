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
  serverTimestamp,
  setDoc,
  onSnapshot,
} from 'firebase/firestore';
import { db } from './config';

export const getProducts = async (filters = {}) => {
  const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  let products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  // Client-side filtering to avoid complex composite index requirements
  if (filters.category && filters.category !== 'all') {
    products = products.filter(p => p.category === filters.category);
  }
  if (filters.inStock) {
    products = products.filter(p => (p.stock || 0) > 0);
  }
  if (filters.limit) {
    products = products.slice(0, filters.limit);
  }

  return products;
};


export const getProductById = async (id) => {
  const docRef = doc(db, 'products', id);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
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
  const products = await getProducts();
  return products
    .filter(p => p.featured === true)
    .slice(0, limitCount);
};

export const getProductsByCategory = async (category) => {
  const products = await getProducts();
  return products.filter(p => p.category === category);
};

// =================== USERS ===================
export const createUserProfile = async (uid, userData) => {
  // ⚠️ IMPORTANT: The 'role' field is NEVER written here.
  // Roles are set MANUALLY in Firestore console and must never be overwritten by code.
  // New users default to 'user' only if no role exists yet (handled by Firestore Security Rules or manual setup).
  const docRef = doc(db, 'users', uid);
  const existing = await getDoc(docRef);

  if (existing.exists()) {
    // Document already exists — only update non-role fields, never touch role
    await updateDoc(docRef, {
      name: userData.name || existing.data().name || '',
      email: userData.email || existing.data().email || '',
      photoURL: userData.photoURL || existing.data().photoURL || '',
      updatedAt: serverTimestamp(),
    });
  } else {
    // Brand new user — create document with default role 'user' (admin sets role manually)
    await setDoc(docRef, {
      ...userData,
      role: 'user', // Default for all new users; admin changes this manually in Firestore
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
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

// ⚠️ PERMANENTLY DISABLED — Roles are managed manually in Firestore.
// This function is intentionally a no-op to prevent any automatic role changes.
export const downgradeAccidentalAdmins = async () => {
  // DO NOTHING — admin role is set manually in Firebase console and must never be auto-changed.
  return;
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
  const isFirebaseConfigured = db.app.options.apiKey && db.app.options.apiKey !== 'YOUR_API_KEY';

  if (!isFirebaseConfigured) {
    console.log("Firebase not configured. Cannot fetch analytics.");
    return { totalProducts: 0, totalOrders: 0, totalUsers: 0, totalRevenue: 0, orders: [], users: [] };
  }

  const [productsSnap, ordersSnap, usersSnap] = await Promise.all([
    getDocs(collection(db, 'products')),
    getDocs(collection(db, 'orders')),
    getDocs(collection(db, 'users')),
  ]);

  const orders = ordersSnap.docs.map(doc => doc.data());
  const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
  
  return {
    totalProducts: productsSnap.size,
    totalOrders: ordersSnap.size,
    totalUsers: usersSnap.size,
    totalRevenue,
    orders,
    users: usersSnap.docs.map(doc => doc.data())
  };
};
