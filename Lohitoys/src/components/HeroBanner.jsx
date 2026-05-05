import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineArrowRight, HiOutlinePlay } from 'react-icons/hi';
import { HERO_SLIDES } from '../utils/constants';



const HeroBanner = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent(prev => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const slide = HERO_SLIDES[current];

  return (
    <section className="relative min-h-[560px] md:min-h-[650px] lg:min-h-[700px] flex items-center overflow-hidden">
      {/* Gradient background */}
      <AnimatePresence mode="wait">
        <motion.div
          key={slide.id}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 1.2, ease: 'easeInOut' }}
          className={`absolute inset-0 bg-gradient-to-br ${slide.gradient}`}
        />
      </AnimatePresence>

      {/* Overlay pattern */}
      <div className="absolute inset-0 opacity-[0.03]"
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />

      {/* Soft vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/5" />

      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
      </div>

      {/* Content */}
      <div className="container-custom relative z-10">
        <div className="max-w-2xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              {/* SEO Content */}
              <div className="mb-4">
                <h2 className="text-white/80 text-sm md:text-base font-outfit font-bold uppercase tracking-[4px] mb-2">
                  Best Kids Toys Online in India
                </h2>
                <p className="text-white/60 text-xs md:text-sm max-w-md font-medium">
                  Discover educational, fun, and safe toys for children of all ages.
                </p>
              </div>

              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-white text-sm font-medium mb-6"
              >
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                New Collection Available
              </motion.div>

              {/* Main emoji (Hidden only for the gift slide as requested) */}


              {/* Title */}
              <h1 className="font-outfit font-black text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white mb-5 leading-[1.1] tracking-tight">
                {slide.title}
              </h1>

              {/* Subtitle */}
              <p className="text-white/75 text-base sm:text-lg md:text-xl mb-10 max-w-lg leading-relaxed font-light">
                {slide.subtitle}
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/shop"
                  className="btn-white group"
                >
                  {slide.cta}
                  <HiOutlineArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl border-2 border-white/30 text-white font-outfit font-semibold text-sm
                    hover:bg-white/10 hover:border-white/50 backdrop-blur-sm
                    transition-all duration-300"
                >
                  <HiOutlinePlay size={18} />
                  Learn More
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-dark-50 dark:from-dark-900 to-transparent" />

      {/* Slide indicators */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-3 z-10">
        {HERO_SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`rounded-full transition-all duration-500 ${
              i === current
                ? 'w-10 h-3 bg-white shadow-lg shadow-white/30'
                : 'w-3 h-3 bg-white/35 hover:bg-white/55'
            }`}
          />
        ))}
      </div>

      {/* Side scroll hint */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-10 right-8 hidden lg:flex flex-col items-center gap-2"
      >
        <span className="text-white/40 text-[10px] tracking-[3px] uppercase rotate-90 mb-4">Scroll</span>
        <div className="w-px h-8 bg-gradient-to-b from-white/40 to-transparent" />
      </motion.div>
    </section>
  );
};

export default HeroBanner;
