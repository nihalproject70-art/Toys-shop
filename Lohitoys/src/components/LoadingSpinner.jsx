import { motion } from 'framer-motion';

const LoadingSpinner = ({ fullPage = true, size = 'md' }) => {
  const sizes = { sm: 'w-6 h-6', md: 'w-10 h-10', lg: 'w-16 h-16' };
  const spinner = (
    <div className="flex flex-col items-center gap-3">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className={`${sizes[size]} border-3 border-dark-200 dark:border-dark-700 border-t-primary-500 rounded-full`}
        style={{ borderWidth: '3px' }}
      />
      {fullPage && <p className="text-sm text-dark-400 font-inter animate-pulse">Loading...</p>}
    </div>
  );

  if (fullPage) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        {spinner}
      </div>
    );
  }
  return spinner;
};

export default LoadingSpinner;
