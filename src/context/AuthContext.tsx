import {
  createContext,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import {
  apiRequest,
  saveAuthToken,
  clearAuthToken,
  type AuthUser,
} from '@/lib/api';

export interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

interface AuthResponse {
  user: AuthUser;
}

interface LoginResponse {
  message: string;
  token: string;
  token_type: string;
  expires_at: string;
  user: AuthUser;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      if (!sessionStorage.getItem('kilo_admin_token')) {
        setUser(null);
        return;
      }

      const response = await apiRequest<AuthResponse>('/api/user');
      setUser(response.user);
    } catch {
      clearAuthToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = async (
    email: string,
    password: string
  ): Promise<AuthUser> => {
    const response = await apiRequest<LoginResponse>('/api/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    saveAuthToken(response.token);
    setUser(response.user);

    return response.user;
  };

  const logout = async (): Promise<void> => {
    try {
      await apiRequest<{ message: string }>('/api/logout', {
        method: 'POST',
      });
    } finally {
      clearAuthToken();
      setUser(null);
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    isAuthenticated: user !== null,
    login,
    logout,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
