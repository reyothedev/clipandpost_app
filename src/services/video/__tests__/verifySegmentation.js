/**
 * Unit Verification for Video Segmentation Planner (Block 4)
 * Run with: node src/services/video/__tests__/verifySegmentation.js
 */

import assert from 'node:assert/strict';
import {
  calculateSegments,
  formatSegmentDurationLabel,
  getFileNamingParts
} from '../segmentation.js';

console.log('--- Running Block 4 Segmentation Planner Tests ---');

// 1. Even division: 10 minutes (600s) / 60s => 10 clips
const evenPlan = calculateSegments({
  duration: 600,
  segmentDurationSeconds: 60,
  sourceFileName: 'Podcast Episode 1.mp4',
  mimeType: 'video/mp4'
});

assert.equal(evenPlan.segments.length, 10, 'Expected 10 clips for 600s / 60s');
assert.equal(evenPlan.hasRemainder, false, 'Even division should not have remainder');
assert.equal(evenPlan.segments[0].name, 'Clip 01');
assert.equal(evenPlan.segments[0].startFormatted, '00:00');
assert.equal(evenPlan.segments[0].endFormatted, '01:00');
assert.equal(evenPlan.segments[9].name, 'Clip 10');
assert.equal(evenPlan.segments[9].startFormatted, '09:00');
assert.equal(evenPlan.segments[9].endFormatted, '10:00');
assert.equal(evenPlan.segments[0].estimatedFileName, 'clip_01_podcast-episode-1.mp4');
console.log('1. ✓ Even division (10m / 60s => 10 clips) passed');

// 2. Uneven remainder: 225s (3m 45s) / 60s => 4 clips (final clip = 45s)
const unevenPlan = calculateSegments({
  duration: 225,
  segmentDurationSeconds: 60,
  sourceFileName: 'demo_reel.mov',
  mimeType: 'video/quicktime'
});

assert.equal(unevenPlan.segments.length, 4, 'Expected 4 clips for 225s / 60s');
assert.equal(unevenPlan.hasRemainder, true, 'Uneven division must retain remainder');
assert.equal(unevenPlan.segments[3].startFormatted, '03:00');
assert.equal(unevenPlan.segments[3].endFormatted, '03:45');
assert.equal(unevenPlan.segments[3].duration, 45);
assert.equal(unevenPlan.segments[3].isRemainder, true);
assert.equal(unevenPlan.segments[3].estimatedFileName, 'clip_04_demo-reel.mov');
console.log('2. ✓ Uneven remainder retention (3m45s / 60s => 60,60,60,45s) passed');

// 3. Long video: 3 hours (10800s) / 90s => 120 clips with 3-digit padding
const longPlan = calculateSegments({
  duration: 10800,
  segmentDurationSeconds: 90,
  sourceFileName: 'Full Stream.webm',
  mimeType: 'video/webm'
});

assert.equal(longPlan.segments.length, 120, 'Expected 120 clips for 3h / 90s');
assert.equal(longPlan.segments[0].name, 'Clip 001');
assert.equal(longPlan.segments[119].name, 'Clip 120');
assert.equal(longPlan.segments[119].endFormatted, '03:00:00');
assert.equal(getFileNamingParts('Full Stream.webm', 'video/webm').extension, 'webm');
console.log('3. ✓ 3-hour video boundary & padding (10800s / 90s => 120 clips) passed');

// 4. Append mode startingClipNumber offset
const appendPlan = calculateSegments({
  duration: 120,
  segmentDurationSeconds: 60,
  startingClipNumber: 5
});
assert.equal(appendPlan.segments[0].name, 'Clip 05');
assert.equal(appendPlan.segments[1].name, 'Clip 06');
console.log('4. ✓ Append mode startingClipNumber offset passed');

// 6. Trim range segmentation (e.g. 02:00 to 12:00 in 20m video with 3m clips => 4 clips)
const trimPlan = calculateSegments({
  duration: 1200, // 20:00
  segmentDurationSeconds: 180, // 3 minutes
  trimStart: 120, // 02:00
  trimEnd: 720, // 12:00
  sourceFileName: 'Interview.mp4'
});

assert.equal(trimPlan.segments.length, 4, 'Expected 4 clips for 10m trim / 3m segment');
assert.equal(trimPlan.segments[0].name, 'Clip 01');
assert.equal(trimPlan.segments[0].startFormatted, '02:00');
assert.equal(trimPlan.segments[0].endFormatted, '05:00');
assert.equal(trimPlan.segments[0].duration, 180);
assert.equal(trimPlan.segments[1].startFormatted, '05:00');
assert.equal(trimPlan.segments[1].endFormatted, '08:00');
assert.equal(trimPlan.segments[2].startFormatted, '08:00');
assert.equal(trimPlan.segments[2].endFormatted, '11:00');
assert.equal(trimPlan.segments[3].startFormatted, '11:00');
assert.equal(trimPlan.segments[3].endFormatted, '12:00');
assert.equal(trimPlan.segments[3].duration, 60);
assert.equal(trimPlan.segments[3].isRemainder, true);
assert.equal(trimPlan.totalDuration, 600);
console.log('6. ✓ Trim range segmentation (02:00–12:00 with 3m clips => 4 clips) passed');

console.log('\n🎉 ALL Block 4 Segmentation Planner Tests PASSED!');
