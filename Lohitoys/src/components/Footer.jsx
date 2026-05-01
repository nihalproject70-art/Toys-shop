import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineMail, HiOutlinePhone, HiOutlineLocationMarker, HiOutlineArrowRight } from 'react-icons/hi';
import { FaFacebookF, FaTwitter, FaInstagram, FaYoutube } from 'react-icons/fa';
import { FOOTER_LINKS, CONTACT_INFO } from '../utils/constants';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-dark-900 dark:bg-dark-950 text-dark-300 relative overflow-hidden">
      {/* Top gradient bar */}
      <div className="h-1 bg-gradient-to-r from-primary-500 via-purple-500 to-secondary-400" />

      {/* Decorative background */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary-500/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />

      {/* Newsletter */}
      <div className="border-b border-dark-800/60">
        <div className="container-custom py-14">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="text-center lg:text-left">
              <h3 className="font-outfit font-extrabold text-2xl md:text-3xl text-white mb-2">
                Stay in the Loop! <span className="text-gradient">📧</span>
              </h3>
              <p className="text-dark-400 text-sm max-w-md">
                Get exclusive offers, new arrivals & toy recommendations delivered to your inbox.
              </p>
            </div>
            <form className="flex w-full lg:w-auto" onSubmit={(e) => e.preventDefault()}>
              <div className="relative flex-1 lg:w-80">
                <HiOutlineMail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-500" />
                <input
                  type="email" placeholder="Enter your email"
                  className="w-full pl-11 pr-4 py-4 rounded-l-2xl bg-dark-800/80 border border-dark-700/60 text-white 
                    placeholder-dark-500 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 
                    transition-all duration-300"
                />
              </div>
              <button type="submit"
                className="px-7 py-4 rounded-r-2xl bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 
                  text-white font-outfit font-bold text-sm shadow-lg shadow-primary-500/20 
                  hover:shadow-xl hover:shadow-primary-500/30 transition-all duration-300 shrink-0 flex items-center gap-2"
              >
                Subscribe <HiOutlineArrowRight size={16} />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main grid */}
      <div className="container-custom py-14 relative">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2.5 mb-5">
              <span className="text-3xl">🧸</span>
              <span className="font-outfit font-extrabold text-2xl text-white">LohoToys</span>
            </Link>
            <p className="text-dark-400 text-sm leading-relaxed mb-6">
              Your one-stop destination for premium toys, games, and educational products. Making playtime magical since 2020.
            </p>
            <div className="flex gap-2.5">
              {[
                { icon: FaFacebookF, hover: 'hover:bg-blue-600 hover:shadow-blue-500/30' },
                { icon: FaTwitter, hover: 'hover:bg-sky-500 hover:shadow-sky-500/30' },
                { icon: FaInstagram, hover: 'hover:bg-gradient-to-br hover:from-purple-500 hover:to-pink-500 hover:shadow-pink-500/30' },
                { icon: FaYoutube, hover: 'hover:bg-red-600 hover:shadow-red-500/30' },
              ].map((s, i) => (
                <a key={i} href="#"
                  className={`w-10 h-10 rounded-xl bg-dark-800 ${s.hover} flex items-center justify-center 
                    text-dark-400 hover:text-white transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5`}>
                  <s.icon size={14} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-outfit font-bold text-white mb-5 text-base">Quick Links</h4>
            <ul className="space-y-3">
              {FOOTER_LINKS.shop.map(link => (
                <li key={link.path}>
                  <Link to={link.path} className="text-sm text-dark-400 hover:text-primary-400 hover:translate-x-1 inline-flex transition-all duration-200">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-outfit font-bold text-white mb-5 text-base">Support</h4>
            <ul className="space-y-3">
              {FOOTER_LINKS.support.map(link => (
                <li key={link.name}>
                  <Link to={link.path} className="text-sm text-dark-400 hover:text-primary-400 hover:translate-x-1 inline-flex transition-all duration-200">
                    {link.name}
                  </Link>
                </li>
              ))}
              {FOOTER_LINKS.account.map(link => (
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
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-dark-800/60">
        <div className="container-custom py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-dark-500">
            © {currentYear} LohoToys. Crafted with ❤️ for happy kids everywhere.
          </p>
          <div className="flex gap-5 text-xs text-dark-500">
            <a href="#" className="hover:text-primary-400 transition-colors">Privacy</a>
            <a href="#" className="hover:text-primary-400 transition-colors">Terms</a>
            <a href="#" className="hover:text-primary-400 transition-colors">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
