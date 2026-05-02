import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineArrowRight } from 'react-icons/hi';

const CategoryCard = ({ category, index = 0 }) => {
  return (
    <div
      className={`p-5 md:p-6 rounded-2xl bg-gradient-to-br ${category.color} 
        text-white relative overflow-hidden shadow-md transition-all duration-500`}
    >
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-[0.08] pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '20px 20px' }} />
      
      {/* Glow orb */}
      <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-white/10 blur-3xl pointer-events-none" />

      <div className="relative z-20">
        <span className="text-4xl md:text-5xl block mb-3 drop-shadow-lg">
          {category.icon}
        </span>
        <h3 className="font-outfit font-extrabold text-base md:text-xl tracking-tight leading-tight">{category.name}</h3>
        <p className="text-white/60 text-[10px] uppercase tracking-widest mt-2 font-medium">Toy Category</p>
      </div>
    </div>
  );
};

export default CategoryCard;
