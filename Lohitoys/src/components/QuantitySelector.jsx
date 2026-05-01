import { HiPlus, HiMinus } from 'react-icons/hi';

const QuantitySelector = ({ quantity, onChange, min = 1, max = 99 }) => {
  return (
    <div className="flex items-center gap-1 bg-dark-50 dark:bg-dark-700 rounded-xl border border-dark-200 dark:border-dark-600">
      <button onClick={() => onChange(Math.max(min, quantity - 1))} disabled={quantity <= min}
        className="p-2.5 hover:text-primary-500 disabled:opacity-40 transition-colors">
        <HiMinus size={16} />
      </button>
      <span className="w-10 text-center font-semibold text-sm">{quantity}</span>
      <button onClick={() => onChange(Math.min(max, quantity + 1))} disabled={quantity >= max}
        className="p-2.5 hover:text-primary-500 disabled:opacity-40 transition-colors">
        <HiPlus size={16} />
      </button>
    </div>
  );
};

export default QuantitySelector;
