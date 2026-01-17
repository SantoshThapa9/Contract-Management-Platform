'use client';

import { ContractStatus as Status, STATUS_LABELS, STATUS_COLORS, getAvailableActions } from '@/utils/lifecycle';
import { useContractStore } from '@/store/contract.store';
import styles from '@/styles/ContractStatus.module.css';
import shared from '@/styles/shared.module.css';

interface ContractStatusProps {
  contractId: string;
  currentStatus: Status;
}

export default function ContractStatusComponent({ contractId, currentStatus: initialStatus }: ContractStatusProps) {
  const { contracts, updateContractStatus } = useContractStore();
  
  // Get contract reactively from store
  const contract = contracts.find((c) => c.id === contractId);
  const currentStatus = contract?.status || initialStatus;
  
  const availableActions = getAvailableActions(currentStatus);

  const handleStatusChange = (newStatus: Status) => {
    if (updateContractStatus(contractId, newStatus)) {
      // Status updated successfully
    } else {
      alert('Cannot transition to this status. Please check the contract lifecycle rules.');
    }
  };

  const statusSteps: Status[] = ['created', 'approved', 'sent', 'signed', 'locked'];
  const currentIndex = statusSteps.indexOf(currentStatus);
  const isRevoked = currentStatus === 'revoked';
  const isLocked = currentStatus === 'locked';

  return (
    <div className={styles.container}>
      <div className={styles.statusHeader}>
        <h3>Contract Status</h3>
        <div
          className={`${shared.statusBadge} ${shared.statusBadgeLarge}`}
          style={{ backgroundColor: STATUS_COLORS[currentStatus] }}
        >
          {STATUS_LABELS[currentStatus]}
        </div>
      </div>

      {!isRevoked && !isLocked && (
        <div className={styles.timeline}>
          {statusSteps.map((status, index) => {
            const isCompleted = index <= currentIndex;
            const isCurrent = index === currentIndex;

            return (
              <div key={status} className={styles.timelineItem}>
                <div
                  className={`${styles.timelineDot} ${isCompleted ? styles.completed : ''} ${isCurrent ? styles.current : ''}`}
                  style={{
                    backgroundColor: isCompleted ? STATUS_COLORS[status] : '#e5e7eb',
                  }}
                />
                <span className={styles.timelineLabel}>{STATUS_LABELS[status]}</span>
                {index < statusSteps.length - 1 && (
                  <div
                    className={`${styles.timelineLine} ${isCompleted ? styles.completed : ''}`}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      {isRevoked && (
        <div className={shared.error}>
          This contract has been revoked and cannot proceed further.
        </div>
      )}

      {isLocked && (
        <div className={shared.info}>
          This contract is locked and cannot be modified.
        </div>
      )}

      {availableActions.length > 0 && (
        <div className={styles.actions}>
          <h4>Available Actions</h4>
          <div className={shared.actionButtons}>
            {availableActions.map((action) => (
              <button
                key={action}
                onClick={() => handleStatusChange(action)}
                className={`${shared.button} ${shared.buttonSmall} ${action === 'revoked' ? shared.buttonDanger : shared.buttonSuccess}`}
              >
                {action === 'revoked' ? 'Revoke Contract' : `Move to ${STATUS_LABELS[action]}`}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
