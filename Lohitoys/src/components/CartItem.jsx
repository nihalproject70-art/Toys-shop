import { HiOutlineTrash, HiPlus, HiMinus } from 'react-icons/hi';
import { useCart } from '../context/CartContext';
import { formatCurrency, calculateDiscount } from '../utils/formatters';
import { DEFAULT_PRODUCT_IMAGE } from '../utils/constants';

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();
  const price = item.discount ? calculateDiscount(item.price, item.discount) : item.price;

  return (
    <div className="flex gap-4 p-4 bg-white dark:bg-dark-800 rounded-2xl shadow-sm border border-dark-100 dark:border-dark-700">
      <img src={item.image || DEFAULT_PRODUCT_IMAGE} alt={item.name}
        className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-xl shrink-0" />
      <div className="flex-1 min-w-0">
        <h3 className="font-outfit font-semibold text-dark-800 dark:text-dark-100 truncate">{item.name}</h3>
        <p className="text-sm text-dark-400 mt-0.5">{item.category}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className="font-bold text-dark-800 dark:text-white">{formatCurrency(price)}</span>
          {item.discount > 0 && <span className="text-xs text-dark-400 line-through">{formatCurrency(item.price)}</span>}
        </div>
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-1 bg-dark-50 dark:bg-dark-700 rounded-xl">
            <button onClick={() => updateQuantity(item.id, item.quantity - 1)}
              className="p-2 hover:text-primary-500 transition-colors" disabled={item.quantity <= 1}>
              <HiMinus size={14} />
            </button>
            <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
            <button onClick={() => updateQuantity(item.id, item.quantity + 1)}
              className="p-2 hover:text-primary-500 transition-colors">
              <HiPlus size={14} />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-outfit font-bold text-primary-500">{formatCurrency(price * item.quantity)}</span>
            <button onClick={() => removeFromCart(item.id)}
              className="p-2 text-red-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
              <HiOutlineTrash size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
