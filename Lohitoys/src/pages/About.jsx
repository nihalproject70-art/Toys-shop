import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const About = () => {
  return (
    <div className="page-enter gradient-mesh min-h-screen">
      <div className="bg-gradient-to-r from-secondary-400 via-secondary-500 to-purple-500 py-20">
        <div className="container-custom text-center">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="font-outfit font-extrabold text-4xl md:text-5xl text-white mb-4">About Lohi Toys 🧸</motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
            className="text-white/80 text-lg max-w-2xl mx-auto">
            Making playtime magical since 2020. We believe every child deserves access to quality, safe, and inspiring toys.
          </motion.p>
        </div>
      </div>

      {/* Why Choose Us */}
      <section className="section">
        <div className="container-custom">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <span className="badge-primary mb-4">Why Us?</span>
            <h2 className="font-outfit font-extrabold text-3xl md:text-4xl">Why Choose Lohi Toys?</h2>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: '✨', title: 'Cute & Unique Collections', desc: 'Discover adorable and trendy toys, lamps, and gifts loved by kids and families.' },
              { icon: '🛡️', title: 'Safe & Quality Products', desc: 'We carefully choose products made with quality materials for a safe and enjoyable experience.' },
              { icon: '💰', title: 'Affordable Prices', desc: 'Enjoy stylish and fun products at budget-friendly prices without compromising quality.' },
              { icon: '🚚', title: 'Fast & Reliable Delivery', desc: 'We ensure secure packaging and timely delivery for every order.' },
              { icon: '🤝', title: 'Friendly Customer Support', desc: 'Our support team is always ready to help you with orders, questions, and assistance.' },
              { icon: '🎁', title: 'Perfect Gift Choices', desc: 'Find the perfect gifts for birthdays, celebrations, and special moments for kids and loved ones.' },
            ].map((item, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 20 }} 
                whileInView={{ opacity: 1, y: 0 }} 
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card p-8 flex flex-col items-center text-center group hover:border-primary-500/30 transition-all duration-300"
              >
                <div className="text-5xl mb-6 group-hover:scale-110 transition-transform duration-300">{item.icon}</div>
                <h3 className="font-outfit font-bold text-xl mb-3">{item.title}</h3>
                <p className="text-dark-600 dark:text-dark-300 leading-relaxed text-sm">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>



      {/* CTA */}
      <section className="section">
        <div className="container-custom text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="section-title">Ready to Explore? 🚀</h2>
            <p className="section-subtitle">Discover our amazing collection of toys and games.</p>
            <Link to="/shop" className="btn-primary text-lg px-10 py-4">Shop Now</Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default About;
