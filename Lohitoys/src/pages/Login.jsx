import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { signInOrSignUp } from '../firebase/auth';
import { getUserProfile, createUserProfile } from '../firebase/firestore';
import toast from 'react-hot-toast';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineEye, HiOutlineEyeOff, HiOutlineArrowRight } from 'react-icons/hi';

const ADMIN_EMAIL = 'dharshlohith@gmail.com';

// Helper: redirect based on role
const redirectAfterLogin = async (firebaseUser, navigate) => {
  try {
    const profile = await getUserProfile(firebaseUser.uid);
    if (profile?.role === 'admin' || firebaseUser.email?.toLowerCase().trim() === ADMIN_EMAIL) {
      navigate('/admin/dashboard');
    } else {
      navigate('/dashboard');
    }
  } catch {
    navigate('/dashboard');
  }
};

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Please fill all fields'); return; }
    setLoading(true);
    try {
      const { user, isNewUser } = await signInOrSignUp(email, password);
      
      // Save/Update user profile in Firestore
      await createUserProfile(user.uid, {
        email: user.email,
        uid: user.uid,
        name: user.displayName || email.split('@')[0], // Fallback name
      });

      if (isNewUser) {
        toast.success('Account created successfully! Welcome! 🎊');
      } else {
        toast.success('Welcome back! 🎉');
      }
      
      await redirectAfterLogin(user, navigate);
    } catch (err) {
      console.error(err);
      // If signup fails with email-already-in-use, it means the login attempt 
      // failed due to a wrong password (since we already tried logging in)
      if (err.code === 'auth/wrong-password' || err.code === 'auth/email-already-in-use') {
        toast.error('Incorrect password. Please try again.');
      } else if (err.code === 'auth/weak-password') {
        toast.error('Password is too weak. Use at least 6 characters.');
      } else if (err.code === 'auth/invalid-email') {
        toast.error('Invalid email address format.');
      } else {
        toast.error(err.message || 'Authentication failed. Please try again.');
      }
    }
    setLoading(false);
  };

  return (
    <div className="glass-card p-6 md:p-10 relative overflow-hidden">
      {/* Decorative corner gradient */}
      <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-gradient-to-br from-primary-400/20 to-purple-400/20 blur-2xl" />
      <div className="absolute -bottom-12 -left-12 w-32 h-32 rounded-full bg-gradient-to-br from-secondary-400/20 to-blue-400/20 blur-2xl" />

      <div className="relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-5">
            <motion.span animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
              className="text-4xl">🧸</motion.span>
            <span className="font-outfit font-extrabold text-2xl text-gradient">Lohi Toys</span>
          </Link>
          <h2 className="font-outfit font-extrabold text-3xl text-dark-800 dark:text-white">Join the Fun!</h2>
          <p className="text-black/60 dark:text-white/60 text-sm mt-2">Enter your details to continue to Lohi Toys</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
          {/* Honey-pot inputs to block browser autofill */}
          <div className="absolute opacity-0 -z-50 pointer-events-none h-0 w-0 overflow-hidden" aria-hidden="true">
            <input type="email" name="email" tabIndex="-1" />
            <input type="password" name="password" tabIndex="-1" />
          </div>

          <div className="relative group">
            <HiOutlineMail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400 group-focus-within:text-primary-500 transition-colors" />
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email" className="input-field !pl-12" required autoComplete="email" />
          </div>
          <div className="relative group">
            <HiOutlineLockClosed size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400 group-focus-within:text-primary-500 transition-colors" />
            <input type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password" className="input-field !pl-12 !pr-12" required autoComplete="current-password" />
            <button type="button" onClick={() => setShowPw(!showPw)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-600 transition-colors">
              {showPw ? <HiOutlineEyeOff size={18} /> : <HiOutlineEye size={18} />}
            </button>
          </div>



          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit" disabled={loading}
            className="btn-primary w-full justify-center !py-4 text-lg font-bold shadow-xl shadow-primary-500/20 disabled:opacity-50"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
                Processing...
              </div>
            ) : (
              <>Continue <HiOutlineArrowRight size={18} /></>
            )}
          </motion.button>
        </form>

        <p className="text-center text-xs text-black/40 dark:text-white/40 mt-8 uppercase tracking-widest font-bold">
          Secure Authentication by Lohi Toys
        </p>
      </div>
    </div>
  );
};

export default Login;
