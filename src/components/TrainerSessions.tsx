import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { FilterOptions } from '@/components/FilterOptions';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useApp } from '@/context/AppContext';
import { DEMO_TRAINER_ID, sampleClients, sampleCoachingPeriods, sampleTrainers, sampleWorkouts } from '@/data/sampleData';
import { colors, sharedStyles, spacing } from '@/styles/theme';
import { localDeadlineDate } from '@/utils/goalDeadline';
import { formatClockTime } from '@/utils/time';

const trainer = sampleTrainers.find((trainer) => trainer.trainerId === DEMO_TRAINER_ID);

export function TrainerSessions({ todayOnly = false }: { todayOnly?: boolean }) {
  const { bookings, trainingSessions } = useApp();
  const [view, setView] = useState('upcoming');
  const now = new Date();
  const today = now.toDateString();
  const todayKey = localDeadlineDate(now);
  const coachedClients = sampleCoachingPeriods.filter((period) =>
    period.trainerId === DEMO_TRAINER_ID && period.startDate <= todayKey,
  );
  const sessions = trainingSessions
    .filter((session) => {
      if (session.trainerId !== DEMO_TRAINER_ID) return false;
      if (todayOnly) return session.status !== 'cancelled' && new Date(session.startTime).toDateString() === today;
      const upcoming = session.status === 'scheduled' && Date.parse(session.endTime) >= now.getTime();
      return view === 'upcoming' ? upcoming : !upcoming;
    })
    .sort((first, second) => !todayOnly && view === 'history'
      ? second.startTime.localeCompare(first.startTime)
      : first.startTime.localeCompare(second.startTime));

  return (
    <View style={[sharedStyles.screen, sharedStyles.placeholder]}>
      <View>
        {todayOnly && (
          <Text style={sharedStyles.bodyText}>
            {now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
          </Text>
        )}
        <Text accessibilityRole="header" style={sharedStyles.screenTitle}>
          {todayOnly ? `Hi, ${trainer?.name.split(' ')[0] ?? 'coach'}` : 'Sessions'}
        </Text>
        {todayOnly && (
          <View style={styles.schedule}>
            <View style={styles.scheduleLabel}>
              <Ionicons name="calendar-outline" size={20} color={colors.lime} />
              <Text accessibilityRole="header" style={styles.label}>TODAY’S SCHEDULE</Text>
            </View>
            <Text style={styles.counts}>
              {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'}
            </Text>
            <View style={styles.actions}>
              <PrimaryButton label="View all sessions" compact onPress={() => router.navigate('/booking')} />
              <PrimaryButton label="My clients" variant="secondary" compact onPress={() => router.navigate('/trainers')} />
            </View>
          </View>
        )}
      </View>
      {!todayOnly && (
        <FilterOptions label="Session timeline" selected={view} onSelect={setView} options={[
          { value: 'upcoming', label: 'Upcoming' },
          { value: 'history', label: 'History' },
        ]} />
      )}
      <FlatList
        data={sessions}
        keyExtractor={(session) => session.sessionId}
        ListEmptyComponent={
          <Text style={sharedStyles.bodyText}>{todayOnly ? 'No sessions today.' : view === 'upcoming' ? 'No upcoming sessions.' : 'No historical sessions.'}</Text>
        }
        renderItem={({ item }) => {
          const workout = sampleWorkouts.find((workout) => workout.workoutId === item.workoutId);
          const bookedClients = sampleClients.filter((client) =>
            bookings.some((booking) => booking.sessionId === item.sessionId &&
              booking.clientId === client.clientId && booking.status === 'confirmed'),
          );
          const date = new Date(item.startTime).toLocaleDateString(undefined, {
            weekday: 'short', month: 'short', day: 'numeric',
          });

          return (
            <View style={sharedStyles.card}>
              <Text style={sharedStyles.itemTitle}>{workout?.name ?? 'Training session'}</Text>
              <Text style={sharedStyles.bodyText}>
                {date} · {formatClockTime(item.startTime)} – {formatClockTime(item.endTime)}
              </Text>
              <Text style={sharedStyles.bodyText}>
                {item.status === 'scheduled' && (Date.parse(item.endTime) < now.getTime() ? 'Past session' : 'Scheduled')}
                {item.status === 'completed' && 'Completed'}
                {item.status === 'cancelled' && 'Cancelled'}
                {' · '}{bookedClients.length}/{item.capacity} booked
              </Text>
              {bookedClients.length === 0 && <Text style={sharedStyles.bodyText}>No confirmed clients</Text>}
              {bookedClients.map((client) => coachedClients.some((period) => period.clientId === client.clientId) ? (
                <View key={client.clientId} style={sharedStyles.inlineAction}>
                  <PrimaryButton label={`View ${client.name}`} variant="outline" compact
                    onPress={() => router.push({ pathname: '/client/[id]', params: { id: client.clientId } })}
                  />
                </View>
              ) : (
                <Text key={client.clientId} style={sharedStyles.emphasisText}>{client.name}</Text>
              ))}
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  schedule: { backgroundColor: colors.buttonBg, borderRadius: 20, padding: spacing.lg, marginTop: spacing.md, gap: spacing.sm },
  scheduleLabel: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: { color: colors.lime, fontSize: 12, fontWeight: '800', letterSpacing: 1.2 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  counts: { color: colors.buttonText, fontSize: 20, fontWeight: '800' },
});
