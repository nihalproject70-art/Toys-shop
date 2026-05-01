import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const NotFound = () => {
  return (
    <div className="min-h-[80vh] flex items-center justify-center gradient-mesh">
      <div className="container-custom text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <motion.div
            animate={{ y: [0, -15, 0], rotate: [0, 5, -5, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="text-8xl md:text-9xl mb-6 inline-block"
          >
            🧸
          </motion.div>
          <h1 className="font-outfit font-extrabold text-6xl md:text-8xl text-gradient mb-4">404</h1>
          <h2 className="font-outfit font-bold text-2xl md:text-3xl text-dark-700 dark:text-dark-200 mb-4">
            Oops! Toy Not Found
          </h2>
          <p className="text-dark-400 text-lg mb-8 max-w-md mx-auto">
            Looks like this toy wandered off! Let's get you back to the toy store.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/" className="btn-primary">Go Home</Link>
            <Link to="/shop" className="btn-outline">Browse Shop</Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default NotFound;
