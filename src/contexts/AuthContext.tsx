import React, { createContext, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/api';

type AppRole = 'admin' | 'doctor' | 'nurse' | 'lab_technician' | 'patient';

// Helper to check nurse access
const checkNurseAccess = () => {
  if (typeof window === 'undefined') return true;
  const saved = localStorage.getItem('nurse_schedules');
  if (!saved) return true;

  const schedules = JSON.parse(saved);
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const isShiftActive = schedules.some((nurse: { start: string; end: string }) => {
    const [startH, startM] = nurse.start.split(':').map(Number);
    const [endH, endM] = nurse.end.split(':').map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;

    if (startMinutes <= endMinutes) {
      return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
    } else {
      return currentMinutes >= startMinutes || currentMinutes <= endMinutes;
    }
  });

  return isShiftActive;
};

interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: AppRole;
}

interface AuthContextType {
  user: User | null;
  role: AppRole | null;
  loading: boolean;
  signUp: (email: string, password: string, firstName?: string, lastName?: string, role?: AppRole) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string, selectedRole?: AppRole) => Promise<{ error: Error | null, mfaRequired?: boolean }>;
  signOut: () => Promise<void>;
  switchRole: (role: AppRole) => void;
  // Deprecated/Stubbed
  session?: Record<string, unknown> | null;
  profile?: (User & { first_name?: string; last_name?: string;[key: string]: any }) | null;
  mfaRequired?: boolean;
  mfaVerified?: boolean;
  verifyMFA?: (email: string, code: string) => Promise<{ error: Error | null }>;
  refreshProfile?: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  console.log("AuthProvider rendering (MongoDB Backend)");
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [loading, setLoading] = useState(true);

  // Load User from LocalStorage on mount
  useEffect(() => {
    const loadUser = () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (storedToken && storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);

          // Restore role if saved, else default to user role
          const savedRole = localStorage.getItem('app_role') as AppRole;
          setRole(savedRole || parsedUser.role);
        } catch (e) {
          console.error("Failed to parse stored user", e);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      setLoading(false);
    };
    loadUser();
  }, []);

  const signUp = async (email: string, password: string, firstName?: string, lastName?: string, role: AppRole = 'patient') => {
    try {
      const res = await api.post('/auth/register', { email, password, firstName, lastName, role });
      localStorage.setItem('token', res.token);
      localStorage.setItem('user', JSON.stringify(res.user));

      setUser(res.user);
      setRole(res.user.role);
      toast.success('Registration successful!');
      return { error: null };
    } catch (error) {
      console.error('Sign Up Error:', error);
      toast.error((error as Error).message || 'Registration Failed');
      return { error: error as Error };
    }
  };

  const handleLoginSuccess = (resKey: any, selectedRole?: AppRole) => {
    // Safety check: ensure 'user' object exists in response
    if (!resKey || !resKey.user) {
      console.error("Critical: Login response missing user data", resKey);
      throw new Error("Invalid server response. Please try again.");
    }

    const loggedInUser: User = resKey.user;

    console.log("Processing Login for:", loggedInUser); // Debug log

    // NURSE ACCESS LIMIT (Moved to Backend or robust async check)
    // We rely on the backend to reject login or we can implement an async check here if needed.
    // For now, removing the synchronous mock check as we are switching to DB-based schedules.

    localStorage.setItem('token', resKey.token);
    localStorage.setItem('user', JSON.stringify(loggedInUser));

    setUser(loggedInUser);
    setRole(loggedInUser.role);

    if (selectedRole) {
      setRole(selectedRole);
      localStorage.setItem('app_role', selectedRole);
    }

    toast.success(`Logged in as ${loggedInUser.role}`);
  };

  const signIn = async (email: string, password: string, selectedRole?: AppRole) => {
    try {
      // 1. Authenticate with Backend
      const res = await api.post('/auth/login', { email, password });

      // MFA Check
      if (res.mfaRequired) {
        return { error: null, mfaRequired: true };
      }

      // 2. Complete Login
      handleLoginSuccess(res, selectedRole);
      return { error: null };
    } catch (error) {
      console.error('Login Error:', error);
      toast.error((error as Error).message || 'Login Failed');
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('app_role');
    setUser(null);
    setRole(null);
    toast.info('Signed out');
  };

  const switchRole = (newRole: AppRole) => {
    setRole(newRole);
    localStorage.setItem('app_role', newRole);
    toast.info(`Switched view to ${newRole}`);
  };

  const verifyMFA = async (email: string, code: string) => {
    try {
      const res = await api.post('/auth/verify-mfa', { email, otp: code });
      handleLoginSuccess(res);
      return { error: null };
    } catch (error) {
      toast.error((error as Error).message || 'MFA Failed');
      return { error: error as Error };
    }
  };
  const refreshProfile = async () => { };

  return (
    <AuthContext.Provider value={{
      user,
      role,
      loading,
      signUp,
      signIn,
      signOut,
      switchRole,
      // Stubs
      session: user ? { user } : null,
      profile: user ? { ...user, first_name: user.firstName, last_name: user.lastName } : null,
      mfaRequired: false,
      mfaVerified: true,
      verifyMFA,
      refreshProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};
