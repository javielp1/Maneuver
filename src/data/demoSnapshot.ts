import type { Attendance, Booking, FitnessGoal, TrainingSession } from './models';
import { createBaseDemoSchedule, createExpandedDemoSchedule, DEMO_CLIENT_ID, sampleFitnessGoals } from './sampleData';

export type DemoSnapshot = {
  trainingSessions: TrainingSession[];
  attendance: Attendance[];
  bookings: Booking[];
  fitnessGoals: FitnessGoal[];
};

export function restoreDemoSnapshot(saved: Partial<DemoSnapshot> & { expandedDemo?: boolean }, now: Date): DemoSnapshot {
  if (!Array.isArray(saved?.bookings) || !Array.isArray(saved?.fitnessGoals)) {
    throw new Error('Invalid saved MANEUVER data');
  }

  let { bookings, fitnessGoals, trainingSessions, attendance } = saved;
  if (!Array.isArray(trainingSessions) || !Array.isArray(attendance)) {
    // Older saves stored the seeded booking one local day before its session.
    const seedBooking = bookings.find((booking) => booking.bookingId === 'booking-strength-today');
    const seedDate = new Date(seedBooking?.creationDate ?? '');
    seedDate.setDate(seedDate.getDate() + 1);
    const base = createBaseDemoSchedule(Number.isNaN(seedDate.getTime()) ? now : seedDate);
    trainingSessions = base.trainingSessions;
    attendance = base.attendance.filter((record) =>
      bookings.some((booking) => booking.bookingId === record.bookingId),
    );
  }

  if (!saved.expandedDemo) {
    const expanded = createExpandedDemoSchedule(now);
    trainingSessions = [...trainingSessions, ...expanded.trainingSessions];
    attendance = [...attendance, ...expanded.attendance];
    bookings = [...bookings, ...expanded.bookings.filter((booking) => booking.clientId !== DEMO_CLIENT_ID)];
    fitnessGoals = [...fitnessGoals, ...sampleFitnessGoals.filter((goal) => goal.clientId !== DEMO_CLIENT_ID)];
  }

  return { trainingSessions, attendance, bookings, fitnessGoals };
}
