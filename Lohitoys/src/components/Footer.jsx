import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineMail, HiOutlinePhone, HiOutlineLocationMarker, HiOutlineArrowRight } from 'react-icons/hi';
import { FaInstagram, FaFacebook, FaYoutube } from 'react-icons/fa';
import { FOOTER_LINKS, CONTACT_INFO } from '../utils/constants';

const Footer = () => {

  return (
    <footer className="bg-dark-900 dark:bg-dark-950 text-dark-300 relative overflow-hidden">
      {/* Top gradient bar */}
      <div className="h-1 bg-gradient-to-r from-primary-500 via-purple-500 to-secondary-400" />

      {/* Decorative background */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary-500/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />
      {/* Main grid */}
      <div className="container-custom py-14 relative">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 lg:gap-10">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-3 mb-5 group">
              <img 
                src="/favicon.png" 
                alt="Lohi Toys" 
                className="w-10 h-10 object-contain transition-transform duration-300 group-hover:scale-110"
              />
              <span className="font-outfit font-extrabold text-2xl text-white">Lohi Toys</span>
            </Link>
            <p className="text-dark-400 text-sm leading-relaxed mb-6">
              Your one-stop destination for premium toys, games, and educational products. Making playtime magical since 2020.
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-4">
              {[
                { icon: FaInstagram, color: 'hover:text-[#E4405F]', label: 'Instagram', url: 'https://www.instagram.com/itz_me_lohi_offl' },
                { icon: FaFacebook, color: 'hover:text-[#1877F2]', label: 'Facebook', url: '#' },
                { icon: FaYoutube, color: 'hover:text-[#FF0000]', label: 'YouTube', url: '#' }
              ].map((social, i) => (
                <a
                  key={i}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-9 h-9 rounded-lg bg-dark-800 flex items-center justify-center text-dark-400 ${social.color} transition-all duration-300 hover:scale-110 hover:shadow-lg`}
                  aria-label={social.label}
                >
                  <social.icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-outfit font-bold text-white mb-5 text-base">Quick Links</h4>
            <ul className="space-y-3">
              {[
                { name: 'Home', path: '/' },
                { name: 'Shop All', path: '/shop' },
                { name: 'My Cart', path: '/cart' },
                { name: 'My Account', path: '/dashboard' }
              ].map(link => (
                <li key={link.path}>
                  <Link to={link.path} className="text-sm text-dark-400 hover:text-primary-400 hover:translate-x-1 inline-flex transition-all duration-200">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-outfit font-bold text-white mb-5 text-base">Categories</h4>
            <ul className="space-y-3">
              {[
                { name: 'Action Figures', id: 'action-figures' },
                { name: 'Building Blocks', id: 'building-blocks' },
                { name: 'Dolls & Plush', id: 'dolls' },
                { name: 'Educational', id: 'educational' },
                { name: 'RC Vehicles', id: 'rc-vehicles' }
              ].map(cat => (
                <li key={cat.id}>
                  <Link to={`/shop?category=${cat.id}`} className="text-sm text-dark-400 hover:text-primary-400 hover:translate-x-1 inline-flex transition-all duration-200">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>


          {/* Support */}
          <div>
            <h4 className="font-outfit font-bold text-white mb-5 text-base">Support</h4>
            <ul className="space-y-3">
              {[
                { name: 'My Account', path: '/dashboard' },
                { name: 'Customer Care', path: '/contact' },
                { name: 'Track Order', path: '/orders' },
                { name: 'Cancel/Return Order', path: '/contact' }
              ].map(link => (
                <li key={link.name}>
                  <Link to={link.path} className="text-sm text-dark-400 hover:text-primary-400 hover:translate-x-1 inline-flex transition-all duration-200">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-outfit font-bold text-white mb-5 text-base">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-sm text-dark-400 group">
                <div className="w-9 h-9 rounded-lg bg-dark-800 group-hover:bg-primary-500/20 flex items-center justify-center shrink-0 transition-colors">
                  <HiOutlineLocationMarker size={16} className="text-primary-400" />
                </div>
                <span className="mt-1.5">{CONTACT_INFO.address}</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-dark-400 group">
                <div className="w-9 h-9 rounded-lg bg-dark-800 group-hover:bg-primary-500/20 flex items-center justify-center shrink-0 transition-colors">
                  <HiOutlinePhone size={16} className="text-primary-400" />
                </div>
                {CONTACT_INFO.phone}
              </li>
              <li className="flex items-center gap-3 text-sm text-dark-400 group">
                <div className="w-9 h-9 rounded-lg bg-dark-800 group-hover:bg-primary-500/20 flex items-center justify-center shrink-0 transition-colors">
                  <HiOutlineMail size={16} className="text-primary-400" />
                </div>
                {CONTACT_INFO.email}
              </li>
              <li className="flex items-center gap-3 text-sm text-dark-400 group">
                <div className="w-9 h-9 rounded-lg bg-dark-800 group-hover:bg-primary-500/20 flex items-center justify-center shrink-0 transition-colors">
                  <span className="text-xs text-primary-400 font-bold">🕒</span>
                </div>
                {CONTACT_INFO.hours}
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-dark-800/60">
        <div className="container-custom py-6 text-center">
          <p className="text-sm text-dark-400">
            © 2025 Lohi Toys. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
