'use client';

import React from 'react';
import styles from './ScheduleOverview.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import ScheduleCalendar from './components/ScheduleCalendar/ScheduleCalendar';
import ScheduleDayPanel from './components/ScheduleDayPanel/ScheduleDayPanel';
import { useScheduleOverview } from './useScheduleOverview';

export default function ScheduleOverview() {
  const s = useScheduleOverview();

  return (
    <div className={styles.pageContainer}>
      {s.error && (
        <div className={`${styles.alertBox} ${styles.alertError}`} role="alert">
          <div className={styles.alertContent}>
            <AppIcon name="alertCircle" />
            <span>{s.error}</span>
          </div>
          <div className={styles.alertActions}>
            <button type="button" className={styles.retryBtn} onClick={() => s.loadData()}>
              Retry
            </button>
            <button
              type="button"
              className={styles.dismissBtn}
              onClick={() => s.setError(null)}
              aria-label="Dismiss error"
            >
              <AppIcon name="x" />
            </button>
          </div>
        </div>
      )}

      {s.notice && (
        <div className={`${styles.alertBox} ${styles.alertSuccess}`} role="status">
          <div className={styles.alertContent}>
            <AppIcon name="checkCircle" />
            <span>{s.notice}</span>
          </div>
          <button
            type="button"
            className={styles.dismissBtn}
            onClick={() => s.setNotice(null)}
            aria-label="Dismiss message"
          >
            <AppIcon name="x" />
          </button>
        </div>
      )}

      {s.loading ? (
        <div className={styles.skeletonGrid} aria-busy="true">
          <div className={styles.skeletonCalendar} />
          <div className={styles.skeletonPanel} />
        </div>
      ) : (
        <div className={styles.calendarLayout}>
          <ScheduleCalendar
            year={s.currentMonth.year}
            month={s.currentMonth.month}
            entriesByDate={s.entriesByDate}
            selectedDateKey={s.selectedDateKey}
            onSelectDate={s.setSelectedDateKey}
            onPrevMonth={() => s.shiftMonth(-1)}
            onNextMonth={() => s.shiftMonth(1)}
            onToday={s.goToToday}
            schedules={s.enrichedSchedules}
            projectFilter={s.projectFilter}
            onProjectFilterChange={s.setProjectFilter}
          />

          <ScheduleDayPanel
            selectedDateKey={s.selectedDateKey}
            entries={s.selectedEntries}
            busyKey={s.busyKey}
            isInstagramConnected={s.isInstagramConnected}
            onPublishNow={s.handlePublishNow}
            onRetryEntry={s.handleRetryEntry}
            onCancelEntry={s.handleCancelEntry}
            onTogglePause={s.handleTogglePause}
          />
        </div>
      )}
    </div>
  );
}
