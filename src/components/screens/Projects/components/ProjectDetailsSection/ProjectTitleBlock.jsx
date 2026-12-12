'use client';

import React, { useState } from 'react';
import styles from './ProjectTitleBlock.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

export default function ProjectTitleBlock({ project, clipsCount = 0, onSaveDetails }) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState(project?.name || '');
  const [editDesc, setEditDesc] = useState(project?.description || '');

  const handleSave = async () => {
    const saved = await onSaveDetails(editTitle, editDesc);
    if (saved) setIsEditingTitle(false);
  };

  if (isEditingTitle) {
    return (
      <div className={styles.editForm}>
        <input
          type="text"
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          className={styles.titleInput}
          placeholder="Project name"
          autoFocus
        />
        <textarea
          value={editDesc}
          onChange={(e) => setEditDesc(e.target.value)}
          className={styles.descInput}
          placeholder="Optional project description..."
          rows={2}
        />
        <div className={styles.editActions}>
          <button type="button" className={styles.saveBtn} onClick={handleSave}>
            Save
          </button>
          <button
            type="button"
            className={styles.cancelBtn}
            onClick={() => {
              setEditTitle(project?.name || '');
              setEditDesc(project?.description || '');
              setIsEditingTitle(false);
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.titleBlock}>
      <div className={styles.titleLine}>
        <h2 className={styles.projectTitle}>{project?.name}</h2>
        <button
          type="button"
          className={styles.editIconBtn}
          onClick={() => {
            setEditTitle(project?.name || '');
            setEditDesc(project?.description || '');
            setIsEditingTitle(true);
          }}
          title="Rename Project"
          aria-label="Rename Project"
        >
          <AppIcon name="pencil" />
        </button>
        <span className={styles.clipsBadge}>
          {clipsCount} {clipsCount === 1 ? 'clip' : 'clips'}
        </span>
      </div>
      {project?.description ? <p className={styles.projectDesc}>{project.description}</p> : null}
    </div>
  );
}
