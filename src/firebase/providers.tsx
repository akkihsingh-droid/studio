'use client';

import React, {createContext, useContext, useEffect, useState} from 'react';
import {
  getAuth,
  onAuthStateChanged,
  type User as FirebaseUser,
  createUserWithEmailAndPassword,
  sendEmailVerification,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  type Firestore,
} from 'firebase/firestore';
import {firebaseApp} from './config';
import type {AuthContextType, UserCredentials} from './types';

export const FirebaseContext = createContext<{
  auth: ReturnType<typeof getAuth>;
  db: Firestore;
} | null>(null);
const AuthContext = createContext<AuthContextType | null>(null);

export function FirebaseClientProvider({children}: {children: React.ReactNode}) {
  const auth = getAuth(firebaseApp);
  const db = getFirestore(firebaseApp);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, user => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth]);

  const signUp = async ({email, password}: UserCredentials) => {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    await sendEmailVerification(userCredential.user);

    // Create user profile in Firestore
    await setDoc(doc(db, 'users', userCredential.user.uid), {
      id: userCredential.user.uid,
      email: userCredential.user.email,
      name: userCredential.user.email?.split('@')[0] || 'New User',
      avatar: `https://i.pravatar.cc/150?u=${userCredential.user.uid}`,
    });

    return userCredential;
  };

  return (
    <FirebaseContext.Provider value={{auth, db}}>
      <AuthContext.Provider value={{user, loading, signUp}}>
        {children}
      </AuthContext.Provider>
    </FirebaseContext.Provider>
  );
}

export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (!context) {
    throw new Error(
      'useFirebase must be used within a FirebaseClientProvider'
    );
  }
  return context;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
