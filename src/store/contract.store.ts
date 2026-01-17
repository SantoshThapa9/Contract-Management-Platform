import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ContractStatus, canTransitionTo } from '@/utils/lifecycle';
import { Blueprint } from './blueprint.store';

export interface ContractFieldValue {
  fieldId: string;
  value: string | boolean | Date | null;
}

export interface Contract {
  id: string;
  name: string;
  blueprintId: string;
  blueprintName: string;
  status: ContractStatus;
  fieldValues: ContractFieldValue[];
  createdAt: string;
  updatedAt: string;
}

interface ContractStore {
  contracts: Contract[];
  createContract: (
    name: string,
    blueprint: Blueprint
  ) => string;
  updateContract: (id: string, updates: Partial<Contract>) => void;
  updateContractStatus: (id: string, newStatus: ContractStatus) => boolean;
  updateFieldValue: (contractId: string, fieldId: string, value: string | boolean | Date | null) => void;
  deleteContract: (id: string) => void;
  getContract: (id: string) => Contract | undefined;
  getContractsByStatus: (status?: ContractStatus) => Contract[];
}

export const useContractStore = create<ContractStore>()(
  persist(
    (set, get) => ({
      contracts: [],

      createContract: (name, blueprint) => {
        const id = `contract-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const now = new Date().toISOString();

        
        const fieldValues: ContractFieldValue[] = blueprint.fields.map((field) => ({
          fieldId: field.id,
          value: field.type === 'checkbox' ? false : null,
        }));

        const newContract: Contract = {
          id,
          name,
          blueprintId: blueprint.id,
          blueprintName: blueprint.name,
          status: 'created',
          fieldValues,
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          contracts: [...state.contracts, newContract],
        }));

        return id;
      },

      updateContract: (id, updates) => {
        set((state) => ({
          contracts: state.contracts.map((contract) =>
            contract.id === id
              ? { ...contract, ...updates, updatedAt: new Date().toISOString() }
              : contract
          ),
        }));
      },

      updateContractStatus: (id, newStatus) => {
        const contract = get().contracts.find((c) => c.id === id);
        if (!contract) return false;

        if (!canTransitionTo(contract.status, newStatus)) {
          return false;
        }

        set((state) => ({
          contracts: state.contracts.map((c) =>
            c.id === id
              ? { ...c, status: newStatus, updatedAt: new Date().toISOString() }
              : c
          ),
        }));

        return true;
      },

      updateFieldValue: (contractId, fieldId, value) => {
        const contract = get().contracts.find((c) => c.id === contractId);
        if (!contract) return;

        // Cannot edit locked or revoked contracts
        if (contract.status === 'locked' || contract.status === 'revoked') {
          return;
        }

        set((state) => ({
          contracts: state.contracts.map((c) => {
            if (c.id !== contractId) return c;

            const updatedFieldValues = c.fieldValues.map((fv) =>
              fv.fieldId === fieldId ? { ...fv, value } : fv
            );

            return {
              ...c,
              fieldValues: updatedFieldValues,
              updatedAt: new Date().toISOString(),
            };
          }),
        }));
      },

      deleteContract: (id) => {
        set((state) => ({
          contracts: state.contracts.filter((c) => c.id !== id),
        }));
      },

      getContract: (id) => {
        return get().contracts.find((c) => c.id === id);
      },

      getContractsByStatus: (status) => {
        if (!status) return get().contracts;
        return get().contracts.filter((c) => c.status === status);
      },
    }),
    {
      name: 'contract-storage',
    }
  )
);
