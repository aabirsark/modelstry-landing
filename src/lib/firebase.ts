import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, collection, addDoc, query, where, getDocs, serverTimestamp } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyB9WHOWwSrUvWzBDAUgmZVi--0mkC_XIZU",
  authDomain: "modelstry-b0354.firebaseapp.com",
  projectId: "modelstry-b0354",
  storageBucket: "modelstry-b0354.firebasestorage.app",
  messagingSenderId: "759194653045",
  appId: "1:759194653045:web:377691cf1bb03e12d1833c"
};

// Initialize Firebase App (Singleton Pattern for Next.js SSR/CSR)
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export interface WaitlistSubmissionData {
  fullName: string;
  email: string;
  phone: string;
  state: string;
  city: string;
  instagram: string;
  hearAbout: string;
}

/**
 * Submit waitlist registration form entry to Firestore collection 'waitlist'
 * Ensures registration with the same phone number does NOT already exist.
 */
export async function submitWaitlistRegistration(data: WaitlistSubmissionData) {
  try {
    const cleanPhone = data.phone.trim();
    if (!cleanPhone) {
      throw new Error("Phone number is required.");
    }

    const cleanEmail = data.email.trim().toLowerCase();
    if (!cleanEmail) {
      throw new Error("Email address is required.");
    }

    // 1. Query Firestore waitlist collection to check if phone number already exists
    const waitlistRef = collection(db, "waitlist");
    const q = query(waitlistRef, where("phone", "==", cleanPhone));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      const err = new Error("This phone number is already registered on the waitlist.");
      (err as any).code = "PHONE_ALREADY_EXISTS";
      throw err;
    }

    // 2. Insert new waitlist submission
    const docRef = await addDoc(waitlistRef, {
      fullName: data.fullName.trim(),
      email: cleanEmail,
      phone: cleanPhone,
      state: data.state,
      city: data.city,
      instagram: data.instagram.trim(),
      hearAbout: data.hearAbout,
      createdAt: serverTimestamp(),
      userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : 'server',
      status: 'pending'
    });

    return { success: true, id: docRef.id };
  } catch (error: any) {
    console.error("Error in submitWaitlistRegistration:", error);
    throw error;
  }
}

export { app, db, auth };
