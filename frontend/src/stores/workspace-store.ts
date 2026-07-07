import { create } from 'zustand';
import { type Workspace } from '@/types';

interface WorkspaceState {
  workspaces: Workspace[];
  activeWorkspaceId: string | null;
  activeWorkspace: Workspace | null;

  setActiveWorkspace: (id: string) => void;
  setWorkspaces: (workspaces: Workspace[]) => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  workspaces: [],
  activeWorkspaceId: null,
  activeWorkspace: null,

  setActiveWorkspace: (id: string) => {
    const workspace = get().workspaces.find((w) => w.id === id) ?? null;
    set({ activeWorkspaceId: id, activeWorkspace: workspace });
  },

  setWorkspaces: (workspaces: Workspace[]) =>
    set((state) => ({
      workspaces,
      activeWorkspace:
        workspaces.find((workspace) => workspace.id === state.activeWorkspaceId) ??
        workspaces[0] ??
        null,
      activeWorkspaceId:
        state.activeWorkspaceId && workspaces.some((workspace) => workspace.id === state.activeWorkspaceId)
          ? state.activeWorkspaceId
          : workspaces[0]?.id ?? null,
    })),
}));
