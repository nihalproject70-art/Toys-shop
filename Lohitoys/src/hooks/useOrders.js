import { useState, useEffect } from 'react';
import { onUserOrdersSnapshot } from '../firebase/firestore';

export const useOrders = (userId = null) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userId) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = onUserOrdersSnapshot(userId, (data) => {
      setOrders(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userId]);

  return { orders, loading, error };
};

export default useOrders;
