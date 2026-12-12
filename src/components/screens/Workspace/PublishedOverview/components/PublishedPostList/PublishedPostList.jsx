'use client';

/* eslint-disable @next/next/no-img-element */
import React from 'react';
import Link from 'next/link';
import styles from './PublishedPostList.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { getR2PublicUrl } from '@/services/schedule/scheduleService';
import { formatDisplayDate, formatDisplayTime } from '@/services/schedule/scheduleCalculator';

export default function PublishedPostList({
  posts = [],
  projectOptions = [],
  search = '',
  onSearchChange,
  projectFilter = 'all',
  onProjectFilterChange,
}) {
  return (
    <section className={styles.section} aria-label="Published Posts">
      <div className={styles.headerRow}>
        <div>
          <h2 className={styles.sectionTitle}>Published Reels</h2>
          <p className={styles.sectionSubtitle}>
            Completed Instagram posts sorted from most recent to oldest
          </p>
        </div>

        <div className={styles.controls}>
          <input
            type="search"
            className={styles.searchInput}
            placeholder="Search clip, project, or caption..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search published posts"
          />

          {projectOptions.length > 1 && (
            <select
              className={styles.projectSelect}
              aria-label="Filter by project"
              value={projectFilter}
              onChange={(e) => onProjectFilterChange(e.target.value)}
            >
              <option value="all">All Projects</option>
              {projectOptions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {posts.length === 0 ? (
        <div className={styles.emptyCard}>
          <p className={styles.emptyTitle}>No published posts match your search</p>
          <p className={styles.emptyText}>Try clearing the search query or switching projects.</p>
        </div>
      ) : (
        <div className={styles.listCard}>
          <ul className={styles.rows}>
            {posts.map((post) => {
              const coverUrl = getR2PublicUrl(post.thumbnailStorageKey);
              const dateLabel = post.publishedAt
                ? `${formatDisplayDate(post.publishedAt)} · ${formatDisplayTime(post.publishedAt)}`
                : 'Published';

              return (
                <li key={post.id} className={styles.row}>
                  <div className={styles.thumbBox}>
                    {coverUrl ? (
                      <img src={coverUrl} alt="" className={styles.thumbImg} />
                    ) : (
                      <AppIcon name="film" />
                    )}
                  </div>

                  <div className={styles.mainCopy}>
                    <div className={styles.titleRow}>
                      <span className={styles.clipName}>
                        {post.clip_name || `Clip ${post.sequence}`}
                      </span>
                      <span className={styles.seqBadge}>#{post.sequence}</span>
                      <span className={styles.statusBadge}>Published</span>
                    </div>

                    <div className={styles.metaRow}>
                      <Link
                        href={`/projects/${post.projectId}?stage=schedule`}
                        className={styles.projectLink}
                      >
                        {post.projectName}
                      </Link>
                      <span aria-hidden="true">•</span>
                      <span>{dateLabel}</span>
                    </div>

                    {post.caption && <p className={styles.captionText}>{post.caption}</p>}
                  </div>

                  <div className={styles.actions}>
                    {post.instagram_permalink ? (
                      <a
                        href={post.instagram_permalink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.igBtn}
                      >
                        <span>View on Instagram</span>
                        <AppIcon name="arrowUpRight" />
                      </a>
                    ) : (
                      <span className={styles.mediaIdTag}>Published to Instagram</span>
                    )}

                    <Link
                      href={`/projects/${post.projectId}?stage=schedule`}
                      className={styles.openBtn}
                    >
                      <span>Project</span>
                      <AppIcon name="chevronRight" />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
