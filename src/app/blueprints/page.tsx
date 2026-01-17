'use client';

import { useBlueprintStore } from '@/store/blueprint.store';
import shared from '@/styles/shared.module.css';
import pageStyles from '@/styles/Page.module.css';
import Link from 'next/link';

export default function BlueprintsPage() {
  const { blueprints, deleteBlueprint } = useBlueprintStore();

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete blueprint "${name}"?`)) {
      deleteBlueprint(id);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className={shared.container}>
         <div className={shared.header}>
        <Link href="/" className={shared.backLink}>
          ← Back to Home
        </Link>
      </div>
      <div className={shared.header}>
        <h1>Blueprints</h1>
        <Link href="/blueprints/new" className={`${shared.button} ${shared.buttonSuccess}`}>
          Create New Blueprint
        </Link>
      </div>

      {blueprints.length === 0 ? (
        <div className={shared.empty}>
          <p>No blueprints found. Create your first blueprint to get started.</p>
          <Link href="/blueprints/new" className={`${shared.button} ${shared.buttonSuccess}`}>
            Create Blueprint
          </Link>
        </div>
      ) : (
        <div className={shared.grid}>
          {blueprints.map((blueprint) => (
            <div key={blueprint.id} className={shared.card}>
              <div className={pageStyles.cardHeader}>
                <h3>{blueprint.name}</h3>
                <div className={shared.actionButtons}>
                  <Link
                    href={`/blueprints/${blueprint.id}`}
                    className={`${shared.button} ${shared.buttonPrimary} ${shared.buttonTiny}`}
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(blueprint.id, blueprint.name)}
                    className={`${shared.button} ${shared.buttonDanger} ${shared.buttonTiny}`}
                  >
                    Delete
                  </button>
                </div>
              </div>
              {blueprint.description && (
                <p className={shared.textMuted}>{blueprint.description}</p>
              )}
              <div className={pageStyles.cardFooter}>
                <span className={shared.textMuted}>
                  {blueprint.fields.length} field{blueprint.fields.length !== 1 ? 's' : ''}
                </span>
                <span className={shared.textMuted}>
                  Created: {formatDate(blueprint.createdAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
