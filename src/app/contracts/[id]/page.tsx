'use client';

import { use } from 'react';
import ContractForm from '@/components/contractform';
import ContractStatusComponent from '@/components/contractstatus';
import { useContractStore } from '@/store/contract.store';
import shared from '@/styles/shared.module.css';
import pageStyles from '@/styles/Page.module.css';
import Link from 'next/link';

export default function ContractDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const { getContract } = useContractStore();
  const contract = getContract(id);

  if (!contract) {
    return (
      <div className={shared.container}>
        <div className={shared.error}>
          <h2>Contract not found</h2>
          <Link href="/contracts">Back to Contracts</Link>
        </div>
      </div>
    );
  }

  return (
    <div className={shared.container}>
      <div className={shared.header}>
        <Link href="/contracts" className={shared.backLink}>
          ← Back to Contracts
        </Link>
      </div>

      <div className={pageStyles.content}>
        <div className={pageStyles.statusSection}>
          <ContractStatusComponent contractId={id} currentStatus={contract.status} />
        </div>

        <div className={pageStyles.formSection}>
          <ContractForm contractId={id} />
        </div>
      </div>
    </div>
  );
}
