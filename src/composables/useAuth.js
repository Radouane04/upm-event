import { ref } from 'vue';
import { auth, db } from '../firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useRouter } from 'vue-router';

const currentUser = ref(null);
const userProfile = ref(null);
const loading = ref(true);

export default function useAuth() {
  const router = useRouter();

  const register = async (email, password, displayName, role, major) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Store additional user info in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email,
        displayName,
        role, // 'student' or 'club'
        major, // only for students
        createdAt: new Date()
      });

      return user;
    } catch (error) {
      throw error;
    }
  };

  const login = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return userCredential.user;
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      currentUser.value = null;
      userProfile.value = null;
      router.push('/login');
    } catch (error) {
      throw error;
    }
  };

  const fetchUserProfile = async (uid) => {
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      userProfile.value = docSnap.data();
    }
  };

  // Initialize auth listener
  onAuthStateChanged(auth, async (user) => {
    loading.value = true;
    if (user) {
      currentUser.value = user;
      await fetchUserProfile(user.uid);
    } else {
      currentUser.value = null;
      userProfile.value = null;
    }
    loading.value = false;
  });

  return {
    currentUser,
    userProfile,
    loading,
    register,
    login,
    logout
  };
}
