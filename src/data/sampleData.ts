import type {
  Attendance,
  Booking,
  Client,
  CoachingPeriod,
  FitnessGoal,
  Trainer,
  TrainingSession,
  Workout,
} from './models';

export const DEMO_CLIENT_ID = 'client-jordan';
export const DEMO_TRAINER_ID = 'trainer-chris';

export const sampleClients: Client[] = [
  {
    clientId: DEMO_CLIENT_ID,
    name: 'Jordan Lee',
    email: 'jordan.lee@example.com',
    phoneNumber: '607-555-0104',
    dateJoined: '2026-09-14',
  },
  {
    clientId: 'client-maya',
    name: 'Maya Patel',
    email: 'maya.patel@example.com',
    phoneNumber: '607-555-0112',
    dateJoined: '2026-07-08',
  },
  {
    clientId: 'client-devon',
    name: 'Devon Reed',
    email: 'devon.reed@example.com',
    phoneNumber: '607-555-0115',
    dateJoined: '2026-08-19',
  },
  {
    clientId: 'client-priya',
    name: 'Priya Shah',
    email: 'priya.shah@example.com',
    phoneNumber: '607-555-0118',
    dateJoined: '2026-06-15',
  },
];

export const sampleTrainers: Trainer[] = [
  {
    trainerId: DEMO_TRAINER_ID,
    name: 'Chris Morgan',
    email: 'chris.morgan@example.com',
    specialization: ['Strength training', 'Barbell technique'],
    acceptingClients: true,
    acceptsOutsideBookings: false,
  },
  {
    trainerId: 'trainer-alex',
    name: 'Alex Brooks',
    email: 'alex.brooks@example.com',
    specialization: ['Mobility', 'Kettlebell training'],
    acceptingClients: true,
    acceptsOutsideBookings: true,
  },
  {
    trainerId: 'trainer-elena',
    name: 'Elena Kostova',
    email: 'elena.kostova@example.com',
    specialization: ['Olympic lifting', 'Conditioning'],
    acceptingClients: false,
    acceptsOutsideBookings: true,
  },
];

export const sampleWorkouts: Workout[] = [
  {
    workoutId: 'workout-strength',
    trainerId: DEMO_TRAINER_ID,
    name: 'Full-body strength',
    description: 'Practice goblet squats, dumbbell presses, and supported rows.',
    estimatedDuration: 45,
  },
  {
    workoutId: 'workout-mobility',
    trainerId: 'trainer-alex',
    name: 'Hip and shoulder mobility',
    description: 'Work through controlled hip rotations and shoulder mobility drills.',
    estimatedDuration: 30,
  },
  {
    workoutId: 'workout-conditioning',
    trainerId: 'trainer-elena',
    name: 'Low-impact conditioning',
    description: 'Alternate short bike intervals with easy recovery periods.',
    estimatedDuration: 30,
  },
  {
    workoutId: 'workout-deadlift',
    trainerId: DEMO_TRAINER_ID,
    name: 'Deadlift technique',
    description: 'Practice bracing and consistent setup with light barbell sets.',
    estimatedDuration: 45,
  },
  {
    workoutId: 'workout-upper-body',
    trainerId: DEMO_TRAINER_ID,
    name: 'Upper-body strength',
    description: 'Pair dumbbell bench presses with cable rows and shoulder stability work.',
    estimatedDuration: 40,
  },
];

