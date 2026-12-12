export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function toLocalDateKey(dateLike) {
  if (!dateLike) return '';
  const d = dateLike instanceof Date ? dateLike : new Date(dateLike);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function buildCalendarCells(year, month) {
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = startOffset + daysInMonth > 35 ? 42 : 35;
  const todayKey = toLocalDateKey(new Date());

  const cells = [];
  for (let i = 0; i < totalCells; i += 1) {
    const cellDate = new Date(year, month, 1 - startOffset + i);
    const key = toLocalDateKey(cellDate);
    cells.push({
      key,
      date: cellDate,
      dayNumber: cellDate.getDate(),
      isCurrentMonth: cellDate.getMonth() === month,
      isToday: key === todayKey,
    });
  }
  return cells;
}

export function formatSelectedDateTitle(dateKey) {
  if (!dateKey) return '';
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getCalendarEntryMeta(status, scheduleStatus) {
  if (status === 'published') return { label: 'Published', tone: 'success' };
  if (status === 'processing') return { label: 'Processing', tone: 'processing' };
  if (status === 'retrying') return { label: 'Retrying', tone: 'warning' };
  if (status === 'failed') return { label: 'Failed', tone: 'error' };
  if (status === 'cancelled') return { label: 'Cancelled', tone: 'neutral' };
  if (scheduleStatus === 'paused') return { label: 'Paused', tone: 'warning' };
  return { label: 'Scheduled', tone: 'active' };
}
