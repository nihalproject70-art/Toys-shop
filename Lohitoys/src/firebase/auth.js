import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { auth } from './config';

const googleProvider = new GoogleAuthProvider();

export const signUp = async (email, password, displayName) => {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(result.user, { displayName });
  return result.user;
};

export const signIn = async (email, password) => {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
};

export const signInOrSignUp = async (email, password) => {
  try {
    // Try to sign in
    const result = await signInWithEmailAndPassword(auth, email, password);
    return { user: result.user, isNewUser: false };
  } catch (error) {
    // If user not found, try to sign up
    // Note: Firebase may return 'auth/user-not-found' or 'auth/invalid-credential' depending on security settings
    if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
      try {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        return { user: result.user, isNewUser: true };
      } catch (signUpError) {
        // If it still fails (e.g. password too weak), throw the signup error
        throw signUpError;
      }
    }
    // Re-throw if it's another error (like wrong password for existing user)
    throw error;
  }
};

export const signInWithGoogle = async () => {
  // Check if we are on mobile
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  
  if (isMobile) {
    return await signInWithRedirect(auth, googleProvider);
  } else {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  }
};

export const handleRedirectResult = async () => {
  try {
    const result = await getRedirectResult(auth);
    return result?.user;
  } catch (error) {
    console.error("Error getting redirect result:", error);
    throw error;
  }
};

export const signOut = async () => {
  await firebaseSignOut(auth);
};

export const resetPassword = async (email) => {
  await sendPasswordResetEmail(auth, email);
};

export const onAuthChange = (callback) => {
  return onAuthStateChanged(auth, callback);
};
