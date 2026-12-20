import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut, type User } from 'firebase/auth';
import {
  auth,
  isFirebaseConfigured,
} from '../services/firebaseClient';
import type { Profile, UserRole } from '../types/domain';

interface AuthContextValue {
  user: User | null;
  profile: Profile | null;
  roles: UserRole[];
  loading: boolean;
  isEmailVerified: boolean;
  isModerator: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  refreshProfile: () => Promise<void>;
  reloadAuthUser: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [roles, setRoles] = useState<UserRole[]>(['user']);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);
  const [verifiedState, setVerifiedState] = useState<boolean>(false);

  const requestId = useRef(0);

  const loadUserData = useCallback(async (firebaseUser: User) => {
    if (auth.currentUser !== firebaseUser) return;
    const id = ++requestId.current;
    const isCurrent = () => id === requestId.current && auth.currentUser === firebaseUser;
    try {
      const { ensureBootstrapProfile, fetchUserProfile, fetchUserRoles } = await import('../services/authService');
      if (!isCurrent()) return;
      await ensureBootstrapProfile(firebaseUser).catch((err) => {
        console.warn('Bootstrap de perfil pendiente:', err);
      });
      if (!isCurrent()) return;
      const [prof, userRoles] = await Promise.all([
        fetchUserProfile(firebaseUser.uid).catch(() => null),
        fetchUserRoles(firebaseUser.uid, firebaseUser.email).catch(() => ['user'] as UserRole[]),
      ]);
      if (!isCurrent()) return;
      setProfile(prof);
      setRoles(userRoles);

      const isAdminUser =
        userRoles.includes('admin') || userRoles.includes('super_admin');
      if (isAdminUser) {
        import('../services/seedService')
          .then(service => isCurrent() ? service.ensureInitialTerritorialSeed() : undefined)
          .catch((err) => {
            console.warn('Semilla territorial inicial pendiente:', err);
          });
      }
    } catch {
      if (!isCurrent()) return;
      setProfile(null);
      setRoles(['user']);
    } finally {
      if (isCurrent()) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    let active = true;

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (!active) return;
      requestId.current++;
      setUser(firebaseUser);
      setVerifiedState(Boolean(firebaseUser));
      setProfile(null);
      setRoles(['user']);
      setLoading(Boolean(firebaseUser));
      if (firebaseUser) void loadUserData(firebaseUser);
    });

    return () => {
      active = false;
      requestId.current++;
      unsubscribe();
    };
  }, [loadUserData]);

  const refreshProfile = useCallback(async () => {
    if (user) {
      await loadUserData(user);
    }
  }, [user, loadUserData]);

  const reloadAuthUser = useCallback(async () => {
    if (auth.currentUser) {
      const refreshed = auth.currentUser;
      await refreshed.reload();
      if (auth.currentUser !== refreshed) return;
      setUser(refreshed);
      setVerifiedState(Boolean(refreshed));
      if (refreshed) {
        await loadUserData(refreshed);
      }
    }
  }, [loadUserData]);

  const signOut = useCallback(async () => {
    if (!isFirebaseConfigured) return;
    await firebaseSignOut(auth);
    if (auth.currentUser) return;
    requestId.current++;
    setLoading(false);
    setUser(null);
    setVerifiedState(false);
    setProfile(null);
    setRoles(['user']);
  }, []);

  const isEmailVerified = verifiedState || Boolean(user);
  const isSuperAdmin = roles.includes('super_admin');
  const isAdmin = isSuperAdmin || roles.includes('admin');
  const isModerator = isAdmin || roles.includes('moderator');

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        roles,
        loading,
        isEmailVerified,
        isModerator,
        isAdmin,
        isSuperAdmin,
        refreshProfile,
        reloadAuthUser,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider.');
  }
  return ctx;
}
