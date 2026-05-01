import { useState } from 'react';
import { motion } from 'framer-motion';
import { CONTACT_INFO } from '../utils/constants';
import toast from 'react-hot-toast';
import { HiOutlineMail, HiOutlinePhone, HiOutlineLocationMarker, HiOutlineClock } from 'react-icons/hi';

const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const handleSubmit = (e) => { e.preventDefault(); toast.success('Message sent! We\'ll get back to you soon. 📧'); setForm({ name: '', email: '', subject: '', message: '' }); };

  const info = [
    { icon: HiOutlineLocationMarker, label: 'Address', value: CONTACT_INFO.address },
    { icon: HiOutlinePhone, label: 'Phone', value: CONTACT_INFO.phone },
    { icon: HiOutlineMail, label: 'Email', value: CONTACT_INFO.email },
    { icon: HiOutlineClock, label: 'Hours', value: CONTACT_INFO.hours },
  ];

  return (
    <div className="page-enter gradient-mesh min-h-screen">
      <div className="bg-gradient-to-r from-purple-500 via-primary-500 to-accent-400 py-16">
        <div className="container-custom text-center">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="font-outfit font-extrabold text-4xl text-white mb-2">Get in Touch 📬</motion.h1>
          <p className="text-white/80">We'd love to hear from you! Reach out anytime.</p>
        </div>
      </div>

      <div className="container-custom py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Form */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-6 md:p-8">
            <h2 className="font-outfit font-bold text-2xl mb-6">Send us a Message</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input name="name" value={form.name} onChange={handleChange} placeholder="Your Name" className="input-field" required />
                <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Your Email" className="input-field" required />
              </div>
              <input name="subject" value={form.subject} onChange={handleChange} placeholder="Subject" className="input-field" required />
              <textarea name="message" value={form.message} onChange={handleChange} placeholder="Your Message" className="input-field" rows="5" required />
              <button type="submit" className="btn-primary">Send Message</button>
            </form>
          </motion.div>

          {/* Info */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <h2 className="font-outfit font-bold text-2xl">Contact Information</h2>
            <div className="space-y-4">
              {info.map((item, i) => (
                <div key={i} className="glass-card p-5 flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center text-white shrink-0">
                    <item.icon size={22} />
                  </div>
                  <div>
                    <p className="font-outfit font-semibold">{item.label}</p>
                    <p className="text-sm text-dark-500 dark:text-dark-400">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
            {/* Map placeholder */}
            <div className="glass-card p-2 rounded-2xl overflow-hidden">
              <div className="w-full h-48 bg-dark-100 dark:bg-dark-800 rounded-xl flex items-center justify-center text-4xl">
                🗺️
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
