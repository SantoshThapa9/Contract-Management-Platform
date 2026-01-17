'use client';

import { useRouter } from 'next/navigation';
import ContractTable from '@/components/contracttable';
import { useBlueprintStore } from '@/store/blueprint.store';
import { useContractStore } from '@/store/contract.store';
import shared from '@/styles/shared.module.css';
import pageStyles from '@/styles/Page.module.css';
import Link from 'next/link';
import { useState } from 'react';

export default function ContractsPage() {
  const router = useRouter();
  const { blueprints } = useBlueprintStore();
  const { createContract } = useContractStore();
  const [selectedBlueprintId, setSelectedBlueprintId] = useState<string>('');
  const [contractName, setContractName] = useState<string>('');

  const handleCreateContract = () => {
    if (!selectedBlueprintId || !contractName.trim()) {
      alert('Please select a blueprint and enter a contract name');
      return;
    }

    const blueprint = blueprints.find((bp) => bp.id === selectedBlueprintId);
    if (!blueprint) {
      alert('Blueprint not found');
      return;
    }

    const contractId = createContract(contractName.trim(), blueprint);
    router.push(`/contracts/${contractId}`);
  };

  return (
    <div className={shared.container}>
      <Link href="/" className={shared.backLink}>
        ← Back to Home
      </Link>
      <div className={shared.header}>
        <h1>Contracts</h1>
        <div className={pageStyles.createSection}>
          <h2>Create New Contract</h2>
          {blueprints.length === 0 ? (
            <div className={shared.warning}>
              <p>No blueprints available. Create a blueprint first.</p>
              <Link href="/blueprints/new" className={`${shared.button} ${shared.buttonPrimary}`}>
                Create Blueprint
              </Link>
            </div>
          ) : (
            <div className={shared.flexColumn}>
              <div className={shared.formGroup}>
                <label htmlFor="contractName">Contract Name *</label>
                <input
                  id="contractName"
                  type="text"
                  value={contractName}
                  onChange={(e) => setContractName(e.target.value)}
                  placeholder="Enter contract name"
                  className={shared.input}
                />
              </div>
              <div className={shared.formGroup}>
                <label htmlFor="blueprintSelect">Select Blueprint *</label>
                <select
                  id="blueprintSelect"
                  value={selectedBlueprintId}
                  onChange={(e) => setSelectedBlueprintId(e.target.value)}
                  className={shared.select}
                >
                  <option value="">Choose a blueprint...</option>
                  {blueprints.map((blueprint) => (
                    <option key={blueprint.id} value={blueprint.id}>
                      {blueprint.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={handleCreateContract}
                className={`${shared.button} ${shared.buttonSuccess}`}
                disabled={!selectedBlueprintId || !contractName.trim()}
              >
                Create Contract
              </button>
            </div>
          )}
        </div>
      </div>

      <div className={pageStyles.tableSection}>
        <h2>All Contracts</h2>
        <ContractTable />
      </div>
    </div>
  );
}
