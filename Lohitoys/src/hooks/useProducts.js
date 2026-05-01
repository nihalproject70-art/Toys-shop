import { useState, useEffect } from 'react';
import { getProducts, getProductById, getFeaturedProducts, getProductsByCategory } from '../firebase/firestore';

export const useProducts = (filters = {}) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getProducts(filters);
        setProducts(data);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching products:', err);
      }
      setLoading(false);
    };
    fetchProducts();
  }, [JSON.stringify(filters)]);

  return { products, loading, error, setProducts };
};

export const useProduct = (id) => {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const data = await getProductById(id);
        setProduct(data);
      } catch (err) {
        setError(err.message);
      }
      setLoading(false);
    };
    fetchProduct();
  }, [id]);

  return { product, loading, error };
};

export const useFeaturedProducts = (limit = 8) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const data = await getFeaturedProducts(limit);
        setProducts(data);
      } catch (err) {
        console.error('Error fetching featured products:', err);
      }
      setLoading(false);
    };
    fetchFeatured();
  }, [limit]);

  return { products, loading };
};

export default useProducts;
