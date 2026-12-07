import assert from 'node:assert/strict';
import test from 'node:test';
import { daysInMonth, formatDeadline, getDeadlineError } from '../src/utils/goalDeadline';

test('deadline validation handles month lengths, leap years, and the stored format', () => {
  const today = new Date(2026, 11, 4);
  assert.equal(daysInMonth(2028, 2), 29);
  assert.equal(daysInMonth(2100, 2), 28);
  assert.equal(daysInMonth(2027, 4), 30);
  assert.equal(formatDeadline(2028, 2, 9), '2028-02-09');
  assert.equal(getDeadlineError('2028-02-29', today), '');
  for (const invalid of ['2027-02-29', '2027-04-31', '2027-13-01', '2027-4-01']) {
    assert.equal(getDeadlineError(invalid, today), 'Choose a valid date.');
  }
});

test('deadlines allow the current local date and reject prior days', () => {
  const today = new Date(2026, 11, 4, 23, 59);
  assert.equal(getDeadlineError('2026-12-04', today), '');
  assert.equal(getDeadlineError('2026-12-05', today), '');
  assert.equal(getDeadlineError('2026-12-03', today), 'Choose today or a future date.');
  assert.equal(getDeadlineError('', today), 'Choose a deadline.');
});
