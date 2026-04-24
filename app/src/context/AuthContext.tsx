import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import type { User, UserRole, AuthState } from '@/types';
import { fetchApi } from '@/lib/api';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  hasRole: (role: UserRole | UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);



export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    // Start as loading if a token exists — prevents flash of landing/login page
    isLoading: !!localStorage.getItem('access_token'),
  });

  // Check for existing token on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('access_token');
      if (token) {
        try {
          setState(prev => ({ ...prev, isLoading: true }));
          const res = await fetchApi('/auth/me/');
          
          if (res.ok) {
            const userData = await res.json();
            // Map backend user to frontend user type if needed
            const user: User = {
                id: userData.id,
                username: userData.username,
                email: userData.email,
                role: userData.role as UserRole,
                avatar: userData.avatar,
                createdAt: new Date(userData.created_at),
                lastLogin: userData.last_login ? new Date(userData.last_login) : new Date(),
                isActive: userData.is_active
            };

            setState({
              user,
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
             // Token invalid
             localStorage.removeItem('access_token');
             localStorage.removeItem('refresh_token');
             setState(prev => ({ ...prev, isLoading: false, isAuthenticated: false, user: null }));
          }
        } catch (error) {
            console.error(error);
            setState(prev => ({ ...prev, isLoading: false }));
        }
      }
    };
    checkAuth();
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    setState(prev => ({ ...prev, isLoading: true }));
    
    try {
        const res = await fetchApi('/auth/login/', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });

        if (res.ok) {
            const data = await res.json();
            localStorage.setItem('access_token', data.access_token);
            localStorage.setItem('refresh_token', data.refresh_token);
            
            const userData = data.user;
            const user: User = {
                id: userData.id,
                username: userData.username,
                email: userData.email,
                role: userData.role as UserRole,
                avatar: userData.avatar,
                createdAt: new Date(userData.created_at),
                lastLogin: userData.last_login ? new Date(userData.last_login) : new Date(),
                isActive: userData.is_active
            };

            setState({
                user,
                isAuthenticated: true,
                isLoading: false,
            });
            return true;
        } else {
            const errorText = await res.text();
            console.error("Login API Error:", res.status, res.statusText, errorText);
        }
    } catch (error) {
        console.error("Login Network/System Error:", error);
    }
    
    setState(prev => ({ ...prev, isLoading: false }));
    return false;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    // Ideally call API to logout server-side too
    setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  }, []);

  const hasRole = useCallback((role: UserRole | UserRole[]): boolean => {
    if (!state.user) return false;
    if (Array.isArray(role)) {
      return role.includes(state.user.role);
    }
    return state.user.role === role;
  }, [state.user]);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, hasRole }}>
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
