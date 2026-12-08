import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  GoogleAuthProvider, createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail,
  signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile, type Auth, type User,
} from 'firebase/auth';
import { auth } from '../lib/firebase';

interface AuthCtx {
  user: User | null;
  loading: boolean;
  signIn(email: string, password: string): Promise<void>;
  signUp(name: string, email: string, password: string): Promise<void>;
  google(): Promise<void>;
  reset(email: string): Promise<void>;
  logout(): Promise<void>;
}
const Ctx = createContext<AuthCtx | null>(null);
const need = (): Auth => { if (!auth) throw new Error('Firebase is not configured'); return auth; };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(Boolean(auth));
  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (u) => { setUser(u); setLoading(false); }, () => setLoading(false));
  }, []);
  const value = useMemo<AuthCtx>(() => ({
    user, loading,
    signIn: async (e, p) => { await signInWithEmailAndPassword(need(), e, p); },
    signUp: async (n, e, p) => { const c = await createUserWithEmailAndPassword(need(), e, p); await updateProfile(c.user, { displayName: n }); },
    google: async () => { await signInWithPopup(need(), new GoogleAuthProvider()); },
    reset: async (e) => { await sendPasswordResetEmail(need(), e); },
    logout: async () => { await signOut(need()); },
  }), [user, loading]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth must be used inside AuthProvider');
  return c;
}
