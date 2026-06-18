import { create } from 'zustand';
import { type User } from '@/types';
import { mockCurrentUser } from '@/services/mock-data';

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

export const useAuthStore = create<AuthState>((set) => ({
  // Default to logged-in for demo
  user: mockCurrentUser,
  token: 'demo-jwt-token',
  isAuthenticated: true,
  isLoading: false,

  login: async (_email: string, _password: string) => {
    set({ isLoading: true });
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 800));
    set({
      user: mockCurrentUser,
      token: 'demo-jwt-token',
      isAuthenticated: true,
      isLoading: false,
    });
  },

  loginWithGoogle: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 1000));
    set({
      user: mockCurrentUser,
      token: 'demo-google-jwt-token',
      isAuthenticated: true,
      isLoading: false,
    });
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
