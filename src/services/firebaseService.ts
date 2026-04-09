import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  limit,
  Timestamp,
  addDoc,
  where,
  or
} from 'firebase/firestore';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { db, auth } from '../firebase';

// --- Auth ---
let loginPromise: Promise<User> | null = null;

export const loginWithGoogle = async () => {
  if (loginPromise) return loginPromise;

  const provider = new GoogleAuthProvider();
  try {
    loginPromise = signInWithPopup(auth, provider).then(result => result.user);
    const user = await loginPromise;
    return user;
  } catch (error) {
    console.error("Login Error:", error);
    throw error;
  } finally {
    loginPromise = null;
  }
};

export const logout = () => signOut(auth);

export const subscribeToAuth = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

// --- Athletes ---
export const saveAthleteProfile = async (uid: string, data: any) => {
  const athleteRef = doc(db, 'athletes', uid);
  await setDoc(athleteRef, {
    ...data,
    uid,
    updatedAt: Timestamp.now()
  }, { merge: true });
};

export const subscribeToAthlete = (uid: string, callback: (data: any) => void) => {
  return onSnapshot(doc(db, 'athletes', uid), (doc) => {
    if (doc.exists()) {
      callback(doc.data());
    }
  });
};

export const subscribeToAllAthletes = (callback: (athletes: any[]) => void) => {
  const q = query(collection(db, 'athletes'), limit(10));
  return onSnapshot(q, (snapshot) => {
    const athletes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(athletes);
  });
};

// --- Opportunities ---
export const saveOpportunity = async (data: any) => {
  await addDoc(collection(db, 'opportunities'), {
    ...data,
    createdAt: Timestamp.now()
  });
};

export const subscribeToOpportunities = (callback: (opps: any[]) => void) => {
  const q = query(collection(db, 'opportunities'), orderBy('createdAt', 'desc'), limit(20));
  return onSnapshot(q, (snapshot) => {
    const opps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(opps);
  });
};

// --- Videos ---
export const saveVideo = async (uid: string, data: any) => {
  await addDoc(collection(db, 'videos'), {
    ...data,
    uid,
    createdAt: Timestamp.now(),
    views: 0
  });
};

export const subscribeToVideos = (callback: (videos: any[]) => void) => {
  const q = query(collection(db, 'videos'), orderBy('createdAt', 'desc'), limit(20));
  return onSnapshot(q, (snapshot) => {
    const videos = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(videos);
  });
};

// --- Applications ---
export const saveApplication = async (athleteId: string, opportunityId: string) => {
  await addDoc(collection(db, 'applications'), {
    athleteId,
    opportunityId,
    status: 'pending',
    createdAt: Timestamp.now()
  });
};

export const subscribeToUserApplications = (uid: string, callback: (apps: any[]) => void) => {
  const q = query(collection(db, 'applications'), where('athleteId', '==', uid));
  return onSnapshot(q, (snapshot) => {
    const apps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(apps);
  });
};

// --- Messages ---
export const sendMessage = async (senderId: string, receiverId: string, text: string) => {
  await addDoc(collection(db, 'messages'), {
    senderId,
    receiverId,
    text,
    timestamp: Timestamp.now()
  });
};

export const subscribeToChat = (uid: string, otherId: string, callback: (messages: any[]) => void) => {
  // Filter by messages where the current user is either sender or receiver
  // This prevents leaking other users' private messages.
  const q = query(
    collection(db, 'messages'),
    or(where('senderId', '==', uid), where('receiverId', '==', uid)),
    orderBy('timestamp', 'asc')
  );
  
  return onSnapshot(q, (snapshot) => {
    const msgs = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter((m: any) => 
        (m.senderId === uid && m.receiverId === otherId) || 
        (m.senderId === otherId && m.receiverId === uid)
      );
    callback(msgs);
  });
};
