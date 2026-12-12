'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './CreateProjectModal.module.scss';
import { createProject } from '@/services/storage';

function CreateProjectForm({ onClose, onCreated }) {
  const router = useRouter();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || creating) return;

    try {
      setCreating(true);
      setError(null);

      const newProj = await createProject({
        name: name.trim(),
        description: description.trim()
      });

      if (typeof onCreated === 'function') {
        onCreated(newProj);
      }
      onClose();
      router.push(`/app/projects/${newProj.id}`);
    } catch (err) {
      setError(err.message || 'Failed to create project.');
      setCreating(false);
    }
  };

  return (
    <div
      className={styles.modalBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-project-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !creating) onClose();
      }}
    >
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h3 id="create-project-title" className={styles.modalTitle}>
            Create New Project
          </h3>
          <button
            type="button"
            className={styles.modalClose}
            onClick={onClose}
            disabled={creating}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.modalForm}>
          {error && (
            <div className={styles.errorBox} role="alert">
              {error}
            </div>
          )}

          <div className={styles.fieldGroup}>
            <label htmlFor="create-project-name" className={styles.label}>
              Project Name <span className={styles.required}>*</span>
            </label>
            <input
              id="create-project-name"
              type="text"
              className={styles.input}
              placeholder="e.g., Tech Podcast Episode 12"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="create-project-desc" className={styles.label}>
              Description (Optional)
            </label>
            <textarea
              id="create-project-desc"
              className={styles.textarea}
              placeholder="Brief notes about the footage or clipping goals..."
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className={styles.modalActions}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={onClose}
              disabled={creating}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.submitBtn}
              disabled={creating || !name.trim()}
            >
              {creating ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/**
 * Reusable Project Creation Modal (Block 2 flow).
 * Mounts inner form when open so fields reset cleanly without effect-driven state.
 */
export default function CreateProjectModal({ isOpen, onClose, onCreated }) {
  if (!isOpen) return null;
  return <CreateProjectForm onClose={onClose} onCreated={onCreated} />;
}
