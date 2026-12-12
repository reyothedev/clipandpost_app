/**
 * ClipAndPost — Block 6: Schedule Calculator Service
 * Computes scheduled posting timestamps, chronological sequence, presets,
 * date/time formatting, and boundary crossing validations.
 */

export const INTERVAL_PRESETS = [
  { id: '1h', label: 'Every 1 hour', value: 1, unit: 'hours' },
  { id: '3h', label: 'Every 3 hours', value: 3, unit: 'hours' },
  { id: '6h', label: 'Every 6 hours', value: 6, unit: 'hours' },
  { id: '12h', label: 'Every 12 hours', value: 12, unit: 'hours' },
  { id: '24h', label: 'Every 24 hours', value: 24, unit: 'hours' },
  { id: 'custom', label: 'Custom', value: null, unit: 'minutes' }
];

export const MIN_INTERVAL_MINUTES = 5;
export const MAX_CAPTION_LENGTH = 2200;

/**
 * Returns tomorrow's date formatted as YYYY-MM-DD in local time.
 * @returns {string}
 */
export const getDefaultStartDate = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const year = tomorrow.getFullYear();
  const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const day = String(tomorrow.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Returns today's date formatted as YYYY-MM-DD in local time.
 * Used as the minimum date allowed in date inputs.
 * @returns {string}
 */
export const getMinStartDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Returns default first post time (10:00 AM).
 * @returns {string}
 */
export const getDefaultStartTime = () => '10:00';

/**
 * Returns user's local timezone name (e.g., 'America/New_York', 'Asia/Kolkata').
 * @returns {string}
 */
export const getUserTimezone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
};

/**
 * Validates a given schedule configuration.
 *
 * @param {{
 *   startDate: string,
 *   startTime: string,
 *   intervalValue: number,
 *   intervalUnit: 'minutes' | 'hours'
 * }} config
 * @returns {{ valid: boolean, error?: string }}
 */
export const validateScheduleConfig = ({
  startDate,
  startTime,
  intervalValue,
  intervalUnit
}) => {
  if (!startDate) return { valid: false, error: 'Start date is required.' };
  if (!startTime) return { valid: false, error: 'First post time is required.' };

  const minDate = getMinStartDate();
  if (startDate < minDate) {
    return { valid: false, error: 'Start date cannot be in the past.' };
  }

  const num = Number(intervalValue);
  if (!Number.isFinite(num) || num <= 0) {
    return { valid: false, error: 'Posting interval must be a positive number greater than 0.' };
  }

  if (intervalUnit !== 'minutes' && intervalUnit !== 'hours') {
    return { valid: false, error: "Interval unit must be 'minutes' or 'hours'." };
  }

  const totalMinutes = intervalUnit === 'minutes' ? num : num * 60;
  if (totalMinutes < MIN_INTERVAL_MINUTES) {
    return { valid: false, error: `Posting interval must be at least ${MIN_INTERVAL_MINUTES} minutes.` };
  }

  // Prevent unreasonable interval spans (e.g. over 1 year per post)
  const maxHours = 365 * 24;
  const totalHours = totalMinutes / 60;
  if (totalHours > maxHours) {
    return { valid: false, error: 'Posting interval is too large.' };
  }

  return { valid: true };
};

/**
 * Formats a Date or ISO string into a friendly localized date (e.g., 'Nov 30, 2026').
 *
 * @param {Date | string} dateInput
 * @returns {string}
 */
