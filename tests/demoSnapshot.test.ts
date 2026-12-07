import assert from 'node:assert/strict';
import test from 'node:test';
import { getAvailableSpots, getBookingBlock } from '../src/data/bookingLogic';
import { restoreDemoSnapshot } from '../src/data/demoSnapshot';
import { createBaseDemoSchedule, createDemoSchedule, DEMO_CLIENT_ID } from '../src/data/sampleData';

test('upgrading preserves existing sessions, cancelled bookings, and the client’s goal choices', () => {
  const original = createBaseDemoSchedule(new Date(2026, 11, 4));
  original.bookings[0].status = 'cancelled';
  const upgradeDate = new Date(2026, 11, 5);
  const restored = restoreDemoSnapshot({ ...original, fitnessGoals: [] }, upgradeDate);

  assert.deepEqual(restored.trainingSessions.slice(0, original.trainingSessions.length), original.trainingSessions);
  assert.deepEqual(restored.bookings.filter((booking) => booking.clientId === DEMO_CLIENT_ID), original.bookings);
  assert.ok(restored.fitnessGoals.length > 0);
  assert.ok(restored.fitnessGoals.every((goal) => goal.clientId !== DEMO_CLIENT_ID));
  assert.ok(restored.trainingSessions.some((session) => session.sessionId === 'session-deadlift-today'));

  assert.deepEqual(
    restoreDemoSnapshot({ ...restored, expandedDemo: true }, new Date(2026, 11, 6)),
    restored,
  );
});

test('older saves recover original session dates and skip attendance without a booking', () => {
  const originalDate = new Date(2026, 11, 4);
  const original = createBaseDemoSchedule(originalDate);
  const restored = restoreDemoSnapshot({
    bookings: original.bookings.slice(0, 1),
    fitnessGoals: [],
  }, new Date(2026, 11, 5));

  assert.equal(restored.trainingSessions[0].startTime, original.trainingSessions[0].startTime);
  assert.ok(restored.attendance.every((record) =>
    restored.bookings.some((booking) => booking.bookingId === record.bookingId),
  ));
});

test('demo roster bookings count toward capacity while the client’s booked session stays unavailable', () => {
  const now = new Date(2026, 11, 5, 9);
  const { trainingSessions, bookings } = createDemoSchedule(now);
  const deadlift = trainingSessions.find((session) => session.sessionId === 'session-deadlift-today');
  const strength = trainingSessions.find((session) => session.sessionId === 'session-strength-today');

  assert.ok(deadlift);
  assert.ok(strength);
  assert.equal(getAvailableSpots(deadlift, bookings), 1);
  assert.equal(getBookingBlock(deadlift, bookings, now), null);
  assert.equal(getBookingBlock(strength, bookings, now), 'Already booked');
});
