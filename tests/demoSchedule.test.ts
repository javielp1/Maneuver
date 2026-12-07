import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createDemoSchedule,
  sampleClients,
  sampleCoachingPeriods,
  sampleFitnessGoals,
  sampleTrainers,
  sampleWorkouts,
} from '../src/data/sampleData';

test('the sample schedule retains its timestamps and IDs through a JSON round trip', () => {
  const firstDay = new Date(2026, 11, 4, 9);
  const nextDay = new Date(2026, 11, 5, 9);
  const schedule = createDemoSchedule(firstDay);
  const restored = JSON.parse(JSON.stringify(schedule)) as typeof schedule;

  assert.deepEqual(restored, schedule);
  assert.notEqual(
    restored.trainingSessions[0].startTime,
    createDemoSchedule(nextDay).trainingSessions[0].startTime,
  );
  assert.equal(new Date(restored.trainingSessions[0].startTime).toDateString(), firstDay.toDateString());
  assert.equal(new Date(restored.trainingSessions[0].startTime).getHours(), 18);
});

test('the eight sample entities use valid references and distinct coaching period keys', () => {
  const { trainingSessions, bookings, attendance } = createDemoSchedule(new Date(2026, 11, 4));
  const clientIds = sampleClients.map((client) => client.clientId);
  const trainerIds = sampleTrainers.map((trainer) => trainer.trainerId);
  const workoutIds = sampleWorkouts.map((workout) => workout.workoutId);
  const sessionIds = trainingSessions.map((session) => session.sessionId);
  const bookingIds = bookings.map((booking) => booking.bookingId);

  assert.ok(sampleFitnessGoals.every((goal) => clientIds.includes(goal.clientId)));
  assert.ok(bookings.every((booking) => clientIds.includes(booking.clientId)));
  assert.ok(bookings.every((booking) => sessionIds.includes(booking.sessionId)));
  assert.ok(attendance.every((record) => bookingIds.includes(record.bookingId)));
  assert.ok(sampleWorkouts.every((workout) => trainerIds.includes(workout.trainerId)));
  assert.ok(trainingSessions.every((session) => trainerIds.includes(session.trainerId)));
  assert.ok(trainingSessions.every((session) => session.workoutId === null || workoutIds.includes(session.workoutId)));
  assert.ok(sampleCoachingPeriods.every((period) => clientIds.includes(period.clientId)));
  assert.ok(sampleCoachingPeriods.every((period) => trainerIds.includes(period.trainerId)));

  const keys = sampleCoachingPeriods.map(
    (period) => `${period.clientId}/${period.trainerId}/${period.startDate}`,
  );
  assert.equal(new Set(keys).size, keys.length);
});
