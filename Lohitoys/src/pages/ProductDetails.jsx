import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getProductById, getProducts } from '../firebase/firestore';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/ProductCard';
import QuantitySelector from '../components/QuantitySelector';
import LoadingSpinner from '../components/LoadingSpinner';
import SEO from '../components/SEO';
import { formatCurrency, calculateDiscount } from '../utils/formatters';
import { DEFAULT_PRODUCT_IMAGE } from '../utils/constants';
import { HiOutlineShoppingCart, HiOutlineHeart, HiHeart, HiOutlineStar, HiOutlineTruck, HiOutlineShieldCheck, HiOutlineRefresh, HiOutlineArrowLeft, HiOutlineLightningBolt } from 'react-icons/hi';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const data = await getProductById(id);
        setProduct(data);
        if (data?.category) {
          const all = await getProducts({ limit: 5 });
          setRelated(all.filter(p => p.id !== id).slice(0, 4));
        }
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    fetchProduct();
    window.scrollTo(0, 0);
  }, [id]);

  const handleBuyNow = () => {
    if (product && product.stock > 0) {
      addToCart(product, quantity);
      navigate('/checkout');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!product) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center">
      <p className="text-4xl mb-4">😕</p>
      <h2 className="font-outfit font-bold text-2xl mb-2">Product Not Found</h2>
      <Link to="/shop" className="btn-primary mt-4">Back to Shop</Link>
    </div>
  );

  const discounted = product.discount ? calculateDiscount(product.price, product.discount) : product.price;
  const wishlisted = isInWishlist(product.id);

  return (
    <div className="page-enter gradient-mesh min-h-screen py-8">
      <SEO 
        title={product.name} 
        description={product.description || `Buy ${product.name} at Lohi Toys. Premium quality toys for kids.`}
        keywords={`${product.name}, ${product.category}, buy ${product.name} online, kids toys`}
        image={product.image}
        type="product"
        schema={{
          "@context": "https://schema.org",
          "@type": "Product",
          "name": product.name,
          "image": product.image,
          "description": product.description || `Premium quality ${product.name} at Lohi Toys.`,
          "brand": {
            "@type": "Brand",
            "name": "Lohi Toys"
          },
          "offers": {
            "@type": "Offer",
            "url": window.location.href,
            "priceCurrency": "INR",
            "price": product.price,
            "availability": product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
          }
        }}
      />
      <div className="container-custom">
        <Link to="/shop" className="inline-flex items-center gap-2 text-dark-500 hover:text-primary-500 mb-6 text-sm font-medium transition-colors">
          <HiOutlineArrowLeft size={16} /> Back to Shop
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Image */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            className="relative rounded-3xl overflow-hidden bg-white dark:bg-dark-800 shadow-card">
            <img src={product.image || DEFAULT_PRODUCT_IMAGE} alt={product.name} className="w-full h-[400px] md:h-[500px] object-cover" />
            {product.discount > 0 && (
              <span className="absolute top-4 left-4 bg-primary-500 text-white text-sm font-bold px-3 py-1.5 rounded-xl">
                -{product.discount}% OFF
              </span>
            )}
          </motion.div>

          {/* Info */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col">
            <span className="badge-secondary w-fit mb-3">{product.category}</span>
            <h1 className="font-outfit font-black text-3xl md:text-4xl text-black mb-3">{product.name}</h1>
            
            <div className="flex items-center gap-2 mb-4">
              <div className="flex gap-0.5">
                {[1,2,3,4,5].map(s => <HiOutlineStar key={s} size={18} className={s <= (product.rating || 4) ? 'text-accent-500 fill-accent-500' : 'text-dark-300'} />)}
              </div>
              <span className="text-sm text-dark-400">({product.reviews || 0} reviews)</span>
            </div>

            <div className="flex items-baseline gap-3 mb-6">
              <span className="font-outfit font-black text-3xl text-black">{formatCurrency(discounted)}</span>
              {(product.discount > 0 || (product.mrpPrice && product.mrpPrice > product.price)) && (
                <span className="text-xl text-black line-through font-black opacity-50">{formatCurrency(product.mrpPrice || product.price)}</span>
              )}
              {(product.discount > 0 || (product.mrpPrice && product.mrpPrice > product.price)) && (
                <span className="badge bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 font-black">
                  Save {formatCurrency((product.mrpPrice || product.price) - discounted)}
                </span>
              )}
            </div>

            <p className="text-dark-600 dark:text-dark-300 leading-relaxed mb-6">{product.description || 'A wonderful toy that brings joy and learning to children of all ages.'}</p>

            {/* Stock */}
            <div className="mb-6">
              {product.stock > 0 ? (
                <span className="text-green-600 dark:text-green-400 font-medium text-sm flex items-center gap-2">
                  ✅ In Stock ({product.stock} available)
                </span>
              ) : (
                <span className="text-red-500 font-medium text-sm">❌ Out of Stock</span>
              )}
            </div>

            {/* Quantity & Actions */}
            <div className="flex flex-col gap-4 mb-6">
              <div className="flex flex-wrap items-center gap-4">
                <QuantitySelector quantity={quantity} onChange={setQuantity} max={product.stock || 1} />
                <button onClick={() => addToCart(product, quantity)} disabled={product.stock <= 0}
                  className="btn-ghost border-2 border-primary-500 text-primary-600 hover:bg-primary-50 flex-1 min-w-[180px] disabled:opacity-50 font-bold">
                  <HiOutlineShoppingCart size={20} className="mr-2" /> Add to Cart
                </button>
                <button onClick={() => toggleWishlist(product)}
                  className={`p-3 rounded-xl border-2 transition-all ${wishlisted ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-dark-200 dark:border-dark-600 hover:border-primary-500'}`}>
                  {wishlisted ? <HiHeart size={22} className="text-primary-500" /> : <HiOutlineHeart size={22} />}
                </button>
              </div>
              <button onClick={handleBuyNow} disabled={product.stock <= 0}
                className="btn-primary w-full py-4 text-lg shadow-xl shadow-primary-500/20 disabled:opacity-50">
                <HiOutlineLightningBolt size={22} className="mr-2" /> Buy It Now
              </button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-3 gap-4 p-4 bg-dark-50 dark:bg-dark-800 rounded-2xl">
              {[
                { icon: HiOutlineTruck, text: 'Free Shipping', sub: 'On all orders' },
                { icon: HiOutlineShieldCheck, text: 'Safe & Secure', sub: '100% Safe' },
                { icon: HiOutlineRefresh, text: 'Easy Returns', sub: '7 Days' },
              ].map((f, i) => (
                <div key={i} className="text-center">
                  <f.icon size={24} className="mx-auto text-primary-500 mb-1" />
                  <p className="font-outfit font-semibold text-xs text-dark-700 dark:text-dark-200">{f.text}</p>
                  <p className="text-[10px] text-dark-400">{f.sub}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="font-outfit font-bold text-2xl mb-6">You May Also Like 🎯</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;
