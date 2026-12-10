export const clients = [
  { id: 'jordan', name: 'Jordan Lee', email: 'jordan@example.com', phone: '555-0100', coach: 'chris', current: true },
  { id: 'devon', name: 'Devon Reed', coach: 'chris', current: true },
  { id: 'priya', name: 'Priya Shah', coach: 'chris', current: false },
];
export const trainers = [
  { id: 'chris', name: 'Chris Morgan', focus: 'Strength training', accepting: true, outsideBookings: false },
  { id: 'alex', name: 'Alex Brooks', focus: 'Mobility and conditioning', accepting: true, outsideBookings: true },
];
export const workouts = [
  { id: 'deadlift', trainerId: 'chris', name: 'Deadlift technique', minutes: 45, description: 'Practice setup, bracing, and lifting form.' },
  { id: 'strength', trainerId: 'chris', name: 'Upper-body strength', minutes: 40, description: 'Pair dumbbell presses with rows.' },
  { id: 'mobility', trainerId: 'alex', name: 'Mobility basics', minutes: 30, description: 'Practice controlled movement through a comfortable range.' },
];
const attendance = [{ bookingId: 'past-jordan', status: 'Attended' }];
export const jordan = clients[0];
export const coachingPeriods = [
  { clientId: 'jordan', trainerId: 'chris', start: '2026-09-01', end: null },
  { clientId: 'devon', trainerId: 'chris', start: '2026-09-01', end: null },
  { clientId: 'priya', trainerId: 'chris', start: '2026-09-01', end: '2026-10-01' },
];

export function makeDemo() {
  return {
    attendance,
    sessions: [
      { id: 'past', trainerId: 'chris', hour: 17, workoutId: 'deadlift', day: dayFromToday(-2), time: '5:00 PM', capacity: 3, past: true },
      { id: 'today', trainerId: 'chris', hour: 20, workoutId: 'strength', day: dayFromToday(0), time: '8:00 PM', capacity: 3, past: false },
      { id: 'lifting', trainerId: 'chris', hour: 17, workoutId: 'deadlift', day: dayFromToday(1), time: '5:00 PM', capacity: 2, past: false },
      { id: 'upper', trainerId: 'chris', hour: 18, workoutId: 'strength', day: dayFromToday(2), time: '6:00 PM', capacity: 3, past: false },
      { id: 'intro', trainerId: 'alex', hour: 15, workoutId: null, day: dayFromToday(3), time: '3:00 PM', capacity: 2, past: false },
      { id: 'motion', trainerId: 'alex', hour: 16, workoutId: 'mobility', day: dayFromToday(3), time: '4:00 PM', capacity: 2, past: false },
    ],
    bookings: [
      { id: 'past-jordan', clientId: 'jordan', sessionId: 'past', status: 'confirmed' },
      { id: 'today-jordan', clientId: 'jordan', sessionId: 'today', status: 'confirmed' },
      { id: 'devon-lifting', clientId: 'devon', sessionId: 'lifting', status: 'confirmed' },
    ],
    goals: [{ id: 'first-goal', clientId: 'jordan', title: 'Practice goblet squats', target: '3 sets of 8', deadline: dayFromToday(14), done: false }],
  };
}

export function dayFromToday(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function isUpcoming(session) {
  const starts = new Date(session.day + 'T00:00:00');
  starts.setHours(session.hour);
  return !session.past && starts > new Date();
}

export function confirmedFor(bookings, sessionId) {
  return bookings.filter(booking => booking.sessionId === sessionId && booking.status === 'confirmed');
}

export function getWorkout(session) {
  return workouts.find(workout => workout.id === session.workoutId) || { name: 'Training session' };
}

export function getTrainer(session) {
  return trainers.find(trainer => trainer.id === session.trainerId);
}

export function canBook(session, bookings) {
  const confirmed = confirmedFor(bookings, session.id);
  if (!isUpcoming(session) || confirmed.length >= session.capacity ||
      confirmed.some(booking => booking.clientId === jordan.id)) return false;

  if (getTrainer(session).outsideBookings) return true;
  return coachingPeriods.some(period => period.clientId === jordan.id &&
    period.trainerId === session.trainerId && period.start <= session.day &&
    (!period.end || period.end >= session.day));
}

export function formatDate(day) {
  return new Date(day + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
  });
}
