'use client';

import React, { useState, useRef } from 'react';
import styles from './LinkBioLinksEditor.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import LinkBioLinkRow from './LinkBioLinkRow';

export default function LinkBioLinksEditor({
  links = [],
  uploadingTarget,
  onAddLink,
  onUpdateLink,
  onReorderLinks,
  onRemoveLink,
  onUploadThumb,
}) {
  const [dragIndex, setDragIndex] = useState(null);
  const [thumbTargetId, setThumbTargetId] = useState(null);
  const thumbInputRef = useRef(null);

  return (
    <div className={styles.panel}>
      <input
        ref={thumbInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className={styles.hiddenInput}
        onChange={(e) => {
          if (e.target.files?.[0] && thumbTargetId) {
            onUploadThumb(e.target.files[0], thumbTargetId);
          }
          e.target.value = '';
          setThumbTargetId(null);
        }}
      />

      <div className={styles.topRow}>
        <div>
          <h3 className={styles.title}>Your Links</h3>
          <p className={styles.subtitle}>Drag and drop to reorder. Toggle visibility anytime.</p>
        </div>
        <button type="button" className={styles.addBtn} onClick={onAddLink}>
          <AppIcon name="plus" />
          <span>Add Link</span>
        </button>
      </div>

      {links.length === 0 ? (
        <div className={styles.emptyBox}>
          <p>No links added yet. Add your website, products, YouTube channel, or booking page.</p>
          <button type="button" className={styles.addBtn} onClick={onAddLink}>
            <AppIcon name="plus" />
            <span>Add Your First Link</span>
          </button>
        </div>
      ) : (
        <div className={styles.list}>
          {links.map((item, idx) => (
            <LinkBioLinkRow
              key={item.id}
              item={item}
              index={idx}
              totalCount={links.length}
              isDragging={dragIndex === idx}
              isUploading={uploadingTarget === item.id}
              onDragStart={() => setDragIndex(idx)}
              onDragDrop={() => {
                if (dragIndex !== null) onReorderLinks(dragIndex, idx);
                setDragIndex(null);
              }}
              onDragEnd={() => setDragIndex(null)}
              onUpdate={onUpdateLink}
              onMove={onReorderLinks}
              onRemove={onRemoveLink}
              onTriggerThumbUpload={(id) => {
                setThumbTargetId(id);
                thumbInputRef.current?.click();
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
