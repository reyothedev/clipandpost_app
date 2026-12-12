'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './CreateProject.module.scss';
import InstagramAccountSelector from '@/components/common/InstagramAccountSelector/InstagramAccountSelector';
import VideoPreview from '../components/VideoPreview/VideoPreview';
import VideoTrimmer from '../components/VideoTrimmer/VideoTrimmer';
import VideoDropzone from './components/VideoDropzone/VideoDropzone';
import SelectedVideoCard from './components/SelectedVideoCard/SelectedVideoCard';
import ClipDurationPicker from './components/ClipDurationPicker/ClipDurationPicker';
import { useCreateProject } from './useCreateProject';

export default function CreateProject({ initialAccountId = '' }) {
  const router = useRouter();
  const fileInputRef = useRef(null);
  const p = useCreateProject({ router, initialAccountId });

  const handlePickClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.container}>
        <nav className={styles.breadcrumb}>
          <Link href="/dashboard" className={styles.crumbLink}>Dashboard</Link>
          <span className={styles.crumbSep}>/</span>
          <Link href="/projects" className={styles.crumbLink}>Projects</Link>
          <span className={styles.crumbSep}>/</span>
          <span className={styles.crumbActive}>Create Project</span>
        </nav>

        <form onSubmit={p.handleSubmit} className={styles.formCard} noValidate>
          <div className={styles.formHeader}>
            <h2 className={styles.formTitle}>Create New Project</h2>
            <p className={styles.formSubtitle}>
              Configure your project, choose a local video file (up to 3 hours), trim if desired, and pick a clip length to start generating clips automatically.
            </p>
          </div>

          {p.submitError ? (
            <div className={styles.errorBanner} role="alert">
              <span>{p.submitError}</span>
              <button type="button" onClick={() => p.setSubmitError(null)}>✕</button>
            </div>
          ) : null}

          {p.validationError ? (
            <div className={styles.errorBanner} role="alert">
              <span>{p.validationError}</span>
              <button type="button" onClick={() => p.setValidationError(null)}>✕</button>
            </div>
          ) : null}

          <section className={styles.section}>
            <h3 className={styles.sectionHeading}>1. Project Details</h3>
            <div className={styles.fieldsGrid}>
              <div className={styles.fieldGroup}>
                <label htmlFor="new-project-name" className={styles.label}>
                  Project Name <span className={styles.required}>*</span>
                </label>
                <input
                  id="new-project-name"
                  type="text"
                  className={styles.input}
                  placeholder="e.g., Founder Podcast Ep. 14"
                  value={p.name}
                  disabled={p.isSubmitting}
                  onChange={(e) => { p.setName(e.target.value); if (p.validationError) p.setValidationError(null); }}
                  required
                />
              </div>
              <div className={styles.fieldGroup}>
                <InstagramAccountSelector id="new-project-ig-account" label="Instagram Account" accounts={p.accounts} value={p.selectedAccountId} valueField="id" onChange={p.setSelectedAccountId} disabled={p.isSubmitting} />
              </div>
              <div className={styles.fieldGroup}>
                <label htmlFor="new-project-desc" className={styles.label}>Description <span className={styles.optional}>(Optional)</span></label>
                <textarea id="new-project-desc" rows={2} className={styles.textarea} placeholder="Optional notes about this video or clip batch..." value={p.description} disabled={p.isSubmitting} onChange={(e) => p.setDescription(e.target.value)} />
              </div>
            </div>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionHeading}>2. Source Video</h3>
            <input
              ref={fileInputRef}
              type="file"
              accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"
              className={styles.hiddenInput}
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  p.handleFilePicked(e.target.files[0]);
                }
                e.target.value = '';
              }}
            />

            {p.videoError ? (
              <div className={styles.errorBanner} role="alert">
                <span>{p.videoError}</span>
                <button type="button" onClick={() => p.setVideoError(null)}>✕</button>
              </div>
            ) : null}

            {!p.selectedFile || !p.videoMeta ? (
              <VideoDropzone
                isInspectingVideo={p.isInspectingVideo}
                isSubmitting={p.isSubmitting}
                isDragging={p.isDragging}
                onDragOver={p.handleDragOver}
                onDragLeave={p.handleDragLeave}
                onDrop={p.handleDrop}
                onClick={handlePickClick}
              />
            ) : (
              <>
                <SelectedVideoCard
                  file={p.selectedFile}
                  videoMeta={p.videoMeta}
                  videoThumbnail={p.videoThumbnail}
                  disabled={p.isSubmitting}
                  onReplace={handlePickClick}
                  onRemove={p.handleRemoveVideo}
                />

                <VideoPreview
                  sourceVideo={{ file: p.selectedFile, name: p.selectedFile.name, duration: p.videoMeta.duration }}
                  trimStart={p.trimStart}
                  trimEnd={p.trimEnd}
                  seekTime={p.seekTime}
                  onCurrentTimeChange={p.setPreviewTime}
                />

                <VideoTrimmer
                  duration={p.videoMeta.duration || 0}
                  trimStart={p.trimStart}
                  trimEnd={p.trimEnd}
                  currentTime={p.previewTime}
                  onChange={p.handleTrimChange}
                  onSeek={p.handleTrimSeek}
                  disabled={p.isSubmitting}
                />
              </>
            )}
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionHeading}>
              3. Clip Duration <span className={styles.required}>*</span>
            </h3>
            <p className={styles.sectionHint}>Choose how long each generated clip should be.</p>
            <ClipDurationPicker
              selectedSeconds={p.clipDurationSeconds}
              onChange={(seconds) => {
                p.setClipDurationSeconds(seconds);
                if (p.validationError) p.setValidationError(null);
              }}
              disabled={p.isSubmitting}
            />
          </section>

          <div className={styles.formFooter}>
            <div className={styles.readinessHint}>
              {p.isSubmitting ? (
                <span className={styles.statusText}>{p.submitStatus}</span>
              ) : !p.canSubmit ? (
                <span>
                  Required: {[!p.isNameValid && 'Project name', !p.isVideoValid && 'Source video', !p.isDurationValid && 'Clip duration'].filter(Boolean).join(', ')}
                </span>
              ) : (
                <span className={styles.readyText}>Ready to create project and split video locally.</span>
              )}
            </div>

            <div className={styles.footerButtons}>
              <Link href="/projects" className={styles.cancelLink}>Cancel</Link>
              <button type="submit" className={styles.submitBtn} disabled={!p.canSubmit}>
                {p.isSubmitting ? p.submitStatus || 'Creating...' : 'Create Project & Generate Clips'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
