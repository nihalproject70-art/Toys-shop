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
  getCountFromServer,
} from 'firebase/firestore';
import { db } from './config';

export { serverTimestamp };

export const getProducts = async (filters = {}) => {
  const productsRef = collection(db, 'products');
  let constraints = [];
  
  if (filters.category && filters.category !== 'all') {
    constraints.push(where('category', '==', filters.category));
  }
  
  if (filters.limit) {
    constraints.push(limit(filters.limit));
  } else {
    // Default limit for safety
    constraints.push(limit(100));
  }

  const q = query(productsRef, ...constraints);
  const snapshot = await getDocs(q);
  let products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  // Sort client-side to avoid "Index Required" errors
  products.sort((a, b) => {
    const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt || 0);
    const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt || 0);
    return dateB - dateA;
  });

  if (filters.inStock) {
    products = products.filter(p => (p.stock || 0) > 0);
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
  const productsRef = collection(db, 'products');
  const q = query(
    productsRef, 
    where('featured', '==', true), 
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const onFeaturedProductsSnapshot = (callback, limitCount = 20) => {
  // We remove the orderBy('createdAt') from the server query to avoid index errors
  const q = query(
    collection(db, 'products'),
    where('featured', '==', true),
    limit(limitCount)
  );
  return onSnapshot(q, (snapshot) => {
    const products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    // Sort client-side instead
    products.sort((a, b) => {
      const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt || 0);
      const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt || 0);
      return dateB - dateA;
    });
    callback(products);
  });
};

export const getProductsByCategory = async (category, limitCount = 20) => {
  return getProducts({ category, limit: limitCount });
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
  const orderId = orderData.orderId || doc(collection(db, 'orders')).id;
  const docRef = doc(db, 'orders', orderId);
  
  await setDoc(docRef, {
    ...orderData,
    orderId,
    status: orderData.status || 'pending',
    createdAt: orderData.createdAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  }, { merge: true });
  
  return orderId;
};

export const getOrdersByUser = async (userId) => {
  const q = query(
    collection(db, 'orders'),
    where('userId', '==', userId)
  );
  const snapshot = await getDocs(q);
  const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  
  // Sort client-side to avoid needing a composite index in Firestore
  return orders.sort((a, b) => {
    const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
    const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
    return dateB - dateA; // Descending
  });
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

export const deleteOrder = async (orderId) => {
  await deleteDoc(doc(db, 'orders', orderId));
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
export const onProductsSnapshot = (callback, limitCount = 50) => {
  const q = query(
    collection(db, 'products'), 
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );
  return onSnapshot(q, (snapshot) => {
    const products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(products);
  });
};

export const onOrdersSnapshot = (callback) => {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(500));
  return onSnapshot(q, (snapshot) => {
    const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(orders);
  });
};

export const onUserOrdersSnapshot = (userId, callback) => {
  if (!userId) return () => {};
  const q = query(
    collection(db, 'orders'),
    where('userId', '==', userId)
  );
  
  return onSnapshot(q, (snapshot) => {
    const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    // Sort client-side
    const sortedOrders = orders.sort((a, b) => {
      const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
      const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
      return dateB - dateA;
    });
    callback(sortedOrders);
  });
};

// =================== ANALYTICS ===================
export const getAnalytics = async () => {
  const isFirebaseConfigured = db.app.options.apiKey && db.app.options.apiKey !== 'YOUR_API_KEY';

  if (!isFirebaseConfigured) {
    console.log("Firebase not configured. Cannot fetch analytics.");
    return { totalProducts: 0, totalOrders: 0, totalUsers: 0, totalRevenue: 0, orders: [], users: [] };
  }

  try {
    const productsRef = collection(db, 'products');
    const ordersRef = collection(db, 'orders');
    const usersRef = collection(db, 'users');

    // Get counts efficiently without fetching full documents
    const [productsCount, ordersCount, usersCount, ordersSnap, usersSnap] = await Promise.all([
      getCountFromServer(productsRef),
      getCountFromServer(ordersRef),
      getCountFromServer(usersRef),
      getDocs(query(ordersRef, orderBy('createdAt', 'desc'), limit(100))), // Fetch only recent 100 orders for stats
      getDocs(query(usersRef, orderBy('createdAt', 'desc'), limit(100))), // Fetch only recent 100 users for stats
    ]);

    const orders = ordersSnap.docs.map(doc => doc.data());
    // Note: totalRevenue will now only be calculated from the last 100 orders if there are many.
    // For a real app, this should be a field in a 'stats' collection updated by Cloud Functions.
    const totalRevenue = orders.reduce((sum, order) => sum + (order.totalAmount || order.total || 0), 0);
    
    return {
      totalProducts: productsCount.data().count,
      totalOrders: ordersCount.data().count,
      totalUsers: usersCount.data().count,
      totalRevenue,
      orders,
      users: usersSnap.docs.map(doc => doc.data())
    };
  } catch (error) {
    console.error("Error fetching analytics:", error);
    return { totalProducts: 0, totalOrders: 0, totalUsers: 0, totalRevenue: 0, orders: [], users: [] };
  }
};