function demoTime(demoToday: Date, dayOffset: number, hour: number, minute = 0): string {
  const date = new Date(demoToday.getTime());
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

// Build the initial schedule in local time. AppContext saves the resulting timestamps.
export function createBaseDemoSchedule(demoToday: Date) {
  const trainingSessions: TrainingSession[] = [
    {
      sessionId: 'session-strength-today',
      trainerId: DEMO_TRAINER_ID,
      workoutId: 'workout-strength',
      startTime: demoTime(demoToday, 0, 18),
      endTime: demoTime(demoToday, 0, 18, 45),
      capacity: 4,
      status: 'scheduled',
    },
    {
      sessionId: 'session-mobility-past',
      trainerId: 'trainer-alex',
      workoutId: 'workout-mobility',
      startTime: demoTime(demoToday, -2, 17),
      endTime: demoTime(demoToday, -2, 17, 30),
      capacity: 4,
      status: 'completed',
    },
    {
      sessionId: 'session-strength-past',
      trainerId: DEMO_TRAINER_ID,
      workoutId: 'workout-strength',
      startTime: demoTime(demoToday, -4, 18),
      endTime: demoTime(demoToday, -4, 18, 45),
      capacity: 4,
      status: 'completed',
    },
    {
      sessionId: 'session-consultation',
      trainerId: 'trainer-alex',
      workoutId: null,
      startTime: demoTime(demoToday, 1, 12),
      endTime: demoTime(demoToday, 1, 12, 30),
      capacity: 1,
      status: 'scheduled',
    },
    {
      sessionId: 'session-conditioning',
      trainerId: 'trainer-elena',
      workoutId: 'workout-conditioning',
      startTime: demoTime(demoToday, 2, 16),
      endTime: demoTime(demoToday, 2, 16, 30),
      capacity: 6,
      status: 'scheduled',
    },
  ];

  const bookings: Booking[] = [
    {
      bookingId: 'booking-strength-today',
      clientId: DEMO_CLIENT_ID,
      sessionId: 'session-strength-today',
      creationDate: demoTime(demoToday, -1, 9),
      status: 'confirmed',
    },
    {
      bookingId: 'booking-mobility-past',
      clientId: DEMO_CLIENT_ID,
      sessionId: 'session-mobility-past',
      creationDate: demoTime(demoToday, -3, 9),
      status: 'confirmed',
    },
    {
      bookingId: 'booking-strength-past',
      clientId: DEMO_CLIENT_ID,
      sessionId: 'session-strength-past',
      creationDate: demoTime(demoToday, -5, 9),
      status: 'confirmed',
    },
  ];

  const attendance: Attendance[] = [
    {
      attendanceId: 'attendance-mobility',
      bookingId: 'booking-mobility-past',
      checkIn: demoTime(demoToday, -2, 16, 55),
      checkOut: demoTime(demoToday, -2, 17, 30),
      status: 'attended',
    },
    {
      attendanceId: 'attendance-strength',
      bookingId: 'booking-strength-past',
      checkIn: demoTime(demoToday, -4, 17, 55),
      checkOut: demoTime(demoToday, -4, 18, 45),
      status: 'attended',
    },
  ];

  return { trainingSessions, bookings, attendance };
}

export function createDemoSchedule(demoToday: Date) {
  const base = createBaseDemoSchedule(demoToday);
  const expanded = createExpandedDemoSchedule(demoToday);
  return {
    trainingSessions: [...base.trainingSessions, ...expanded.trainingSessions],
    bookings: [...base.bookings, ...expanded.bookings],
    attendance: [...base.attendance, ...expanded.attendance],
  };
}

// These additional examples have their own IDs so older saved records can be kept.
export function createExpandedDemoSchedule(demoToday: Date) {
  const previousClientSession = new Date(2026, 10, 24);
  const trainingSessions: TrainingSession[] = [
    {
      sessionId: 'session-deadlift-today',
      trainerId: DEMO_TRAINER_ID,
      workoutId: 'workout-deadlift',
      startTime: demoTime(demoToday, 0, 17),
      endTime: demoTime(demoToday, 0, 17, 45),
      capacity: 3,
      status: 'scheduled',
    },
    {
      sessionId: 'session-upper-body-next',
      trainerId: DEMO_TRAINER_ID,
      workoutId: 'workout-upper-body',
      startTime: demoTime(demoToday, 3, 18),
      endTime: demoTime(demoToday, 3, 18, 40),
      capacity: 4,
      status: 'scheduled',
    },
    {
      sessionId: 'session-deadlift-next',
      trainerId: DEMO_TRAINER_ID,
      workoutId: 'workout-deadlift',
      startTime: demoTime(demoToday, 6, 17),
      endTime: demoTime(demoToday, 6, 17, 45),
      capacity: 3,
      status: 'scheduled',
    },
    {
      sessionId: 'session-upper-body-nov24',
      trainerId: DEMO_TRAINER_ID,
      workoutId: 'workout-upper-body',
      startTime: demoTime(previousClientSession, 0, 18),
      endTime: demoTime(previousClientSession, 0, 18, 40),
      capacity: 4,
      status: 'completed',
    },
    {
      sessionId: 'session-mobility-next',
      trainerId: 'trainer-alex',
      workoutId: 'workout-mobility',
      startTime: demoTime(demoToday, 6, 12),
      endTime: demoTime(demoToday, 6, 12, 30),
      capacity: 4,
      status: 'scheduled',
    },
  ];

  const bookings: Booking[] = [
    {
      bookingId: 'booking-devon-deadlift',
      clientId: 'client-devon',
      sessionId: 'session-deadlift-today',
      creationDate: demoTime(demoToday, -2, 10),
      status: 'confirmed',
    },
    {
      bookingId: 'booking-maya-deadlift',
      clientId: 'client-maya',
      sessionId: 'session-deadlift-today',
      creationDate: demoTime(demoToday, -1, 12),
      status: 'confirmed',
    },
    {
      bookingId: 'booking-jordan-upper-body',
      clientId: DEMO_CLIENT_ID,
      sessionId: 'session-upper-body-next',
      creationDate: demoTime(demoToday, -1, 9),
      status: 'confirmed',
    },
    {
      bookingId: 'booking-priya-upper-body',
      clientId: 'client-priya',
      sessionId: 'session-upper-body-nov24',
      creationDate: demoTime(previousClientSession, -3, 15),
      status: 'confirmed',
    },
  ];

  const attendance: Attendance[] = [
    {
      attendanceId: 'attendance-priya-upper-body',
      bookingId: 'booking-priya-upper-body',
      checkIn: demoTime(previousClientSession, 0, 17, 57),
      checkOut: demoTime(previousClientSession, 0, 18, 40),
      status: 'attended',
    },
  ];

  return { trainingSessions, bookings, attendance };
}

export const sampleFitnessGoals: FitnessGoal[] = [
  {
    goalId: 'goal-goblet-squat',
    clientId: DEMO_CLIENT_ID,
    description: 'Build leg strength with consistent squat practice.',
    target: 'Complete 3 sets of 8 goblet squats with a 35 lb dumbbell.',
    deadline: '2027-01-15',
    status: 'in-progress',
  },
  {
    goalId: 'goal-mobility',
    clientId: DEMO_CLIENT_ID,
    description: 'Build a mobility routine for desk days.',
    target: 'Complete 10 minutes of mobility work three times a week for four weeks.',
    deadline: '2026-11-30',
    status: 'completed',
  },
  {
    goalId: 'goal-maya-deadlift',
    clientId: 'client-maya',
    description: 'Develop consistent deadlift technique.',
    target: 'Complete 3 sets of 5 at 95 lb with the same setup on every rep.',
    deadline: '2027-01-30',
    status: 'in-progress',
  },
  {
    goalId: 'goal-devon-deadlift',
    clientId: 'client-devon',
    description: 'Build confidence lifting from the floor.',
    target: 'Complete 3 sets of 5 with a 65 lb barbell.',
    deadline: '2027-02-12',
    status: 'in-progress',
  },
  {
    goalId: 'goal-priya-upper-body',
    clientId: 'client-priya',
    description: 'Build upper-body strength before finishing the coaching block.',
    target: 'Complete 3 sets of 8 dumbbell bench presses with 25 lb per hand.',
    deadline: '2026-11-29',
    status: 'completed',
  },
];

export const sampleCoachingPeriods: CoachingPeriod[] = [
  {
    clientId: DEMO_CLIENT_ID,
    trainerId: 'trainer-alex',
    startDate: '2026-09-28',
    endDate: '2026-10-30',
  },
  {
    clientId: DEMO_CLIENT_ID,
    trainerId: DEMO_TRAINER_ID,
    startDate: '2026-09-21',
    endDate: null,
  },
  {
    clientId: DEMO_CLIENT_ID,
    trainerId: 'trainer-alex',
    startDate: '2026-11-02',
    endDate: '2026-12-31',
  },
  {
    clientId: 'client-maya',
    trainerId: DEMO_TRAINER_ID,
    startDate: '2026-07-16',
    endDate: null,
  },
  {
    clientId: 'client-devon',
    trainerId: DEMO_TRAINER_ID,
    startDate: '2026-09-10',
    endDate: null,
  },
  {
    clientId: 'client-priya',
    trainerId: DEMO_TRAINER_ID,
    startDate: '2026-06-22',
    endDate: '2026-11-29',
  },
];
