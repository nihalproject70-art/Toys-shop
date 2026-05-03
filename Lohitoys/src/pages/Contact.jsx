import { useState } from 'react';
import { motion } from 'framer-motion';
import { CONTACT_INFO } from '../utils/constants';
import toast from 'react-hot-toast';
import { HiOutlineMail, HiOutlinePhone, HiOutlineLocationMarker, HiOutlineClock } from 'react-icons/hi';
import { FaInstagram } from 'react-icons/fa';

const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const handleSubmit = (e) => { e.preventDefault(); toast.success('Message sent! We\'ll get back to you soon. 📧'); setForm({ name: '', email: '', subject: '', message: '' }); };

  const info = [
    { icon: HiOutlineLocationMarker, label: 'Shop Address', value: CONTACT_INFO.address },
    { icon: HiOutlinePhone, label: 'Phone', value: CONTACT_INFO.phone },
    { icon: HiOutlineMail, label: 'Email', value: CONTACT_INFO.email },
    { icon: FaInstagram, label: 'Instagram', value: '@itz_me_lohi_offi' },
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
        <div className="max-w-2xl mx-auto">
          {/* Info */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <h2 className="font-outfit font-black text-3xl text-center mb-8">Contact Information</h2>
            <div className="flex flex-col gap-6 max-w-xl mx-auto">
              {info.map((item, i) => (
                <div key={i} className="glass-card p-6 flex items-start gap-5 hover:shadow-md transition-shadow">
                  <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center text-white shrink-0 shadow-lg shadow-primary-500/20">
                    <item.icon size={28} />
                  </div>
                  <div className="pt-1">
                    <p className="font-sans font-black text-xl text-black dark:text-white mb-1.5 uppercase tracking-tight">{item.label}</p>
                    <p className="text-base text-black dark:text-white font-bold opacity-80 leading-relaxed">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
            {/* Map placeholder */}
            <div className="glass-card p-2 rounded-2xl overflow-hidden mt-8">
              <div className="w-full h-64 bg-dark-100 dark:bg-dark-800 rounded-xl flex items-center justify-center text-5xl">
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
