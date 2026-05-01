import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { HiOutlineHeart, HiOutlineLightBulb, HiOutlineGlobe, HiOutlineShieldCheck } from 'react-icons/hi';

const values = [
  { icon: HiOutlineHeart, title: 'Quality First', desc: 'We source only the highest quality, child-safe toys from trusted manufacturers.' },
  { icon: HiOutlineLightBulb, title: 'Learning Through Play', desc: 'Our curated selection promotes creativity, learning, and development.' },
  { icon: HiOutlineGlobe, title: 'Eco-Friendly', desc: 'We prioritize sustainable materials and eco-friendly packaging.' },
  { icon: HiOutlineShieldCheck, title: 'Safety Certified', desc: 'Every product meets strict international safety standards.' },
];

const About = () => {
  return (
    <div className="page-enter gradient-mesh min-h-screen">
      <div className="bg-gradient-to-r from-secondary-400 via-secondary-500 to-purple-500 py-20">
        <div className="container-custom text-center">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="font-outfit font-extrabold text-4xl md:text-5xl text-white mb-4">About LohoToys 🧸</motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
            className="text-white/80 text-lg max-w-2xl mx-auto">
            Making playtime magical since 2020. We believe every child deserves access to quality, safe, and inspiring toys.
          </motion.p>
        </div>
      </div>

      {/* Story */}
      <section className="section">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <span className="badge-primary mb-4">Our Story</span>
              <h2 className="font-outfit font-extrabold text-3xl md:text-4xl mb-4">Where Imagination Takes Flight</h2>
              <p className="text-dark-600 dark:text-dark-300 leading-relaxed mb-4">
                LohoToys was born from a simple idea: every child deserves toys that spark joy, creativity, and learning. 
                Founded by parents who understood the importance of quality playtime, we've grown into one of India's most trusted online toy stores.
              </p>
              <p className="text-dark-600 dark:text-dark-300 leading-relaxed">
                We carefully curate our collection, ensuring each toy meets our high standards for safety, durability, and educational value. 
                From action figures to educational kits, we have something for every age and interest.
              </p>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className="relative">
              <div className="glass-card p-8 text-center">
                <div className="text-8xl mb-4">🎪</div>
                <h3 className="font-outfit font-bold text-2xl mb-2">5+ Years of Joy</h3>
                <p className="text-dark-400">Serving 15,000+ happy families across India</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section bg-dark-50 dark:bg-dark-900/50">
        <div className="container-custom">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="section-title">Our Values 💡</h2>
            <p className="section-subtitle">What drives us every single day</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.1 }} className="glass-card p-6 text-center">
                <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center text-white mx-auto mb-4">
                  <v.icon size={28} />
                </div>
                <h3 className="font-outfit font-bold text-lg mb-2">{v.title}</h3>
                <p className="text-sm text-dark-500 dark:text-dark-400">{v.desc}</p>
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
