import React, { createContext, useContext, useState, useEffect } from 'react';

export interface AuthUser {
  userId: string;
  fullName: string;
  imageUrl: string;
  email: string;
  isAuthenticated: boolean;
  isClerk: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (email: string, password: string, fullName: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  sandboxProfiles?: any[];
  activeSandboxProfileId?: string;
  switchSandboxProfile?: (profileId: string) => void;
}

const AuthContext = createContext<AuthUser | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<{ id: string; email: string; fullName: string } | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // Load JWT and verify user on startup
  useEffect(() => {
    async function checkAuth() {
      const token = localStorage.getItem('estateos_jwt');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const userData = await response.json();
          setUser({ id: userData.id, email: userData.email, fullName: userData.fullName });
          setIsAuthenticated(true);
        } else {
          // Token expired or invalid
          localStorage.removeItem('estateos_jwt');
          setUser(null);
          setIsAuthenticated(false);
        }
      } catch (err) {
        console.error('Failed to authenticate with backend:', err);
      } finally {
        setLoading(false);
      }
    }

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('estateos_jwt', data.token);
        setUser({ id: data.user.userId, email: data.user.email, fullName: data.user.fullName });
        setIsAuthenticated(true);
        // Dispatch event so that other elements (like properties sync) know authentication changed
        window.dispatchEvent(new CustomEvent('estateos-owner-changed', { detail: data.user.userId }));
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Login failed.' };
      }
    } catch (err: any) {
      console.error('Login request error:', err);
      return { success: false, error: 'Network error. Make sure the server is running.' };
    }
  };

  const signup = async (email: string, password: string, fullName: string) => {
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, fullName }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('estateos_jwt', data.token);
        setUser({ id: data.user.userId, email: data.user.email, fullName: data.user.fullName });
        setIsAuthenticated(true);
        // Dispatch event so that other elements know authentication changed
        window.dispatchEvent(new CustomEvent('estateos-owner-changed', { detail: data.user.userId }));
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Registration failed.' };
      }
    } catch (err: any) {
      console.error('Signup request error:', err);
      return { success: false, error: 'Network error. Make sure the server is running.' };
    }
  };

  const logout = () => {
    localStorage.removeItem('estateos_jwt');
    setUser(null);
    setIsAuthenticated(false);
    window.dispatchEvent(new CustomEvent('estateos-mock-logout'));
  };

  const authValue: AuthUser = {
    userId: user?.id || '',
    fullName: user?.fullName || 'Guest User',
    imageUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${user?.fullName || 'Guest'}`, // Beautiful avatar based on name
    email: user?.email || '',
    isAuthenticated,
    isClerk: false,
    loading,
    login,
    signup,
    logout,
    sandboxProfiles: [],
    activeSandboxProfileId: '',
    switchSandboxProfile: () => {}
  };

  return (
    <AuthContext.Provider value={authValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export const isClerkConfigured = false;
export const sandboxProfiles: any[] = [];
export const activeSandboxProfileId = '';
export const switchSandboxProfile = (profileId: string) => {};
