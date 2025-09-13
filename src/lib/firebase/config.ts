import { initializeApp, getApps } from 'firebase/app';

const firebaseConfig = {
  projectId: "studio-5680668782-4b098",
  appId: "1:420942209949:web:0dbedbd7a365a546094574",
  storageBucket: "studio-5680668782-4b098.firebasestorage.app",
  apiKey: "AIzaSyAFrzFJ4MMYsSUV-VQ6ljHpTfZGs5lbicY",
  authDomain: "studio-5680668782-4b098.firebaseapp.com",
  messagingSenderId: "420942209949",
};

// Initialize Firebase
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
