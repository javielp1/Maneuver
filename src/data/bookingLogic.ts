import type { Booking, TrainingSession } from './models';
import { DEMO_CLIENT_ID, sampleCoachingPeriods, sampleTrainers } from './sampleData';

export function getAvailableSpots(session: TrainingSession, bookings: Booking[]): number {
  const confirmedCount = bookings.filter(
    (booking) => booking.sessionId === session.sessionId && booking.status === 'confirmed',
  ).length;
  return Math.max(0, session.capacity - confirmedCount);
}

export function getBookingBlock(
  session: TrainingSession,
  bookings: Booking[],
  now: Date,
): string | null {
  const start = new Date(session.startTime);
  if (session.status === 'cancelled') return 'Session cancelled';
  if (session.status !== 'scheduled' || start <= now) return 'Session is no longer available';

  const alreadyBooked = bookings.some(
    (booking) =>
      booking.clientId === DEMO_CLIENT_ID &&
      booking.sessionId === session.sessionId &&
      booking.status === 'confirmed',
  );
  if (alreadyBooked) return 'Already booked';
  if (getAvailableSpots(session, bookings) === 0) return 'Session full';

  const trainer = sampleTrainers.find((trainer) => trainer.trainerId === session.trainerId);
  if (!trainer) return 'Trainer unavailable';
  if (trainer.acceptsOutsideBookings) return null;

  const year = start.getFullYear();
  const month = String(start.getMonth() + 1).padStart(2, '0');
  const day = String(start.getDate()).padStart(2, '0');
  const sessionDate = `${year}-${month}-${day}`;
  const hasCoachingPeriod = sampleCoachingPeriods.some(
    (period) =>
      period.clientId === DEMO_CLIENT_ID &&
      period.trainerId === trainer.trainerId &&
      period.startDate <= sessionDate &&
      (period.endDate === null || sessionDate <= period.endDate),
  );
  return hasCoachingPeriod ? null : 'Coaching clients only';
}
