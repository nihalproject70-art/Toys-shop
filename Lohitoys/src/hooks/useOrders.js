import { useState, useEffect } from 'react';
import { getOrdersByUser, getAllOrders } from '../firebase/firestore';

export const useOrders = (userId = null) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = userId ? await getOrdersByUser(userId) : await getAllOrders();
      setOrders(data);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching orders:', err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
  }, [userId]);

  return { orders, loading, error, refetch: fetchOrders };
};

export default useOrders;
