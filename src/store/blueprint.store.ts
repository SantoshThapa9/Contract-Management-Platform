import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type FieldType = 'text' | 'date' | 'signature' | 'checkbox';

export interface BlueprintField {
  id: string;
  type: FieldType;
  label: string;
  index: number;
  required?: boolean;
}

export interface Blueprint {
  id: string;
  name: string;
  description?: string;
  fields: BlueprintField[];
  createdAt: string;
  updatedAt: string;
}

interface BlueprintStore {
  blueprints: Blueprint[];
  addBlueprint: (blueprint: Omit<Blueprint, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateBlueprint: (id: string, updates: Partial<Blueprint>) => void;
  deleteBlueprint: (id: string) => void;
  getBlueprint: (id: string) => Blueprint | undefined;
}

export const useBlueprintStore = create<BlueprintStore>()(
  persist(
    (set, get) => ({
      blueprints: [],

      addBlueprint: (blueprintData) => {
        const id = `blueprint-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const now = new Date().toISOString();
        const newBlueprint: Blueprint = {
          ...blueprintData,
          id,
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          blueprints: [...state.blueprints, newBlueprint],
        }));

        return id;
      },

      updateBlueprint: (id, updates) => {
        set((state) => ({
          blueprints: state.blueprints.map((bp) =>
            bp.id === id
              ? { ...bp, ...updates, updatedAt: new Date().toISOString() }
              : bp
          ),
        }));
      },

      deleteBlueprint: (id) => {
        set((state) => ({
          blueprints: state.blueprints.filter((bp) => bp.id !== id),
        }));
      },

      getBlueprint: (id) => {
        return get().blueprints.find((bp) => bp.id === id);
      },
    }),
    {
      name: 'blueprint-storage',
    }
  )
);
