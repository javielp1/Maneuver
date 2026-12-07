import { ScrollView, Text, View } from 'react-native';
import { ClientGoals } from '@/components/ClientGoals';
import { ClientIdentity } from '@/components/ClientIdentity';
import { ClientPersonalDetails } from '@/components/ClientPersonalDetails';
import { DetailSection } from '@/components/DetailSection';
import { useApp } from '@/context/AppContext';
import {
  DEMO_CLIENT_ID,
  sampleClients,
  sampleCoachingPeriods,
  sampleTrainers,
  sampleWorkouts,
} from '@/data/sampleData';
import { localDeadlineDate } from '@/utils/goalDeadline';
import { sharedStyles, spacing } from '@/styles/theme';

export function ClientProfile() {
  const { attendance, bookings, trainingSessions, fitnessGoals, addFitnessGoal, completeFitnessGoal } = useApp();

  const client = sampleClients.find((client) => client.clientId === DEMO_CLIENT_ID);
  const goals = fitnessGoals.filter((goal) => goal.clientId === DEMO_CLIENT_ID);
  const attendanceHistory = attendance.flatMap((attendance) => {
    const booking = bookings.find(
      (booking) => booking.bookingId === attendance.bookingId && booking.clientId === DEMO_CLIENT_ID,
    );
    const session = trainingSessions.find((session) => session.sessionId === booking?.sessionId);
    if (!session) return [];

    const workout = sampleWorkouts.find((workout) => workout.workoutId === session.workoutId);
    return [{ attendance, session, workout }];
  });

  const today = localDeadlineDate(new Date());
  const coachingHistory = sampleCoachingPeriods.filter(
    (period) => period.clientId === DEMO_CLIENT_ID && period.startDate <= today,
  ).sort((first, second) => {
    const firstCurrent = first.endDate === null || first.endDate >= today;
    const secondCurrent = second.endDate === null || second.endDate >= today;
    return Number(secondCurrent) - Number(firstCurrent) || second.startDate.localeCompare(first.startDate);
  });

  if (!client) {
    return <View style={[sharedStyles.screen, sharedStyles.placeholder]}>
      <Text style={sharedStyles.bodyText}>Profile unavailable.</Text>
    </View>;
  }

  const attended = attendanceHistory.filter(({ attendance }) => attendance.status === 'attended').length;
  const currentCoaches = coachingHistory.filter((period) => period.endDate === null || period.endDate >= today).length;

  return (
    <ScrollView
      style={sharedStyles.screen}
      contentContainerStyle={[sharedStyles.placeholder, { paddingBottom: spacing.lg }]}
      keyboardShouldPersistTaps="handled"
    >
      <ClientIdentity client={client} summary="Your profile" />
      <View style={sharedStyles.detailsPanel}>
        <ClientGoals goals={goals} onAdd={addFitnessGoal} onComplete={completeFitnessGoal} />
        <DetailSection icon="checkmark-circle-outline" title="Attendance" summary={attendanceHistory.length
          ? `${attended} attended · ${attendanceHistory.length - attended} no-shows`
          : 'No attendance yet'}>
          {attendanceHistory.map(({ attendance, session, workout }) => (
            <View key={attendance.attendanceId} style={sharedStyles.detailRow}>
              <Text style={sharedStyles.emphasisText}>{workout?.name ?? 'Training session'}</Text>
              <Text style={sharedStyles.bodyText}>
                {new Date(session.startTime).toLocaleDateString()} ·{' '}
                {attendance.status === 'attended' ? 'Attended' : 'No-show'}
              </Text>
            </View>
          ))}
        </DetailSection>
        <DetailSection icon="people-outline" title="Coaching history" summary={coachingHistory.length
          ? `${currentCoaches} current · ${coachingHistory.length - currentCoaches} previous`
          : 'No coaching history yet'}>
          {coachingHistory.map((period) => {
            const trainer = sampleTrainers.find((trainer) => trainer.trainerId === period.trainerId);
            const isCurrent = period.endDate === null || period.endDate >= today;
            return (
              <View key={`${period.clientId}-${period.trainerId}-${period.startDate}`} style={sharedStyles.detailRow}>
                <Text style={sharedStyles.emphasisText}>{trainer?.name ?? 'Trainer unavailable'}</Text>
                <Text style={sharedStyles.bodyText}>{isCurrent ? 'Current coach' : 'Previous coach'}</Text>
                <Text style={sharedStyles.bodyText}>{period.startDate} – {period.endDate ?? 'Ongoing'}</Text>
              </View>
            );
          })}
        </DetailSection>
        <ClientPersonalDetails client={client} />
      </View>
    </ScrollView>
  );
}
