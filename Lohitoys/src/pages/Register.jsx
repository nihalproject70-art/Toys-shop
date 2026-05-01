import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signUp, signInWithGoogle } from '../firebase/auth';
import { createUserProfile } from '../firebase/firestore';
import toast from 'react-hot-toast';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineEye, HiOutlineEyeOff, HiOutlineUser } from 'react-icons/hi';
import { FcGoogle } from 'react-icons/fc';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { toast.error('Please fill all fields'); return; }
    if (form.password.length < 6) { toast.error('Password must be 6+ characters'); return; }
    if (form.password !== form.confirmPassword) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      const user = await signUp(form.email, form.password, form.name);
      await createUserProfile(user.uid, { name: form.name, email: form.email, photoURL: '', phone: '', address: '' });
      toast.success('Account created! 🎉');
      navigate('/');
    } catch (err) {
      toast.error(err.message?.includes('email-already') ? 'Email already in use' : 'Registration failed');
    }
    setLoading(false);
  };

  const handleGoogle = async () => {
    try {
      await signInWithGoogle();
      toast.success('Welcome! 🎉');
      navigate('/');
    } catch (err) { toast.error('Google sign-in failed'); }
  };

  return (
    <div className="glass-card p-8">
      <div className="text-center mb-6">
        <Link to="/" className="inline-flex items-center gap-2 mb-4">
          <span className="text-3xl">🧸</span>
          <span className="font-outfit font-bold text-2xl text-gradient">LohoToys</span>
        </Link>
        <h2 className="font-outfit font-bold text-2xl text-dark-800 dark:text-white">Create Account</h2>
        <p className="text-dark-400 text-sm mt-1">Join LohoToys today</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <HiOutlineUser size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
          <input name="name" value={form.name} onChange={handleChange} placeholder="Full Name" className="input-field !pl-11" required />
        </div>
        <div className="relative">
          <HiOutlineMail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
          <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Email" className="input-field !pl-11" required />
        </div>
        <div className="relative">
          <HiOutlineLockClosed size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
          <input name="password" type={showPw ? 'text' : 'password'} value={form.password} onChange={handleChange}
            placeholder="Password (min 6 chars)" className="input-field !pl-11 !pr-11" required />
          <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-400">
            {showPw ? <HiOutlineEyeOff size={18} /> : <HiOutlineEye size={18} />}
          </button>
        </div>
        <div className="relative">
          <HiOutlineLockClosed size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
          <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange}
            placeholder="Confirm Password" className="input-field !pl-11" required />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full justify-center disabled:opacity-50">
          {loading ? 'Creating Account...' : 'Create Account'}
        </button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <hr className="flex-1 border-dark-200 dark:border-dark-700" />
        <span className="text-xs text-dark-400">OR</span>
        <hr className="flex-1 border-dark-200 dark:border-dark-700" />
      </div>

      <button onClick={handleGoogle}
        className="w-full flex items-center justify-center gap-3 px-6 py-3 rounded-xl border border-dark-200 dark:border-dark-600 hover:bg-dark-50 dark:hover:bg-dark-700 font-medium text-sm transition-colors">
        <FcGoogle size={20} /> Continue with Google
      </button>

      <p className="text-center text-sm text-dark-400 mt-6">
        Already have an account? <Link to="/login" className="text-primary-500 font-semibold hover:text-primary-600">Sign In</Link>
      </p>
    </div>
  );
};

export default Register;
