import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { signIn, signInWithGoogle, handleRedirectResult } from '../firebase/auth';
import { getUserProfile } from '../firebase/firestore';
import toast from 'react-hot-toast';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineEye, HiOutlineEyeOff, HiOutlineArrowRight } from 'react-icons/hi';
import { FcGoogle } from 'react-icons/fc';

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

  useEffect(() => {
    const checkRedirect = async () => {
      try {
        const user = await handleRedirectResult();
        if (user) {
          toast.success('Welcome back! 🎉');
          await redirectAfterLogin(user, navigate);
        }
      } catch (err) {
        console.error("Redirect login error:", err);
        toast.error('Google sign-in failed');
      }
    };
    checkRedirect();
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Please fill all fields'); return; }
    setLoading(true);
    try {
      const user = await signIn(email, password);
      toast.success('Welcome back! 🎉');
      await redirectAfterLogin(user, navigate);
    } catch (err) {
      toast.error(err.message?.includes('invalid') ? 'Invalid email or password' : 'Login failed. Try again.');
    }
    setLoading(false);
  };

  const handleGoogle = async () => {
    try {
      const user = await signInWithGoogle();
      toast.success('Welcome! 🎉');
      await redirectAfterLogin(user, navigate);
    }
    catch (err) { toast.error('Google sign-in failed'); }
  };

  return (
    <div className="glass-card p-8 md:p-10 relative overflow-hidden">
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
          <h2 className="font-outfit font-extrabold text-2xl text-dark-800 dark:text-white">Welcome Back!</h2>
          <p className="text-black dark:text-white text-sm mt-1.5">Sign in to continue your shopping journey</p>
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
            className="btn-primary w-full justify-center !py-3.5 disabled:opacity-50"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
                Signing in...
              </div>
            ) : (
              <>Sign In <HiOutlineArrowRight size={16} /></>
            )}
          </motion.button>
        </form>

        {/* Divider */}
        <div className="my-7 flex items-center gap-4">
          <div className="flex-1 divider-gradient h-px" />
          <span className="text-[11px] text-black dark:text-white uppercase tracking-wider font-medium">or continue with</span>
          <div className="flex-1 divider-gradient h-px" />
        </div>

        {/* Google */}
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={handleGoogle}
          className="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-2xl 
            border border-dark-200/80 dark:border-dark-600/60
            bg-white/50 dark:bg-dark-800/50
            hover:bg-white dark:hover:bg-dark-700
            hover:shadow-md
            font-medium text-sm text-black dark:text-white transition-all duration-300"
        >
          <FcGoogle size={20} /> Continue with Google
        </motion.button>

        <p className="text-center text-sm text-black dark:text-white mt-7">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary-500 font-bold hover:text-primary-600 transition-colors">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
