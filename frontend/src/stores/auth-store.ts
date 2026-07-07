import { create } from 'zustand';
import { type User } from '@/types';
import { login as loginRequest } from '@/services/api';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
}

function applySession(set: (state: Partial<AuthState>) => void, user: User, token: string) {
  set({
    user,
    token,
    isAuthenticated: true,
    isLoading: false,
  });
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,

  login: async (email: string, password: string) => {
    set({ isLoading: true });

    try {
      const session = await loginRequest(email, password);
      applySession(set, session.user as User, session.token);
    } catch {
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
      throw new Error('Login failed');
    }
  },

  loginWithGoogle: async () => {
    set({ isLoading: true });

    try {
      const session = await loginRequest('sarah.chen@acme.com', 'google-oauth-demo');
      applySession(set, session.user as User, session.token);
    } catch {
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
      throw new Error('Google login failed');
    }
  },

  logout: () => {
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    });
  },

  setUser: (user: User) => set({ user }),
}));
