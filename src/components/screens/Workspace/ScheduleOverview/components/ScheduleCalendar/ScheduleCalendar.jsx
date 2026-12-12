'use client';

import React, { useMemo } from 'react';
import styles from './ScheduleCalendar.module.scss';
import AppIcon from '@/components/common/AppIcon/AppIcon';
import { formatDisplayTime } from '@/services/schedule/scheduleCalculator';
import {
  WEEKDAYS,
  MONTH_NAMES,
  buildCalendarCells,
  getCalendarEntryMeta,
} from '../../scheduleCalendarUtils';

export default function ScheduleCalendar({
  year,
  month,
  entriesByDate,
  selectedDateKey,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
  onToday,
  schedules = [],
  projectFilter = 'all',
  onProjectFilterChange,
}) {
  const cells = useMemo(() => buildCalendarCells(year, month), [year, month]);
  const titleLabel = `${MONTH_NAMES[month]} ${year}`;

  return (
    <section className={styles.calendarCard} aria-label="Publishing Calendar">
      <div className={styles.toolbar}>
        <div className={styles.monthControls}>
          <h2 className={styles.monthTitle}>{titleLabel}</h2>
          <div className={styles.navButtons}>
            <button
              type="button"
              className={styles.navBtn}
              onClick={onPrevMonth}
              aria-label="Previous month"
            >
              <AppIcon name="chevronLeft" />
            </button>
            <button type="button" className={styles.todayBtn} onClick={onToday}>
              Today
            </button>
            <button
              type="button"
              className={styles.navBtn}
              onClick={onNextMonth}
              aria-label="Next month"
            >
              <AppIcon name="chevronRight" />
            </button>
          </div>
        </div>

        <div className={styles.rightControls}>
          {schedules.length > 1 && (
            <select
              aria-label="Filter calendar by project"
              className={styles.projectSelect}
              value={projectFilter}
              onChange={(e) => onProjectFilterChange(e.target.value)}
            >
              <option value="all">All Projects</option>
              {schedules.map((sch) => (
                <option key={sch.projectId} value={sch.projectId}>
                  {sch.projectName}
                </option>
              ))}
            </select>
          )}

          <div className={styles.legend} aria-hidden="true">
            <span className={styles.legendItem}>
              <span className={`${styles.legendDot} ${styles.dotActive}`} />
              Scheduled
            </span>
            <span className={styles.legendItem}>
              <span className={`${styles.legendDot} ${styles.dotSuccess}`} />
              Published
            </span>
            <span className={styles.legendItem}>
              <span className={`${styles.legendDot} ${styles.dotError}`} />
              Failed
            </span>
          </div>
        </div>
      </div>

      <div className={styles.weekdayRow} aria-hidden="true">
        {WEEKDAYS.map((day) => (
          <div key={day} className={styles.weekdayCell}>
            {day}
          </div>
        ))}
      </div>

      <div className={styles.daysGrid} role="grid" aria-label={titleLabel}>
        {cells.map((cell) => {
          const dayEntries = entriesByDate.get(cell.key) || [];
          const visibleEntries = dayEntries.slice(0, 3);
          const overflowCount = dayEntries.length - visibleEntries.length;
          const isSelected = selectedDateKey === cell.key;

          return (
            <button
              key={cell.key}
              type="button"
              onClick={() => onSelectDate(cell.key)}
              aria-label={`${cell.key}, ${dayEntries.length} posts`}
              aria-pressed={isSelected}
              className={`${styles.dayCell} ${!cell.isCurrentMonth ? styles.outsideDay : ''} ${
                cell.isToday ? styles.todayCell : ''
              } ${isSelected ? styles.selectedCell : ''}`.trim()}
            >
              <div className={styles.dayTop}>
                <span className={`${styles.dayNum} ${cell.isToday ? styles.todayBadge : ''}`}>
                  {cell.dayNumber}
                </span>
                {dayEntries.length > 0 && (
                  <span className={styles.mobileCount}>{dayEntries.length}</span>
                )}
              </div>

              <div className={styles.eventsStack}>
                {visibleEntries.map((entry) => {
                  const meta = getCalendarEntryMeta(entry.status, entry.scheduleStatus);
                  const timeText = formatDisplayTime(entry.published_at || entry.scheduled_at);
                  const titleText = entry.clip_name || `Clip ${entry.sequence}`;

                  return (
                    <span
                      key={entry.id}
                      className={`${styles.eventPill} ${styles[`pill_${meta.tone}`]}`}
                      title={`${timeText} · ${titleText} (${meta.label})`}
                    >
                      <span className={styles.pillTime}>{timeText}</span>
                      <span className={styles.pillTitle}>{titleText}</span>
                    </span>
                  );
                })}

                {overflowCount > 0 && (
                  <span className={styles.moreCount}>+{overflowCount} more</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
