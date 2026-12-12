'use client';

/* eslint-disable @next/next/no-img-element */
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import styles from './ProjectsDashboard.module.scss';
import ThumbnailImage from '../components/ThumbnailImage/ThumbnailImage';
import {
  getHydratedProjects,
  updateProject,
  deleteProject,
  formatBytes
} from '@/services/storage';
import { getAllSchedules, getR2PublicUrl } from '@/services/schedule/scheduleService';
import { formatDuration } from '@/services/video/metadata';

function getProjectBadge(proj, schedule, clipTotal) {
  const schedStatus = schedule?.status || proj.scheduleStatus;
  if (schedStatus === 'completed') return { label: 'Completed', ready: true };
  if (schedStatus === 'paused') return { label: 'Paused', ready: false };
  if (schedStatus === 'scheduled') return { label: 'Scheduled', ready: true };
  if (clipTotal > 0) return { label: proj.isCloudOnly ? 'Clips Uploaded' : 'Clips Ready', ready: true };
  if (proj.sourceVideo) return { label: 'Video Imported', ready: true };
  return { label: 'Draft', ready: false };
}

export default function ProjectsDashboard() {
  const [projects, setProjects] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [editingProject, setEditingProject] = useState(null);
  const [renameText, setRenameText] = useState('');

  const [deletingProject, setDeletingProject] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProjects = useCallback(async () => {
    try {
      setError(null);
      const [hydrated, allSchedules] = await Promise.all([
        getHydratedProjects(),
        getAllSchedules().catch(() => [])
      ]);
      setProjects(hydrated);
      setSchedules(allSchedules || []);
    } catch (err) {
      console.error('[ProjectsDashboard] Load error:', err);
      setError(err.message || 'Unable to load your projects.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function initProjects() {
      try {
        const [hydrated, allSchedules] = await Promise.all([
          getHydratedProjects(),
          getAllSchedules().catch(() => [])
        ]);
        if (!active) return;
        setProjects(hydrated);
        setSchedules(allSchedules || []);
        setError(null);
      } catch (err) {
        if (!active) return;
        console.error('[ProjectsDashboard] Load error:', err);
        setError(err.message || 'Unable to load your projects.');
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

  const scheduleByProjectId = useMemo(() => {
    const map = new Map();
    schedules.forEach((sch) => {
      if (sch.projectId) map.set(sch.projectId, sch);
    });
    return map;
  }, [schedules]);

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
              <Link href="/projects/new" className={styles.createButton}>
                + Create Your First Project
              </Link>
            </div>
          ) : (
            <div className={styles.grid}>
              {projects.map((proj) => {
                const video = proj.sourceVideo;
                const hasVideo = Boolean(video);
                const schedule = scheduleByProjectId.get(proj.id) || null;
                const clipTotal = proj.clipCount || schedule?.clipCount || 0;
                const badge = getProjectBadge(proj, schedule, clipTotal);
                const localThumb = video?.thumbnail || proj.fallbackThumbnail || null;
                const coverUrl = getR2PublicUrl(
                  proj.thumbnailStorageKey || schedule?.thumbnailStorageKey
                );
                const firstClipUrl = getR2PublicUrl(proj.firstClipKey);
                const displayDuration = video?.duration || proj.totalDuration || 0;

                return (
                  <div key={proj.id} className={styles.projectCard}>
                    {/* Thumbnail preview area */}
                    <Link
                      href={`/projects/${proj.id}`}
                      className={styles.cardThumbnailLink}
                    >
                      {localThumb ? (
                        <ThumbnailImage
                          blob={localThumb}
                          alt={proj.name}
                          className={styles.cardImg}
                        />
                      ) : coverUrl ? (
                        <img
                          src={coverUrl}
                          alt={proj.name}
                          className={styles.cardImg}
                        />
                      ) : firstClipUrl ? (
                        <video
                          src={`${firstClipUrl}#t=0.5`}
                          preload="metadata"
                          muted
                          playsInline
                          className={styles.cardImg}
                        />
                      ) : (
                        <div className={styles.thumbnailPlaceholder}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <polygon points="23 7 16 12 23 17 23 7" />
                            <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                          </svg>
                          <span className={styles.placeholderLabel}>
                            {clipTotal > 0 ? 'Clips Ready' : hasVideo ? 'Video Ready' : 'No Video Imported'}
                          </span>
                        </div>
                      )}

                      {displayDuration > 0 && (
                        <span className={styles.durationBadge}>
                          {formatDuration(displayDuration)}
                        </span>
                      )}
                    </Link>

                    {/* Card Body */}
                    <div className={styles.cardBody}>
                      <div className={styles.cardHeader}>
                        <Link href={`/projects/${proj.id}`} className={styles.cardTitleLink}>
                          <h2 className={styles.cardTitle}>{proj.name}</h2>
                        </Link>
                        <span
                          className={`${styles.cardStatus} ${
                            badge.ready ? styles.statusReady : styles.statusDraft
                          }`}
                        >
                          {badge.label}
                        </span>
                      </div>

                      {proj.description && (
                        <p className={styles.cardDesc}>{proj.description}</p>
                      )}

                      {/* Video specs & stats */}
                      <div className={styles.cardMeta}>
                        {hasVideo ? (
                          <>
                            <div className={styles.metaRow}>
                              <span className={styles.metaKey}>Source File:</span>
                              <span className={styles.metaVal}>{video.name}</span>
                            </div>
                            <div className={styles.metaRow}>
                              <span className={styles.metaKey}>Size &amp; Res:</span>
                              <span className={styles.metaVal}>
                                {formatBytes(video.size)} • {video.resolution || 'Standard'}
                              </span>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className={styles.metaRow}>
                              <span className={styles.metaKey}>Clip Length:</span>
                              <span className={styles.metaVal}>
                                {Math.max(1, Math.round((proj.clipDurationSeconds || 60) / 60))} min segments
                              </span>
                            </div>
                            {proj.totalClipSize > 0 && (
                              <div className={styles.metaRow}>
                                <span className={styles.metaKey}>Media Size:</span>
                                <span className={styles.metaVal}>{formatBytes(proj.totalClipSize)}</span>
                              </div>
                            )}
                          </>
                        )}

                        <div className={styles.metaRow}>
                          <span className={styles.metaKey}>Clips:</span>
                          <span className={styles.metaVal}>
                            {clipTotal} {clipTotal === 1 ? 'clip' : 'clips'}
                          </span>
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
                          href={`/projects/${proj.id}`}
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
                    and {deletingProject.clipCount} clips. Deleting will permanently remove all associated media from this device.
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
