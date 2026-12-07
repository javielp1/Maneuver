import { useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { ClientGoals } from '@/components/ClientGoals';
import { ClientIdentity } from '@/components/ClientIdentity';
import { DetailSection } from '@/components/DetailSection';
import { useApp } from '@/context/AppContext';
import { DEMO_TRAINER_ID, sampleClients, sampleCoachingPeriods, sampleWorkouts } from '@/data/sampleData';
import { sharedStyles, spacing } from '@/styles/theme';
import { localDeadlineDate } from '@/utils/goalDeadline';
import { formatClockTime } from '@/utils/time';

export default function ClientDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { role, fitnessGoals, bookings, trainingSessions, attendance } = useApp();
  const today = localDeadlineDate(new Date());
  const coachingHistory = sampleCoachingPeriods.filter(
    (period) => period.clientId === id && period.trainerId === DEMO_TRAINER_ID &&
      period.startDate <= today,
  ).sort((first, second) => second.startDate.localeCompare(first.startDate));
  const client = role === 'trainer' && coachingHistory.length > 0
    ? sampleClients.find((client) => client.clientId === id)
    : undefined;

  if (!client) {
    return <View style={[sharedStyles.screen, sharedStyles.placeholder]}>
      <Text style={sharedStyles.bodyText}>Client unavailable.</Text>
    </View>;
  }

  const goals = fitnessGoals.filter((goal) => goal.clientId === client.clientId);
  const clientBookings = bookings.flatMap((booking) => {
    if (booking.clientId !== client.clientId || booking.status !== 'confirmed') return [];
    const session = trainingSessions.find(
      (session) => session.sessionId === booking.sessionId && session.trainerId === DEMO_TRAINER_ID,
    );
    if (!session) return [];

    const workout = sampleWorkouts.find((workout) => workout.workoutId === session.workoutId);
    const record = attendance.find((record) => record.bookingId === booking.bookingId);
    return [{ booking, session, workout, record }];
  }).sort((first, second) => first.session.startTime.localeCompare(second.session.startTime));

  const now = Date.now();
  const scheduled = clientBookings.filter(
    ({ session }) => session.status === 'scheduled' && Date.parse(session.endTime) >= now,
  );
  const history = clientBookings.filter(({ booking }) =>
    !scheduled.some((upcoming) => upcoming.booking.bookingId === booking.bookingId),
  ).reverse();

  const isCurrent = coachingHistory.some((period) => period.endDate === null || period.endDate >= today);
  const attended = history.filter(({ record }) => record?.status === 'attended').length;
  const noShows = history.filter(({ record }) => record?.status === 'no-show').length;
  const nextSession = scheduled[0];

  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={[sharedStyles.placeholder, { paddingBottom: spacing.lg }]}>
      <ClientIdentity client={client} summary={isCurrent ? 'Current client' : 'Previous client'} />
      {nextSession && (
        <View style={sharedStyles.card}>
          <Text accessibilityRole="header" style={sharedStyles.itemTitle}>Next session with you</Text>
          <Text style={sharedStyles.emphasisText}>{nextSession.workout?.name ?? 'Training session'}</Text>
          <Text style={sharedStyles.bodyText}>
            {new Date(nextSession.session.startTime).toLocaleDateString()} · {formatClockTime(nextSession.session.startTime)}
          </Text>
        </View>
      )}
      <View style={sharedStyles.detailsPanel}>
        <DetailSection icon="calendar-outline" title="Upcoming sessions" summary={scheduled.length ? `${scheduled.length} scheduled with you` : 'No upcoming sessions with you'}>
          {scheduled.map(({ booking, session, workout }) => (
            <View key={booking.bookingId} style={sharedStyles.detailRow}>
              <Text style={sharedStyles.emphasisText}>{workout?.name ?? 'Training session'}</Text>
              <Text style={sharedStyles.bodyText}>
                {new Date(session.startTime).toLocaleDateString()} · {formatClockTime(session.startTime)} – {formatClockTime(session.endTime)}
              </Text>
            </View>
          ))}
        </DetailSection>
        <ClientGoals goals={goals} />
        <DetailSection icon="checkmark-circle-outline" title="Session and attendance history" summary={history.length
          ? `${attended} attended · ${noShows} no-shows`
          : 'No past sessions with you'}>
          {history.map(({ booking, session, workout, record }) => {
            const minutes = record?.checkIn && record.checkOut
              ? Math.round((Date.parse(record.checkOut) - Date.parse(record.checkIn)) / 60_000)
              : null;
            return (
              <View key={booking.bookingId} style={sharedStyles.detailRow}>
                <Text style={sharedStyles.emphasisText}>{workout?.name ?? 'Training session'}</Text>
                <Text style={sharedStyles.bodyText}>
                  {new Date(session.startTime).toLocaleDateString()} · {record?.status === 'attended' ? 'Attended' : record?.status === 'no-show' ? 'No-show'
                    : session.status === 'cancelled' ? 'Cancelled' : 'Attendance unrecorded'}
                  {record?.status === 'attended' && minutes !== null && minutes >= 0 ? ` · ${minutes} min` : ''}
                </Text>
              </View>
            );
          })}
        </DetailSection>
        <DetailSection icon="people-outline" title="Coaching history with you" summary={isCurrent ? 'Currently coaching' : 'Previously coached'}>
          {coachingHistory.map((period) => (
            <View key={period.startDate} style={sharedStyles.detailRow}>
              <Text style={sharedStyles.bodyText}>{period.startDate} – {period.endDate ?? 'Ongoing'}</Text>
            </View>
          ))}
        </DetailSection>
      </View>
    </ScrollView>
  );
}
