import { create } from 'zustand';
import { mockWorkspaces } from '@/services/mock-data';
import { type Workspace } from '@/types';

interface WorkspaceState {
  workspaces: Workspace[];
  activeWorkspaceId: string | null;
  activeWorkspace: Workspace | null;

  setActiveWorkspace: (id: string) => void;
  setWorkspaces: (workspaces: Workspace[]) => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  workspaces: mockWorkspaces,
  activeWorkspaceId: mockWorkspaces[0]?.id ?? null,
  activeWorkspace: mockWorkspaces[0] ?? null,

  setActiveWorkspace: (id: string) => {
    const workspace = get().workspaces.find((w) => w.id === id) ?? null;
    set({ activeWorkspaceId: id, activeWorkspace: workspace });
  },

  setWorkspaces: (workspaces: Workspace[]) => set({ workspaces }),
}));
