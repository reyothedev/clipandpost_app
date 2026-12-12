'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import styles from './ProjectsDashboard.module.scss';
import StorageQuota from '@/components/common/StorageQuota/StorageQuota';
import ThumbnailImage from '../components/ThumbnailImage/ThumbnailImage';
import {
  getHydratedProjects,
  updateProject,
  deleteProject,
  formatBytes
} from '@/services/storage';
import { formatDuration } from '@/services/video/metadata';

export default function ProjectsDashboard() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [editingProject, setEditingProject] = useState(null);
  const [renameText, setRenameText] = useState('');

  const [deletingProject, setDeletingProject] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProjects = useCallback(async () => {
    try {
      setError(null);
      const hydrated = await getHydratedProjects();
      setProjects(hydrated);
    } catch (err) {
      console.error('[ProjectsDashboard] Load error:', err);
      setError(err.message || 'Failed to load projects from IndexedDB.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function initProjects() {
      try {
        const hydrated = await getHydratedProjects();
        if (!active) return;
        setProjects(hydrated);
        setError(null);
      } catch (err) {
        if (!active) return;
        console.error('[ProjectsDashboard] Load error:', err);
        setError(err.message || 'Failed to load projects from IndexedDB.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    initProjects();
    return () => {
      active = false;
    };
  }, []);

  const handleRenameSubmit = async (e) => {
    e.preventDefault();
    if (!editingProject || !renameText.trim()) return;

    try {
      await updateProject(editingProject.id, {
        name: renameText.trim()
      });
      setEditingProject(null);
      await loadProjects();
    } catch (err) {
      setError(err.message || 'Failed to rename project.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingProject) return;

    try {
      setDeleting(true);
      await deleteProject(deletingProject.id);
      setDeletingProject(null);
      await loadProjects();
    } catch (err) {
      setError(err.message || 'Failed to delete project.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className={styles.dashboardWrapper}>
      <div className={styles.container}>
        {/* Top bar with Storage Quota */}
        <StorageQuota onQuotaChange={() => {}} />

        {error && (
          <div className={styles.alertError}>
            <span>{error}</span>
            <button type="button" onClick={() => setError(null)}>✕</button>
          </div>
        )}

        {/* Projects Content Area */}
        <div className={styles.content}>
          {loading ? (
            <div className={styles.grid}>
              {[1, 2, 3].map((n) => (
                <div key={n} className={styles.skeletonCard}>
                  <div className={styles.skeletonThumb} />
                  <div className={styles.skeletonText} />
                  <div className={styles.skeletonSubtext} />
                </div>
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>🎬</div>
              <h2 className={styles.emptyTitle}>No Projects Yet</h2>
              <p className={styles.emptyText}>
                Create your first project to import long video files (up to 3 hours), preview footage, and prepare Instagram Reels clips.
              </p>
              <Link href="/app/projects/new" className={styles.createButton}>
                + Create Your First Project
              </Link>
            </div>
          ) : (
            <div className={styles.grid}>
              {projects.map((proj) => {
                const video = proj.sourceVideo;
                const hasVideo = Boolean(video);

                return (
                  <div key={proj.id} className={styles.projectCard}>
                    {/* Thumbnail preview area */}
                    <Link
                      href={`/app/projects/${proj.id}`}
                      className={styles.cardThumbnailLink}
                    >
                      {video?.thumbnail ? (
                        <ThumbnailImage
                          blob={video.thumbnail}
                          alt={proj.name}
                          className={styles.cardImg}
                        />
                      ) : (
                        <div className={styles.thumbnailPlaceholder}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <polygon points="23 7 16 12 23 17 23 7" />
                            <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                          </svg>
                          <span className={styles.placeholderLabel}>
                            {hasVideo ? 'Video Ready' : 'No Video Imported'}
                          </span>
                        </div>
                      )}

                      {hasVideo && video.duration && (
                        <span className={styles.durationBadge}>
                          {formatDuration(video.duration)}
                        </span>
                      )}
                    </Link>

                    {/* Card Body */}
                    <div className={styles.cardBody}>
                      <div className={styles.cardHeader}>
                        <Link href={`/app/projects/${proj.id}`} className={styles.cardTitleLink}>
                          <h2 className={styles.cardTitle}>{proj.name}</h2>
                        </Link>
                        <span
                          className={`${styles.cardStatus} ${
                            hasVideo ? styles.statusReady : styles.statusDraft
                          }`}
                        >
                          {hasVideo ? 'Video Imported' : 'Draft'}
                        </span>
                      </div>

                      {proj.description && (
                        <p className={styles.cardDesc}>{proj.description}</p>
                      )}

                      {/* Video specs & stats */}
                      <div className={styles.cardMeta}>
                        <div className={styles.metaRow}>
                          <span className={styles.metaKey}>Source File:</span>
                          <span className={styles.metaVal}>
                            {hasVideo ? video.name : '—'}
                          </span>
                        </div>

                        {hasVideo && (
                          <div className={styles.metaRow}>
                            <span className={styles.metaKey}>Size &amp; Res:</span>
                            <span className={styles.metaVal}>
                              {formatBytes(video.size)} • {video.resolution || 'Standard'}
                            </span>
                          </div>
                        )}

                        <div className={styles.metaRow}>
                          <span className={styles.metaKey}>Clips:</span>
                          <span className={styles.metaVal}>{proj.clipCount} generated</span>
                        </div>

                        <div className={styles.metaRow}>
                          <span className={styles.metaKey}>Last Updated:</span>
                          <span className={styles.metaVal}>
                            {new Date(proj.updatedAt || proj.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      {/* Card Actions */}
                      <div className={styles.cardActions}>
                        <Link
                          href={`/app/projects/${proj.id}`}
                          className={styles.openBtn}
                        >
                          Open Workspace
                        </Link>

                        <button
                          type="button"
                          className={styles.renameBtn}
                          onClick={() => {
                            setEditingProject(proj);
                            setRenameText(proj.name);
                          }}
                          title="Rename"
                        >
                          Rename
                        </button>

                        <button
                          type="button"
                          className={styles.deleteBtn}
                          onClick={() => setDeletingProject(proj)}
                          title="Delete Project"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal: Rename Project */}
        {editingProject && (
          <div className={styles.modalBackdrop}>
            <div className={styles.modal}>
              <div className={styles.modalHeader}>
                <h3 className={styles.modalTitle}>Rename Project</h3>
                <button
                  type="button"
                  className={styles.modalClose}
                  onClick={() => setEditingProject(null)}
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleRenameSubmit} className={styles.modalForm}>
                <div className={styles.fieldGroup}>
                  <label htmlFor="renameName" className={styles.label}>
                    Project Name
                  </label>
                  <input
                    id="renameName"
                    type="text"
                    className={styles.input}
                    value={renameText}
                    onChange={(e) => setRenameText(e.target.value)}
                    required
                    autoFocus
                  />
                </div>

                <div className={styles.modalActions}>
                  <button
                    type="button"
                    className={styles.cancelBtn}
                    onClick={() => setEditingProject(null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={styles.submitBtn}
                    disabled={!renameText.trim()}
                  >
                    Save
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Delete Confirmation (Warning about source videos) */}
        {deletingProject && (
          <div className={styles.modalBackdrop}>
            <div className={styles.modal}>
              <div className={styles.modalHeader}>
                <h3 className={styles.modalTitleCritical}>Delete Project?</h3>
                <button
                  type="button"
                  className={styles.modalClose}
                  onClick={() => setDeletingProject(null)}
                >
                  ✕
                </button>
              </div>

              <div className={styles.modalBody}>
                <p className={styles.deleteWarning}>
                  Are you sure you want to permanently delete <strong>{deletingProject.name}</strong>?
                </p>

                {deletingProject.sourceVideo && (
                  <div className={styles.warningBox}>
                    <strong>Warning:</strong> This project contains an imported source video (
                    {deletingProject.sourceVideo.name}, {formatBytes(deletingProject.sourceVideo.size)})
                    and {deletingProject.clipCount} clips. Deleting will permanently remove all associated media from your local browser storage.
                  </div>
                )}
              </div>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.cancelBtn}
                  onClick={() => setDeletingProject(null)}
                  disabled={deleting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className={styles.deleteConfirmBtn}
                  onClick={handleDeleteConfirm}
                  disabled={deleting}
                >
                  {deleting ? 'Deleting...' : 'Delete Permanently'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
