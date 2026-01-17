'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useBlueprintStore, BlueprintField, FieldType } from '@/store/blueprint.store';
import styles from '@/styles/BlueprintForm.module.css';
import shared from '@/styles/shared.module.css';

interface BlueprintFormProps {
  blueprintId?: string;
}

export default function BlueprintForm({ blueprintId }: BlueprintFormProps) {
  const router = useRouter();
  const { addBlueprint, updateBlueprint, getBlueprint } = useBlueprintStore();
  const existingBlueprint = blueprintId ? getBlueprint(blueprintId) : null;

  const [name, setName] = useState(existingBlueprint?.name || '');
  const [description, setDescription] = useState(existingBlueprint?.description || '');
  const [fields, setFields] = useState<BlueprintField[]>(() => {
    const initialFields = existingBlueprint?.fields || [];
    // Migrate old position format to index if needed
    const migratedFields = initialFields.map((field) => {
      // If field has old position format, convert to index
      const fieldWithPosition = field as BlueprintField & { position?: { x: number; y: number } };
      if (fieldWithPosition.position && 'x' in fieldWithPosition.position && 'y' in fieldWithPosition.position) {
        return {
          ...field,
          index: fieldWithPosition.position.y ?? 0,
        };
      }
      return field;
    });
    // Sort by index and ensure indices are sequential
    return migratedFields
      .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
      .map((field, idx) => ({ ...field, index: idx }));
  });
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
  const [draggedFieldId, setDraggedFieldId] = useState<string | null>(null);
  const [dragOverFieldId, setDragOverFieldId] = useState<string | null>(null);
  const [newField, setNewField] = useState<Partial<BlueprintField>>({
    type: 'text',
    label: '',
  });

  const handleAddField = () => {
    if (!newField.label || !newField.type) return;

    const field: BlueprintField = {
      id: `field-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: newField.type as FieldType,
      label: newField.label,
      index: fields.length, 
      required: newField.required || false,
    };

    setFields([...fields, field]);
    setNewField({ type: 'text', label: '' });
  };

  const handleUpdateField = (fieldId: string, updates: Partial<BlueprintField>) => {
    const updatedFields = fields.map((f) => (f.id === fieldId ? { ...f, ...updates } : f));
    // Re-index after update
    const reindexed = updatedFields
      .sort((a, b) => a.index - b.index)
      .map((field, idx) => ({ ...field, index: idx }));
    setFields(reindexed);
    setEditingFieldId(null);
  };

  const handleDeleteField = (fieldId: string) => {
    const filtered = fields.filter((f) => f.id !== fieldId);
    // Re-index after deletion
    const reindexed = filtered
      .sort((a, b) => a.index - b.index)
      .map((field, idx) => ({ ...field, index: idx }));
    setFields(reindexed);
  };

  const handleDragStart = (e: React.DragEvent, fieldId: string) => {
    setDraggedFieldId(fieldId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', fieldId);
  };

  const handleDragOver = (e: React.DragEvent, fieldId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (draggedFieldId && draggedFieldId !== fieldId) {
      setDragOverFieldId(fieldId);
    }
  };

  const handleDragLeave = () => {
    setDragOverFieldId(null);
  };

  const handleDrop = (e: React.DragEvent, targetFieldId: string) => {
    e.preventDefault();
    setDragOverFieldId(null);
    if (!draggedFieldId || draggedFieldId === targetFieldId) {
      setDraggedFieldId(null);
      return;
    }

    const draggedField = fields.find((f) => f.id === draggedFieldId);
    const targetField = fields.find((f) => f.id === targetFieldId);
    if (!draggedField || !targetField) {
      setDraggedFieldId(null);
      return;
    }

    const draggedIndex = draggedField.index;
    const targetIndex = targetField.index;

    const reordered = fields.map((field) => {
      if (field.id === draggedFieldId) {
        return { ...field, index: targetIndex };
      } else if (field.id === targetFieldId) {
        return { ...field, index: draggedIndex };
      }
      return field;
    });

    // Re-index to ensure sequential indices
    const reindexed = reordered
      .sort((a, b) => a.index - b.index)
      .map((field, idx) => ({ ...field, index: idx }));

    setFields(reindexed);
    setDraggedFieldId(null);
  };

  const handleDragEnd = () => {
    setDraggedFieldId(null);
    setDragOverFieldId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (existingBlueprint) {
      updateBlueprint(existingBlueprint.id, {
        name,
        description,
        fields,
      });
    } else {
      const id = addBlueprint({
        name,
        description,
        fields,
      });
      router.push(`/blueprints/${id}`);
    }

    router.push('/blueprints');
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={shared.section}>
        <h2>{existingBlueprint ? 'Edit Blueprint' : 'Create Blueprint'}</h2>
        
        <div className={shared.fieldGroup}>
          <label htmlFor="name">Blueprint Name *</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className={shared.input}
          />
        </div>

        <div className={shared.fieldGroup}>
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={shared.textarea}
            rows={3}
          />
        </div>
      </div>

      <div className={shared.section}>
        <h3>Fields</h3>
        
        <div className={styles.addFieldForm}>
          <select
            value={newField.type || 'text'}
            onChange={(e) => setNewField({ ...newField, type: e.target.value as FieldType })}
            className={shared.select}
          >
            <option value="text">Text</option>
            <option value="date">Date</option>
            <option value="signature">Signature</option>
            <option value="checkbox">Checkbox</option>
          </select>
          
          <input
            type="text"
            placeholder="Field Label"
            value={newField.label || ''}
            onChange={(e) => setNewField({ ...newField, label: e.target.value })}
            className={shared.input}
          />
          
          <label className={shared.checkboxLabel}>
            <input
              type="checkbox"
              checked={newField.required || false}
              onChange={(e) => setNewField({ ...newField, required: e.target.checked })}
            />
            Required
          </label>
          
          <button
            type="button"
            onClick={handleAddField}
            className={`${shared.button} ${shared.buttonPrimary}`}
            disabled={!newField.label}
          >
            Add Field
          </button>
        </div>

        <div className={styles.fieldsList}>
          {fields
            .sort((a, b) => a.index - b.index)
            .map((field) => (
              <div
                key={field.id}
                className={`${styles.fieldItem} ${draggedFieldId === field.id ? styles.dragging : ''} ${dragOverFieldId === field.id ? styles.dragOver : ''}`}
                draggable
                onDragStart={(e) => handleDragStart(e, field.id)}
                onDragOver={(e) => handleDragOver(e, field.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, field.id)}
                onDragEnd={handleDragEnd}
              >
                {editingFieldId === field.id ? (
                  <div className={styles.fieldEdit}>
                    <input
                      type="text"
                      value={field.label}
                      onChange={(e) => handleUpdateField(field.id, { label: e.target.value })}
                      className={shared.input}
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setEditingFieldId(null)}
                      className={`${shared.button} ${shared.buttonSuccess} ${shared.buttonSmall}`}
                    >
                      Done
                    </button>
                  </div>
                ) : (
                  <div className={styles.fieldDisplay}>
                    <div className={styles.dragHandle}>⋮⋮</div>
                    <span className={styles.fieldIndex}>#{field.index}</span>
                    <span className={styles.fieldType}>{field.type}</span>
                    <span className={styles.fieldLabel}>{field.label}</span>
                    {field.required && <span className={shared.badgeDanger}>Required</span>}
                    <button
                      type="button"
                      onClick={() => setEditingFieldId(field.id)}
                      className={`${shared.button} ${shared.buttonPrimary} ${shared.buttonSmall}`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteField(field.id)}
                      className={`${shared.button} ${shared.buttonDanger} ${shared.buttonSmall}`}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
        </div>
      </div>

      <div className={shared.actions}>
        <button type="submit" className={`${shared.button} ${shared.buttonSuccess}`}>
          {existingBlueprint ? 'Update Blueprint' : 'Create Blueprint'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/blueprints')}
          className={`${shared.button} ${shared.buttonSecondary}`}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
