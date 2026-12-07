import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useApp } from '@/context/AppContext';
import {
  DEMO_CLIENT_ID,
  sampleClients,
  sampleCoachingPeriods,
  sampleTrainers,
  sampleWorkouts,
} from '@/data/sampleData';
import { colors, sharedStyles, spacing } from '@/styles/theme';
import { localDeadlineDate } from '@/utils/goalDeadline';
import { formatClockTime } from '@/utils/time';

export function ClientToday() {
  const { bookings, trainingSessions, fitnessGoals } = useApp();

  const now = new Date();
  const today = now.toDateString();
  const confirmedBookings = bookings.filter(
    (booking) => booking.clientId === DEMO_CLIENT_ID && booking.status === 'confirmed',
  );
  const sessions = trainingSessions.filter(
    (session) =>
      session.status !== 'cancelled' &&
      confirmedBookings.some((booking) => booking.sessionId === session.sessionId),
  ).sort((first, second) => Date.parse(first.startTime) - Date.parse(second.startTime));
  const todaySessions = sessions.filter((session) => new Date(session.startTime).toDateString() === today);
  const nextSession = sessions.find(
    (session) => session.status !== 'completed' && new Date(session.startTime) >= now,
  );

  const client = sampleClients.find((client) => client.clientId === DEMO_CLIENT_ID);
  const nextWorkout = sampleWorkouts.find((workout) => workout.workoutId === nextSession?.workoutId);
  const nextTrainer = sampleTrainers.find((trainer) => trainer.trainerId === nextSession?.trainerId);
  const goals = fitnessGoals.filter((goal) => goal.clientId === DEMO_CLIENT_ID);
  const completedGoals = goals.filter((goal) => goal.status === 'completed').length;
  const activeGoal = goals.find((goal) => goal.status === 'in-progress');
  const todayKey = localDeadlineDate(now);
  const coaches = sampleTrainers.filter((trainer) => sampleCoachingPeriods.some((period) =>
    period.clientId === DEMO_CLIENT_ID && period.trainerId === trainer.trainerId &&
    period.startDate <= todayKey && (period.endDate === null || period.endDate >= todayKey),
  ));
  const otherTodaySessions = todaySessions.filter((session) => session.sessionId !== nextSession?.sessionId);
  const dateLabel = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <FlatList
      style={sharedStyles.screen}
      contentContainerStyle={[sharedStyles.placeholder, styles.content]}
      data={otherTodaySessions}
      keyExtractor={(session) => session.sessionId}
      ListHeaderComponent={
        <View style={styles.header}>
          <View>
            <Text style={sharedStyles.bodyText}>{dateLabel}</Text>
            <Text accessibilityRole="header" style={sharedStyles.screenTitle}>
              {client ? `Hi, ${client.name.split(' ')[0]}` : 'Home'}
            </Text>
          </View>
          <View style={styles.feature}>
            <View style={styles.featureHeading}>
              <Text style={styles.featureEyebrow}>NEXT SESSION</Text>
              <Ionicons name="barbell-outline" size={26} color={colors.lime} />
            </View>
            <Text style={styles.featureTitle}>
              {nextSession ? nextWorkout?.name ?? 'Training session'
                : 'No upcoming sessions booked'}
            </Text>
            {nextSession && (
              <>
                <Text style={styles.featureLabel}>
                  {new Date(nextSession.startTime).toLocaleDateString(undefined, {
                    weekday: 'short', month: 'short', day: 'numeric',
                  })} · {formatClockTime(nextSession.startTime)} – {formatClockTime(nextSession.endTime)} · {nextTrainer?.name ?? 'Trainer unavailable'}
                </Text>
                {nextWorkout?.description && <Text style={styles.featureLabel}>{nextWorkout.description}</Text>}
              </>
            )}
          </View>
          <View style={styles.actions}>
            <PrimaryButton label="Booking" onPress={() => router.navigate('/booking')} compact />
            <PrimaryButton label="My trainers" variant="secondary" onPress={() => router.navigate('/trainers')} compact />
            <PrimaryButton label="Profile" variant="secondary" onPress={() => router.navigate('/profile')} compact />
          </View>
          <View style={styles.overviewCard}>
            <Text accessibilityRole="header" style={sharedStyles.itemTitle}>Goal progress</Text>
            <Text style={sharedStyles.emphasisText}>
              {goals.length ? `${completedGoals} of ${goals.length} goals completed` : 'No fitness goals yet'}
            </Text>
            {goals.length > 0 && (
              <View style={styles.track}>
                <View style={[styles.progress, { width: `${100 * completedGoals / goals.length}%` }]} />
              </View>
            )}
            {activeGoal && <Text style={sharedStyles.bodyText}>{activeGoal.target}</Text>}
          </View>
          {coaches.length > 0 && (
            <View style={styles.overviewCard}>
              <Text accessibilityRole="header" style={sharedStyles.itemTitle}>Current coaches</Text>
              {coaches.map((coach) => (
                <PrimaryButton key={coach.trainerId} label={coach.name} variant="outline" compact
                  onPress={() => router.push({ pathname: '/trainer/[id]', params: { id: coach.trainerId } })}
                />
              ))}
            </View>
          )}
          {otherTodaySessions.length > 0 && (
            <Text accessibilityRole="header" style={sharedStyles.sectionTitle}>
              {nextSession && todaySessions.includes(nextSession) ? 'Other sessions today' : 'Sessions today'}
            </Text>
          )}
        </View>
      }
      renderItem={({ item }) => {
        const trainer = sampleTrainers.find((trainer) => trainer.trainerId === item.trainerId);
        const workout = sampleWorkouts.find((workout) => workout.workoutId === item.workoutId);
        return (
          <View style={sharedStyles.card}>
            <Text style={sharedStyles.itemTitle}>{workout?.name ?? 'Training session'}</Text>
            <Text style={sharedStyles.bodyText}>
              {formatClockTime(item.startTime)} – {formatClockTime(item.endTime)} · {item.status === 'completed' ? 'Completed' : 'Scheduled'}
            </Text>
            <Text style={sharedStyles.emphasisText}>{trainer?.name ?? 'Trainer unavailable'}</Text>
            {workout?.description && <Text style={sharedStyles.bodyText}>{workout.description}</Text>}
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.lg, gap: 0 },
  header: { gap: spacing.md, marginBottom: spacing.sm },
  feature: { backgroundColor: colors.buttonBg, borderRadius: 20, padding: spacing.xl, gap: spacing.xs },
  featureHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  featureEyebrow: { color: colors.lime, fontSize: 12, fontWeight: '800', letterSpacing: 1.5 },
  overviewCard: { backgroundColor: colors.surface, borderRadius: 16, padding: spacing.lg, gap: spacing.sm },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.secondarySurface, overflow: 'hidden' },
  progress: { height: '100%', backgroundColor: colors.buttonBg },
  featureLabel: { color: colors.secondarySurface, fontSize: 14, lineHeight: 20 },
  featureTitle: { color: colors.buttonText, fontSize: 25, fontWeight: '700' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
});
