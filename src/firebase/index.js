import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyDRVmeD8U8nOmg3STYoPo7uMgD06n6o_TQ",
  authDomain: "upm-event-final.firebaseapp.com",
  projectId: "upm-event-final",
  storageBucket: "upm-event-final.firebasestorage.app",
  messagingSenderId: "560737035108",
  appId: "1:560737035108:web:5bf511400fb3aed8855071"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
