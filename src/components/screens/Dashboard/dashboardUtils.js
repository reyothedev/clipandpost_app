import { formatDisplayDate, formatDisplayTime } from '@/services/schedule/scheduleCalculator';

export function getOverallPublishingState(schedules, queuedCount, publishedCount, isInstagramConnected) {
  const hasProcessing = schedules.some((s) =>
    (s.entries || []).some((e) => e.status === 'processing')
  );
  const hasActiveSchedule = schedules.some((s) => s.status === 'scheduled');
  const hasPaused = schedules.some((s) => s.status === 'paused');

  if (hasProcessing) return { label: 'Publishing', tone: 'processing' };
  if (hasActiveSchedule && queuedCount > 0) {
    return isInstagramConnected
      ? { label: 'Scheduled', tone: 'active' }
      : { label: 'Account Needed', tone: 'warning' };
  }
  if (hasPaused) return { label: 'Paused', tone: 'warning' };
  if (publishedCount > 0 && queuedCount === 0) return { label: 'Completed', tone: 'success' };
  return { label: 'Idle', tone: 'neutral' };
}

export function getEntryTone(status, scheduleStatus) {
  if (status === 'processing') return { label: 'Processing', tone: 'processing' };
  if (status === 'retrying') return { label: 'Retrying', tone: 'warning' };
  if (scheduleStatus === 'paused') return { label: 'Paused', tone: 'neutral' };
  return { label: 'Scheduled', tone: 'active' };
}

export function buildScheduleOverview(schedules, projectMap, isInstagramConnected) {
  let queuedCount = 0;
  let publishedCount = 0;
  let nextTs = null;
  const upcomingEntries = [];

  schedules.forEach((sch) => {
    queuedCount += sch.pendingCount || 0;
    publishedCount += sch.publishedCount || 0;
    const proj = projectMap.get(sch.projectId);
    const projectName = proj?.name || 'Untitled Project';

    if (sch.status === 'scheduled' && sch.nextPlannedAt) {
      const ts = new Date(sch.nextPlannedAt).getTime();
      if (!Number.isNaN(ts) && (nextTs === null || ts < nextTs)) {
        nextTs = ts;
      }
    }

    (sch.entries || []).forEach((entry) => {
      if (['scheduled', 'pending', 'retrying', 'processing'].includes(entry.status)) {
        upcomingEntries.push({
          id: entry.id,
          projectId: sch.projectId,
          projectName,
          clipName: entry.clip_name || `Clip ${entry.sequence}`,
          scheduledAt: entry.scheduled_at,
          status: entry.status,
          scheduleStatus: sch.status,
        });
      }
    });
  });

  upcomingEntries.sort(
    (a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
  );

  const nextDate = nextTs ? new Date(nextTs).toISOString() : null;
  const nextPublishingTime = nextDate
    ? `${formatDisplayDate(nextDate)} · ${formatDisplayTime(nextDate)}`
    : 'None queued';

  const publishingState = getOverallPublishingState(
    schedules,
    queuedCount,
    publishedCount,
    isInstagramConnected
  );

  const primarySchedule = schedules.find((s) => s.status === 'scheduled') || schedules[0] || null;

  return {
    queuedCount,
    nextPublishingTime,
    publishingState,
    upcomingEntries: upcomingEntries.slice(0, 4),
    primarySchedule,
  };
}

export function getInstagramAvailability(account) {
  const isConnected = Boolean(account && account.username);
  const tokenExpiresAt = account?.token_expires_at ? new Date(account.token_expires_at) : null;
  const validDate = tokenExpiresAt && !Number.isNaN(tokenExpiresAt.getTime());
  const isTokenExpired = Boolean(validDate && tokenExpiresAt <= new Date());

  if (isConnected && !isTokenExpired) {
    return {
      isConnected: true,
      isTokenExpired: false,
      badgeLabel: 'Connected',
      title: 'Publishing available',
      description: validDate
        ? `Direct Reels publishing and automated schedules active (token valid through ${formatDisplayDate(tokenExpiresAt)}).`
        : 'Direct Reels publishing and automated schedules are active.',
    };
  }

  if (isConnected && isTokenExpired) {
    return {
      isConnected: true,
      isTokenExpired: true,
      badgeLabel: 'Reconnect Needed',
      title: 'Session expired — reconnect required',
      description: 'Reconnect via Meta OAuth to resume scheduled and immediate Reels publishing.',
    };
  }

  return {
    isConnected: false,
    isTokenExpired: false,
    badgeLabel: 'Disconnected',
    title: 'Publishing unavailable',
    description:
      'Connect your Instagram account via OAuth to publish clips directly or run scheduled posts.',
  };
}
