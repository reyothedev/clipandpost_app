'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { getAllProjects } from '@/services/storage';
import { getConnectedAccount } from '@/services/instagram/instagramService';
import {
  getAllSchedules,
  publishEntryNow,
  manageScheduleAction,
} from '@/services/schedule/scheduleService';
import { toLocalDateKey } from './scheduleCalendarUtils';

export function useScheduleOverview() {
  const [schedules, setSchedules] = useState([]);
  const [projects, setProjects] = useState([]);
  const [isInstagramConnected, setIsInstagramConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [busyKey, setBusyKey] = useState(null);
  const [projectFilter, setProjectFilter] = useState('all');

  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selectedDateKey, setSelectedDateKey] = useState(() => toLocalDateKey(new Date()));

  const loadData = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const [allSchedules, localProjects, igResult] = await Promise.all([
        getAllSchedules(),
        getAllProjects().catch(() => []),
        getConnectedAccount().catch(() => ({ connected: false })),
      ]);
      setSchedules(allSchedules || []);
      setProjects(localProjects || []);
      setIsInstagramConnected(Boolean(igResult?.connected && igResult?.account));
      setError(null);
    } catch (err) {
      setError(err.message || 'Unable to load scheduled posts.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [allSchedules, localProjects, igResult] = await Promise.all([
          getAllSchedules(),
          getAllProjects().catch(() => []),
          getConnectedAccount().catch(() => ({ connected: false })),
        ]);
        if (!active) return;
        setSchedules(allSchedules || []);
        setProjects(localProjects || []);
        setIsInstagramConnected(Boolean(igResult?.connected && igResult?.account));
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Unable to load scheduled posts.');
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  const hasProcessing = useMemo(
    () => schedules.some((s) => (s.entries || []).some((e) => e.status === 'processing')),
    [schedules]
  );

  useEffect(() => {
    if (!hasProcessing) return undefined;
    const timer = setInterval(() => {
      loadData({ silent: true });
    }, 10000);
    return () => clearInterval(timer);
  }, [hasProcessing, loadData]);

  const enrichedSchedules = useMemo(() => {
    const projectMap = new Map(projects.map((p) => [p.id, p]));
    return schedules.map((sch) => ({
      ...sch,
      projectName: projectMap.get(sch.projectId)?.name || sch.projectName || 'Untitled Project',
    }));
  }, [schedules, projects]);

  const entriesByDate = useMemo(() => {
    const map = new Map();
    enrichedSchedules.forEach((sch) => {
      if (projectFilter !== 'all' && sch.projectId !== projectFilter) return;
      (sch.entries || []).forEach((entry) => {
        const dateKey = toLocalDateKey(entry.published_at || entry.scheduled_at);
        if (!dateKey) return;
        const enriched = {
          ...entry,
          projectId: sch.projectId,
          projectName: sch.projectName,
          scheduleStatus: sch.status,
        };
        if (!map.has(dateKey)) map.set(dateKey, []);
        map.get(dateKey).push(enriched);
      });
    });

    map.forEach((list) => {
      list.sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime());
    });
    return map;
  }, [enrichedSchedules, projectFilter]);

  const selectedEntries = useMemo(
    () => entriesByDate.get(selectedDateKey) || [],
    [entriesByDate, selectedDateKey]
  );

  const shiftMonth = (delta) => {
    setCurrentMonth(({ year, month }) => {
      const next = new Date(year, month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const goToToday = () => {
    const now = new Date();
    setCurrentMonth({ year: now.getFullYear(), month: now.getMonth() });
    setSelectedDateKey(toLocalDateKey(now));
  };

  const runAction = async (key, fn, successText) => {
    setBusyKey(key);
    setError(null);
    try {
      await fn();
      await loadData({ silent: true });
      if (successText) setNotice(successText);
    } catch (err) {
      setError(err.message || 'Schedule action failed.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleTogglePause = (projectId, projectName, scheduleStatus) => {
    const action = scheduleStatus === 'paused' ? 'resume' : 'pause';
    return runAction(
      `plan:${projectId}`,
      () => manageScheduleAction({ action, projectId }),
      action === 'pause'
        ? `Paused schedule for "${projectName}".`
        : `Resumed schedule for "${projectName}".`
    );
  };

  const handlePublishNow = (entry) =>
    runAction(
      `entry:${entry.id}`,
      () => publishEntryNow(entry.id),
      `Published "${entry.clip_name || `Clip ${entry.sequence}`}" to Instagram.`
    );

  const handleRetryEntry = (entry) =>
    runAction(
      `entry:${entry.id}`,
      () => manageScheduleAction({ action: 'retry_entry', entryId: entry.id }),
      `Queued "${entry.clip_name || `Clip ${entry.sequence}`}" for retry.`
    );

  const handleCancelEntry = (entry) =>
    runAction(
      `entry:${entry.id}`,
      () => manageScheduleAction({ action: 'cancel_entry', entryId: entry.id }),
      `Cancelled scheduled post "${entry.clip_name || `Clip ${entry.sequence}`}".`
    );

  return {
    loading,
    error,
    setError,
    notice,
    setNotice,
    busyKey,
    isInstagramConnected,
    enrichedSchedules,
    entriesByDate,
    selectedEntries,
    projectFilter,
    setProjectFilter,
    currentMonth,
    selectedDateKey,
    setSelectedDateKey,
    shiftMonth,
    goToToday,
    loadData,
    handleTogglePause,
    handlePublishNow,
    handleRetryEntry,
    handleCancelEntry,
  };
}
