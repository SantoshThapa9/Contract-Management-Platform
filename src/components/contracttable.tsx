'use client';

import { useRouter } from 'next/navigation';
import { useContractStore } from '@/store/contract.store';
import { ContractStatus, STATUS_LABELS, STATUS_COLORS, getAvailableActions } from '@/utils/lifecycle';
import styles from '@/styles/ContractTable.module.css';
import shared from '@/styles/shared.module.css';
import pageStyles from '@/styles/Page.module.css';
import { useState } from 'react';

export default function ContractTable() {
  const router = useRouter();
  const { contracts, deleteContract, updateContractStatus } = useContractStore();
  const [filterStatus, setFilterStatus] = useState<ContractStatus | 'all'>('all');
  const [groupBy, setGroupBy] = useState<'none' | 'status'>('none');

  const filteredContracts = filterStatus === 'all'
    ? contracts
    : contracts.filter((c) => c.status === filterStatus);

  const groupedContracts = groupBy === 'status'
    ? filteredContracts.reduce((acc, contract) => {
      const status = contract.status;
      if (!acc[status]) acc[status] = [];
      acc[status].push(contract);
      return acc;
    }, {} as Record<ContractStatus, typeof contracts>)
    : { all: filteredContracts };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleView = (id: string) => {
    router.push(`/contracts/${id}`);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete contract "${name}"?`)) {
      deleteContract(id);
    }
  };

  const handleStatusChange = (contractId: string, newStatus: ContractStatus) => {
    if (updateContractStatus(contractId, newStatus)) {
      // Status updated successfully
    } else {
      alert('Cannot transition to this status. Please check the contract lifecycle rules.');
    }
  };

  return (
    <div className={styles.container}>
      <div className={pageStyles.controls}>
        <div className={pageStyles.filterGroup}>
          <label htmlFor="statusFilter">Filter by Status:</label>
          <select
            id="statusFilter"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as ContractStatus | 'all')}
            className={shared.select}
          >
            <option value="all">All</option>
            <option value="created">Created</option>
            <option value="approved">Approved</option>
            <option value="sent">Sent</option>
            <option value="signed">Signed</option>
            <option value="locked">Locked</option>
            <option value="revoked">Revoked</option>
          </select>
        </div>

        <div className={pageStyles.filterGroup}>
          <label htmlFor="groupBy">Group by:</label>
          <select
            id="groupBy"
            value={groupBy}
            onChange={(e) => setGroupBy(e.target.value as 'none' | 'status')}
            className={shared.select}
          >
            <option value="none">None</option>
            <option value="status">Status</option>
          </select>
        </div>
      </div>

      {Object.keys(groupedContracts).length === 0 || filteredContracts.length === 0 ? (
        <div className={shared.empty}>
          <p>No contracts found.</p>
          <button
            onClick={() => router.push('/contracts')}
            className={`${shared.button} ${shared.buttonPrimary}`}
          >
            Create a Contract
          </button>
        </div>
      ) : (
        Object.entries(groupedContracts).map(([groupKey, groupContracts]) => (
          <div key={groupKey} className={pageStyles.group}>
            {groupBy === 'status' && (
              <h3 className={pageStyles.groupTitle}>
                {STATUS_LABELS[groupKey as ContractStatus]} ({groupContracts.length})
              </h3>
            )}
            <div className={shared.tableWrapper}>
              <table className={shared.table}>
                <thead>
                  <tr>
                    <th>Contract Name</th>
                    <th>Blueprint Name</th>
                    <th>Status</th>
                    <th>Created Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {groupContracts.map((contract) => (
                    <tr key={contract.id}>
                      <td className={styles.contractName}>{contract.name}</td>
                      <td>{contract.blueprintName}</td>
                      <td>
                        <span
                          className={shared.statusBadge}
                          style={{ backgroundColor: STATUS_COLORS[contract.status] }}
                        >
                          {STATUS_LABELS[contract.status]}
                        </span>
                      </td>
                      <td>{formatDate(contract.createdAt)}</td>
                      <td>
                        <div className={shared.actionButtons}>
                          <button
                            onClick={() => handleView(contract.id)}
                            className={`${shared.button} ${shared.buttonPrimary} ${shared.buttonSmall}`}
                          >
                            View
                          </button>
                          {getAvailableActions(contract.status).map((action) => (
                            <button
                              key={action}
                              onClick={() => handleStatusChange(contract.id, action)}
                              className={`${shared.button} ${shared.buttonTiny} ${action === 'revoked' ? shared.buttonDanger : shared.buttonSuccess}`}
                              title={action === 'revoked' ? 'Revoke Contract' : `Move to ${STATUS_LABELS[action]}`}
                            >
                              {action === 'revoked' ? 'Revoke' : STATUS_LABELS[action]}
                            </button>
                          ))}
                          <button
                            onClick={() => handleDelete(contract.id, contract.name)}
                            className={`${shared.button} ${shared.buttonDanger} ${shared.buttonSmall}`}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div >
          </div>
        ))
      )}
    </div>
  );
}
