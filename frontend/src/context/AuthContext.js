import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  createUserWithEmailAndPassword
} from 'firebase/auth';
import { auth } from '../lib/firebase';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = async (email, password) => {
    try {
      // For demo purposes, simulate login if credentials match
      if (email === 'kailed@niad.com' && password === '123456789') {
        const mockUser = {
          uid: 'demo-user-123',
          email: 'kailed@niad.com',
          getIdToken: async () => 'demo-token'
        };
        setUser(mockUser);
        return mockUser;
      } else {
        // Try Firebase authentication
        const result = await signInWithEmailAndPassword(auth, email, password);
        return result.user;
      }
    } catch (error) {
      // If Firebase fails, but credentials are correct, use demo mode
      if (email === 'kailed@niad.com' && password === '123456789') {
        const mockUser = {
          uid: 'demo-user-123',
          email: 'kailed@niad.com',
          getIdToken: async () => 'demo-token'
        };
        setUser(mockUser);
        return mockUser;
      }
      throw error;
    }
  };

  const signup = async (email, password) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      return result.user;
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      throw error;
    }
  };

  const value = {
    user,
    loading,
    login,
    signup,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};