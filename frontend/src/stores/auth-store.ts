import { create } from 'zustand';
import { type User } from '@/types';
import { login as loginRequest, logout as logoutRequest } from '@/services/api';

interface AuthState {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,

  login: async (email, password) => {
    const { user } = await loginRequest(email, password);
    set({ user });
  },

  // Only the server can clear the HttpOnly cookie, so a failed request keeps the user signed in.
  logout: async () => {
    await logoutRequest();
    set({ user: null });
  },

  setUser: (user) => set({ user }),
}));
