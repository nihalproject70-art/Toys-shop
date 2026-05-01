import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const EmptyState = ({ icon = '📦', title, message, actionText, actionLink }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 px-4"
    >
      <motion.span
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="text-6xl mb-4"
      >
        {icon}
      </motion.span>
      <h3 className="font-outfit font-bold text-xl text-dark-700 dark:text-dark-200 mb-2">{title}</h3>
      <p className="text-dark-400 text-center max-w-md mb-6">{message}</p>
      {actionText && actionLink && (
        <Link to={actionLink} className="btn-primary">{actionText}</Link>
      )}
    </motion.div>
  );
};

export default EmptyState;
