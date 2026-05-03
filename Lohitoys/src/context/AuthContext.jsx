import { createContext, useContext, useState, useEffect, useRef } from 'react';
import { onAuthChange } from '../firebase/auth';
import { getUserProfile, createUserProfile } from '../firebase/firestore';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  // Track last known UID — prevents isAdmin flickering to false during profile reload
  const lastUidRef = useRef(null);

  useEffect(() => {
    const unsubscribe = onAuthChange(async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        lastUidRef.current = firebaseUser.uid;

        try {
          let profile = await getUserProfile(firebaseUser.uid);
          if (!profile) {
            // Brand new user — create their profile
            await createUserProfile(firebaseUser.uid, {
              name: firebaseUser.displayName || '',
              email: firebaseUser.email,
              photoURL: firebaseUser.photoURL || '',
              phone: '',
              address: '',
            });
            profile = await getUserProfile(firebaseUser.uid);
          }
          setUserProfile(profile);
          // 🛡️ SECURITY LOCK: Only grant admin if role is 'admin' AND/OR email is the super admin
          if (profile) {
            const isOwner = firebaseUser.email === 'dharshlohith@gmail.com';
            setIsAdmin(profile.role === 'admin' || isOwner);
          }
        } catch (error) {
          console.error('Error fetching user profile:', error);
        }
      } else {
        // User signed out — clear all state
        lastUidRef.current = null;
        setUser(null);
        setUserProfile(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const refreshProfile = async () => {
    if (user) {
      const profile = await getUserProfile(user.uid);
      setUserProfile(profile);
      if (profile) {
        const isOwner = user.email === 'dharshlohith@gmail.com';
        setIsAdmin(profile.role === 'admin' || isOwner);
      }
    }
  };

  const value = {
    user,
    userProfile,
    isAdmin,
    loading,
    refreshProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