export const formatDisplayDate = (dateInput) => {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (!d || isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

/**
 * Formats a Date or ISO string into a friendly localized time (e.g., '10:00 AM').
 *
 * @param {Date | string} dateInput
 * @returns {string}
 */
export const formatDisplayTime = (dateInput) => {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (!d || isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
};

/**
 * Calculates scheduled entries for each clip in sequence.
 * Accurately handles midnight crossings, multi-day spans, month/year boundaries,
 * and custom minute/hour intervals in local time.
 *
 * @param {{
 *   startDate: string,
 *   startTime: string,
 *   intervalValue: number,
 *   intervalUnit: 'minutes' | 'hours',
 *   clips: Array<Object>,
 *   timezone?: string
 * }} params
 * @returns {Array<{
 *   clipId: string,
 *   clipName: string,
 *   sequence: number,
 *   scheduledAt: string,
 *   displayDate: string,
 *   displayTime: string,
 *   duration: number,
 *   thumbnail: any
 * }>}
 */
export const calculateScheduleEntries = ({
  startDate,
  startTime,
  intervalValue,
  intervalUnit = 'hours',
  clips = []
}) => {
  if (!startDate || !startTime || !clips || clips.length === 0) {
    return [];
  }

  const [yearStr, monthStr, dayStr] = startDate.split('-');
  const [hourStr, minStr] = startTime.split(':');

  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10) - 1;
  const day = parseInt(dayStr, 10);
  const hour = parseInt(hourStr, 10);
  const minute = parseInt(minStr, 10);

  const baseDate = new Date(year, month, day, hour, minute, 0, 0);
  if (isNaN(baseDate.getTime())) return [];

  const val = Number(intervalValue);
  const safeVal = Number.isFinite(val) && val > 0 ? val : 1;
  const intervalMs =
    intervalUnit === 'minutes' ? safeVal * 60 * 1000 : safeVal * 60 * 60 * 1000;

  return clips.map((clip, index) => {
    const scheduledDate = new Date(baseDate.getTime() + index * intervalMs);
    const iso = scheduledDate.toISOString();

    return {
      clipId: clip.id,
      clipName: clip.name || `Clip ${String(index + 1).padStart(2, '0')}`,
      sequence: index + 1,
      sequenceNumber: index + 1,
      scheduledAt: iso,
      scheduledDateTime: iso,
      displayDate: formatDisplayDate(scheduledDate),
      displayTime: formatDisplayTime(scheduledDate),
      formattedDate: formatDisplayDate(scheduledDate),
      formattedTime: formatDisplayTime(scheduledDate),
      duration: clip.duration || 0,
      thumbnail: clip.thumbnail || null
    };
  });
};

/**
 * Robustly formats an entry's scheduled date and time.
 * Handles both in-memory entries and Supabase records with scheduled_at.
 *
 * @param {Object} entry
 * @returns {string}
 */
export const formatEntryDateTime = (entry) => {
  if (!entry) return '—';
  if (entry.displayDate && entry.displayTime) {
    return `${entry.displayDate} at ${entry.displayTime}`;
  }
  if (entry.formattedDate && entry.formattedTime) {
    return `${entry.formattedDate} at ${entry.formattedTime}`;
  }
  const dateStr = entry.scheduled_at || entry.scheduledAt || entry.scheduledDateTime;
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '—';
  return `${formatDisplayDate(d)} at ${formatDisplayTime(d)}`;
};

/**
 * Produces a human-readable summary of the schedule.
 *
 * @param {{
 *   startDate: string,
 *   startTime: string,
 *   intervalValue: number,
 *   intervalUnit: 'minutes' | 'hours',
 *   entries: Array<Object>,
 *   caption?: string,
 *   hasThumbnail?: boolean,
 *   timezone?: string
 * }} params
 * @returns {{
 *   totalClips: number,
 *   intervalLabel: string,
 *   firstScheduledPost: string,
 *   lastScheduledPost: string,
 *   timezone: string,
 *   captionStatus: string,
 *   thumbnailStatus: string
 * }}
 */
export const getScheduleSummary = ({
  intervalValue,
  intervalUnit,
  entries = [],
  caption = '',
  hasThumbnail = false,
  timezone
}) => {
  const totalClips = entries.length;
  const firstEntry = entries[0];
  const lastEntry = entries[entries.length - 1];

  const safeVal = Number(intervalValue) || 1;
  const intervalLabel =
    intervalUnit === 'minutes'
      ? safeVal === 1
        ? 'Every 1 minute'
        : `Every ${safeVal} minutes`
      : safeVal === 1
      ? 'Every 1 hour'
      : `Every ${safeVal} hours`;

  const firstScheduledPost = firstEntry
    ? `${firstEntry.displayDate} at ${firstEntry.displayTime}`
    : '—';

  const lastScheduledPost = lastEntry
    ? `${lastEntry.displayDate} at ${lastEntry.displayTime}`
    : '—';

  const captionTrimmed = (caption || '').trim();
  const captionStatus = captionTrimmed
    ? `Configured (${captionTrimmed.length} char${captionTrimmed.length === 1 ? '' : 's'})`
    : 'None (no caption)';

  const thumbnailStatus = hasThumbnail ? 'Custom cover image' : 'Clip thumbnails';

  return {
    totalClips,
    intervalLabel,
    firstScheduledPost,
    lastScheduledPost,
    timezone: timezone || getUserTimezone(),
    captionStatus,
    thumbnailStatus
  };
};

/**
 * Resolves template variables in a caption string.
 * Supports `{{clip_no}}` and `{{project name}}` / `{{project_name}}`.
 *
 * @param {string} template
 * @param {{ clipNo?: number|string, projectName?: string }} [vars]
 * @returns {string}
 */
export const resolveCaptionTemplate = (template, { clipNo, projectName } = {}) => {
  if (!template) return '';
  let result = String(template);
  if (clipNo !== undefined && clipNo !== null) {
    result = result.replace(/\{\{\s*clip_no\s*\}\}/gi, String(clipNo));
  }
  if (projectName !== undefined && projectName !== null) {
    result = result.replace(/\{\{\s*project[\s_]+name\s*\}\}/gi, String(projectName));
  }
  return result;
};
