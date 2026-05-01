import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineArrowRight } from 'react-icons/hi';

const CategoryCard = ({ category, index = 0 }) => {
  return (
    <Link
      to={`/shop?category=${category.id}`}
      className={`block p-5 md:p-6 rounded-2xl bg-gradient-to-br ${category.color} 
        text-white group relative overflow-hidden
        hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-400`}
    >
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-[0.06]"
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '20px 20px' }} />
      
      {/* Glow orb */}
      <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-white/10 blur-2xl group-hover:scale-150 transition-transform duration-700" />

      <div className="relative z-10">
        <span className="text-4xl md:text-5xl block mb-3 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-400">
          {category.icon}
        </span>
        <h3 className="font-outfit font-bold text-base md:text-lg">{category.name}</h3>
        <div className="flex items-center gap-1 text-white/60 text-sm mt-2 group-hover:text-white/90 transition-colors">
          Explore <HiOutlineArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </Link>
  );
};

export default CategoryCard;
