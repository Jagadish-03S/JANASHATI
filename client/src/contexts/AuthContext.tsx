import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

export type Role = 'CITIZEN' | 'VOLUNTEER' | 'NGO' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  isVerified: boolean;
  profile?: {
    preferredLanguage: string;
    district: string;
    city: string;
    address?: string;
    occupation?: string;
    annualIncome?: number;
    gender?: string;
    age?: number;
  };
  organization?: {
    id: string;
    organizationName: string;
    registrationNumber: string;
    verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
    serviceAreas: string;
    contactPhone: string;
  };
  volunteerProfile?: {
    id: string;
    skills: string;
    preferredAreas: string;
    availability: string;
  };
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
  refreshUserProfile: () => Promise<void>;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isNgo: boolean;
  isVolunteer: boolean;
  isCitizen: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('janasathi_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('janasathi_token'));
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUserProfile = async () => {
    try {
      const res = await api.get('/auth/profile');
      if (res.success && res.user) {
        setUser(res.user);
        localStorage.setItem('janasathi_user', JSON.stringify(res.user));
      }
    } catch {
      // If fetching profile fails, user may be logged out
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      refreshUserProfile();
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (email: string, password: string): Promise<User> => {
    const res = await api.post('/auth/login', { email, password });
    if (res.success && res.token && res.user) {
      api.setTokens(res.token, res.refreshToken);
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem('janasathi_user', JSON.stringify(res.user));
      return res.user;
    }
    throw new Error(res.message || 'Login failed');
  };

  const logout = () => {
    api.clearTokens();
    setToken(null);
    setUser(null);
  };

  const updateUser = (data: Partial<User>) => {
    if (user) {
      const updated = { ...user, ...data };
      setUser(updated);
      localStorage.setItem('janasathi_user', JSON.stringify(updated));
    }
  };

  const role = user?.role;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        updateUser,
        refreshUserProfile,
        isAuthenticated: !!user,
        isAdmin: role === 'ADMIN',
        isNgo: role === 'NGO',
        isVolunteer: role === 'VOLUNTEER',
        isCitizen: role === 'CITIZEN',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
