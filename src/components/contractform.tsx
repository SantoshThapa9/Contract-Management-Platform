'use client';

import { useContractStore } from '@/store/contract.store';
import { useBlueprintStore } from '@/store/blueprint.store';
import styles from '@/styles/ContractForm.module.css';
import shared from '@/styles/shared.module.css';

interface ContractFormProps {
  contractId: string;
}

export default function ContractForm({ contractId }: ContractFormProps) {
  const { contracts, updateFieldValue, updateContract } = useContractStore();
  const { getBlueprint } = useBlueprintStore();
  
  // Get contract reactively from the store
  const contract = contracts.find((c) => c.id === contractId);
  const blueprint = contract ? getBlueprint(contract.blueprintId) : null;

  // Use contract name directly from store (reactive)
  const contractName = contract?.name || '';

  if (!contract || !blueprint) {
    return <div className={shared.error}>Contract or blueprint not found</div>;
  }

  const isLocked = contract.status === 'locked';
  const isRevoked = contract.status === 'revoked';

  // Build field values map from contract
  const fieldValuesMap: Record<string, string | boolean | Date | null> = {};
  contract.fieldValues.forEach((fv) => {
    fieldValuesMap[fv.fieldId] = fv.value;
  });

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isLocked || isRevoked) return;
    const newName = e.target.value;
    updateContract(contractId, { name: newName });
  };

  const handleFieldChange = (fieldId: string, value: string | boolean | Date | null) => {
    if (isLocked || isRevoked) return;
    updateFieldValue(contractId, fieldId, value);
  };

  const getFieldValue = (fieldId: string) => {
    return fieldValuesMap[fieldId] ?? null;
  };

  return (
    <div className={styles.form}>
      <div className={styles.header}>
        <div className={styles.nameSection}>
          <label htmlFor="contractName" className={styles.nameLabel}>Contract Name</label>
          <input
            id="contractName"
            type="text"
            value={contractName}
            onChange={handleNameChange}
            disabled={isLocked || isRevoked}
            className={styles.nameInput}
            placeholder="Enter contract name"
          />
        </div>
        <p className={styles.blueprintName}>Blueprint: {contract.blueprintName}</p>
      </div>

      {(isLocked || isRevoked) && (
        <div className={shared.warning}>
          {isLocked 
            ? 'This contract is locked and cannot be edited.'
            : 'This contract has been revoked and cannot be edited.'}
        </div>
      )}

      <div className={styles.fieldsContainer}>
        {blueprint.fields
          .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
          .map((field) => {
            const value = getFieldValue(field.id);

            return (
              <div
                key={field.id}
                className={styles.fieldWrapper}
              >
              <label className={shared.fieldGroup}>
                {field.label}
                {field.required && <span className={shared.required}>*</span>}
              </label>

              {field.type === 'text' && (
                <input
                  type="text"
                  value={(value as string) || ''}
                  onChange={(e) => handleFieldChange(field.id, e.target.value)}
                  disabled={isLocked || isRevoked}
                  required={field.required}
                  className={shared.input}
                />
              )}

              {field.type === 'date' && (
                <input
                  type="date"
                  value={value instanceof Date ? value.toISOString().split('T')[0] : (value as string) || ''}
                  onChange={(e) => handleFieldChange(field.id, e.target.value ? new Date(e.target.value) : null)}
                  disabled={isLocked || isRevoked}
                  required={field.required}
                  className={shared.input}
                />
              )}

              {field.type === 'checkbox' && (
                <label className={shared.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={value === true}
                    onChange={(e) => handleFieldChange(field.id, e.target.checked)}
                    disabled={isLocked || isRevoked}
                    className={shared.checkbox}
                  />
                  <span>Checked</span>
                </label>
              )}

              {field.type === 'signature' && (
                <div className={styles.signatureField}>
                  <textarea
                    value={(value as string) || ''}
                    onChange={(e) => handleFieldChange(field.id, e.target.value)}
                    disabled={isLocked || isRevoked}
                    required={field.required}
                    placeholder="Enter signature"
                    className={styles.signatureInput}
                    rows={3}
                  />
                  <small className={styles.signatureHint}>
                    Type your signature or draw it here
                  </small>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
