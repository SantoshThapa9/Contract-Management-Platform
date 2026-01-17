'use client';

import { use } from 'react';
import BlueprintForm from '@/components/blueprintform';
import { useBlueprintStore } from '@/store/blueprint.store';
import shared from '@/styles/shared.module.css';
import Link from 'next/link';

export default function BlueprintDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const { getBlueprint } = useBlueprintStore();
  const blueprint = getBlueprint(id);

  if (!blueprint) {
    return (
      <div className={shared.container}>
        <div className={shared.error}>
          <h2>Blueprint not found</h2>
          <Link href="/blueprints">Back to Blueprints</Link>
        </div>
      </div>
    );
  }

  return (
    <div className={shared.container}>
      <BlueprintForm blueprintId={id} />
    </div>
  );
}
