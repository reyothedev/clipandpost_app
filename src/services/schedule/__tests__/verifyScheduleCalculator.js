import assert from 'node:assert';
import {
  calculateScheduleEntries,
  getScheduleSummary,
  validateScheduleConfig,
  formatDisplayDate,
  formatDisplayTime
} from '../scheduleCalculator.js';

console.log('--- Running Block 6 Schedule Calculator Verification ---');

// Test 1: Example from user requirements
// Start: Nov 30, 2026, 10:00 AM, Every 6 hours, 4 clips
const sampleClips = [
  { id: 'clip-1', name: 'Clip 01', duration: 180 },
  { id: 'clip-2', name: 'Clip 02', duration: 180 },
  { id: 'clip-3', name: 'Clip 03', duration: 180 },
  { id: 'clip-4', name: 'Clip 04', duration: 180 }
];

const entries1 = calculateScheduleEntries({
  startDate: '2026-11-30',
  startTime: '10:00',
  intervalValue: 6,
  intervalUnit: 'hours',
  clips: sampleClips
});

assert.strictEqual(entries1.length, 4, 'Must have 4 calculated entries');
assert.strictEqual(entries1[0].displayTime.replace(/\s+/g, ' '), '10:00 AM', 'Clip 1 should be 10:00 AM');
assert.strictEqual(entries1[1].displayTime.replace(/\s+/g, ' '), '4:00 PM', 'Clip 2 should be 4:00 PM');
assert.strictEqual(entries1[2].displayTime.replace(/\s+/g, ' '), '10:00 PM', 'Clip 3 should be 10:00 PM');
assert.strictEqual(entries1[3].displayTime.replace(/\s+/g, ' '), '4:00 AM', 'Clip 4 should be 4:00 AM');

// Test month boundary check on Clip 4
const clip4Date = new Date(entries1[3].scheduledAt);
assert.strictEqual(clip4Date.getDate(), 1, 'Clip 4 must cross into Dec 1');
assert.strictEqual(clip4Date.getMonth(), 11, 'Month must be December (11)');
console.log('1. ✓ Prompt Example & Month Boundary (Nov 30 10:00 AM + 6h => Dec 1 4:00 AM) passed');

// Test 2: Year boundary crossing (Dec 31, 2026 11:00 PM + 2 hours => Jan 1, 2027 1:00 AM)
const yearClips = [
  { id: 'c1', name: 'New Year Eve Clip' },
  { id: 'c2', name: 'New Year Day Clip' }
];
const entries2 = calculateScheduleEntries({
  startDate: '2026-12-31',
  startTime: '23:00',
  intervalValue: 2,
  intervalUnit: 'hours',
  clips: yearClips
});
const d1 = new Date(entries2[0].scheduledAt);
const d2 = new Date(entries2[1].scheduledAt);
assert.strictEqual(d1.getFullYear(), 2026);
assert.strictEqual(d2.getFullYear(), 2027);
assert.strictEqual(d2.getDate(), 1);
assert.strictEqual(d2.getMonth(), 0); // January
console.log('2. ✓ Year Boundary Crossing (Dec 31 23:00 + 2h => Jan 1 01:00) passed');

// Test 3: Custom Minute intervals (e.g. 45 minutes)
const minuteClips = [
  { id: 'm1' },
  { id: 'm2' },
  { id: 'm3' }
];
const entries3 = calculateScheduleEntries({
  startDate: '2026-12-01',
  startTime: '09:00',
  intervalValue: 45,
  intervalUnit: 'minutes',
  clips: minuteClips
});
assert.strictEqual(entries3[0].displayTime.replace(/\s+/g, ' '), '9:00 AM');
assert.strictEqual(entries3[1].displayTime.replace(/\s+/g, ' '), '9:45 AM');
assert.strictEqual(entries3[2].displayTime.replace(/\s+/g, ' '), '10:30 AM');
console.log('3. ✓ Custom Minute Intervals (09:00, 09:45, 10:30) passed');

// Test 4: Validation checks
const pastValidation = validateScheduleConfig({
  startDate: '2020-01-01',
  startTime: '10:00',
  intervalValue: 6,
  intervalUnit: 'hours'
});
assert.strictEqual(pastValidation.valid, false, 'Past dates must be rejected');

const zeroValidation = validateScheduleConfig({
  startDate: '2099-01-01',
  startTime: '10:00',
  intervalValue: 0,
  intervalUnit: 'hours'
});
assert.strictEqual(zeroValidation.valid, false, 'Zero interval must be rejected');

const validConfig = validateScheduleConfig({
  startDate: '2099-01-01',
  startTime: '10:00',
  intervalValue: 3,
  intervalUnit: 'hours'
});
assert.strictEqual(validConfig.valid, true, 'Future date and valid interval must pass');
console.log('4. ✓ Validation constraints (past date, non-positive interval) passed');

// Test 5: Summary Generation
const summary = getScheduleSummary({
  intervalValue: 6,
  intervalUnit: 'hours',
  entries: entries1,
  caption: 'Check out my new podcast! #podcast',
  hasThumbnail: true
});
assert.strictEqual(summary.totalClips, 4);
assert.strictEqual(summary.intervalLabel, 'Every 6 hours');
assert.strictEqual(summary.captionStatus.includes('chars'), true);
assert.strictEqual(summary.thumbnailStatus, 'Custom cover image');
console.log('5. ✓ Schedule Summary generation passed');

console.log('\n🎉 ALL Block 6 Schedule Calculator Tests PASSED successfully!');
