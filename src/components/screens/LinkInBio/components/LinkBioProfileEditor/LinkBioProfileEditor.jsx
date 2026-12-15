'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import styles from './LinkBioProfileEditor.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';

export default function LinkBioProfileEditor({
  draft,
  slugStatus,
  uploadingAvatar,
  accountAvatarUrl = '',
  onUpdateField,
  onSlugChange,
  onUploadAvatar,
}) {
  const fileRef = useRef(null);
  const avatarText = (draft.displayName || draft.username || 'CP').replace(/^@/, '').slice(0, 2).toUpperCase();

  return (
    <div className={styles.panel}>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className={styles.hiddenInput}
        onChange={(e) => {
          if (e.target.files?.[0]) onUploadAvatar(e.target.files[0]);
          e.target.value = '';
        }}
      />

      <div className={styles.avatarRow}>
        {draft.profileImageUrl ? (
          <Image
            src={draft.profileImageUrl}
            alt={draft.displayName || 'Profile'}
            width={68}
            height={68}
            unoptimized
            className={styles.avatarImg}
          />
        ) : (
          <div className={styles.avatarFallback}>{avatarText}</div>
        )}

        <div className={styles.avatarControls}>
          <div className={styles.avatarBtns}>
            <button
              type="button"
              className={styles.uploadBtn}
              disabled={uploadingAvatar}
              onClick={() => fileRef.current?.click()}
            >
              <AppIcon name="upload" />
              <span>{uploadingAvatar ? 'Uploading...' : 'Upload Photo'}</span>
            </button>

            {accountAvatarUrl && draft.profileImageUrl !== accountAvatarUrl && (
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() =>
                  onUpdateField({ profileImageKey: null, profileImageUrl: accountAvatarUrl })
                }
              >
                Use Instagram Photo
              </button>
            )}

            {draft.profileImageUrl && (
              <button
                type="button"
                className={styles.removeBtn}
                onClick={() => onUpdateField({ profileImageKey: null, profileImageUrl: '' })}
              >
                Remove
              </button>
            )}
          </div>
          <span className={styles.helperText}>JPEG, PNG, or WebP up to 5 MB.</span>
        </div>
      </div>

      <div className={styles.twoCol}>
        <div className={styles.fieldGroup}>
          <label htmlFor="lib-display-name" className={styles.label}>
            Display Name
          </label>
          <input
            id="lib-display-name"
            type="text"
            maxLength={80}
            className={styles.input}
            placeholder="Your name or brand"
            value={draft.displayName}
            onChange={(e) => onUpdateField({ displayName: e.target.value })}
          />
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor="lib-username" className={styles.label}>
            Username / Handle
          </label>
          <input
            id="lib-username"
            type="text"
            maxLength={50}
            className={styles.input}
            placeholder="yourhandle"
            value={draft.username}
            onChange={(e) => onUpdateField({ username: e.target.value })}
          />
        </div>
      </div>

      <div className={styles.fieldGroup}>
        <label htmlFor="lib-slug" className={styles.label}>
          Public Page URL
        </label>
        <div className={styles.slugWrap}>
          <span className={styles.slugPrefix}>/bio/</span>
          <input
            id="lib-slug"
            type="text"
            maxLength={40}
            className={styles.slugInput}
            placeholder="your-name"
            value={draft.slug}
            onChange={(e) => onSlugChange(e.target.value)}
          />
        </div>
        <span
          className={`${styles.slugHint} ${
            slugStatus.checking
              ? ''
              : slugStatus.available
              ? styles.slugOk
              : styles.slugErr
          }`}
        >
          {slugStatus.checking
            ? 'Checking availability...'
            : slugStatus.available
            ? 'Available'
            : slugStatus.reason || 'Unavailable'}
        </span>
      </div>

      <div className={styles.fieldGroup}>
        <div className={styles.labelRow}>
          <label htmlFor="lib-bio" className={styles.label}>
            Short Bio
          </label>
          <span className={styles.count}>{(draft.bio || '').length} / 200</span>
        </div>
        <textarea
          id="lib-bio"
          rows={3}
          maxLength={200}
          className={styles.textarea}
          placeholder="Tell visitors who you are and what you share."
          value={draft.bio}
          onChange={(e) => onUpdateField({ bio: e.target.value })}
        />
      </div>

      <label className={styles.checkboxRow}>
        <input
          type="checkbox"
          checked={Boolean(draft.verifiedBadge)}
          onChange={(e) => onUpdateField({ verifiedBadge: e.target.checked })}
        />
        <span>Show creator badge next to your display name</span>
      </label>
    </div>
  );
}
