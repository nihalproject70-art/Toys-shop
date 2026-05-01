import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB192mQCFGDMaBuzHStdndAbCGfp3LSqZE",
  authDomain: "toyshop-dfa49.firebaseapp.com",
  projectId: "toyshop-dfa49",
  storageBucket: "toyshop-dfa49.firebasestorage.app",
  messagingSenderId: "96401789205",
  appId: "1:96401789205:web:8bf735b999d16da32d591c",
  measurementId: "G-NRL23XKFL4"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
