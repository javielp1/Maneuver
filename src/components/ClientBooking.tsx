import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { DetailSection } from '@/components/DetailSection';
import { FilterOptions } from '@/components/FilterOptions';
import { useApp } from '@/context/AppContext';
import { getAvailableSpots, getBookingBlock } from '@/data/bookingLogic';
import {
  DEMO_CLIENT_ID,
  sampleTrainers,
  sampleWorkouts,
} from '@/data/sampleData';
import { colors, sharedStyles, spacing } from '@/styles/theme';
import { localDeadlineDate } from '@/utils/goalDeadline';
import { formatClockTime } from '@/utils/time';

export function ClientBooking() {
  const { bookings, trainingSessions, bookSession, cancelBooking } = useApp();
  const [view, setView] = useState('available');
  const [dateFilter, setDateFilter] = useState('');
  const [trainerFilter, setTrainerFilter] = useState('');
  const [bookingToCancel, setBookingToCancel] = useState<string | null>(null);
  const now = new Date();
  const myBookings = bookings.filter(
    (booking) => booking.clientId === DEMO_CLIENT_ID && booking.status === 'confirmed',
  );

  const sessions = trainingSessions
    .filter((session) => view === 'available'
      ? getBookingBlock(session, bookings, now) === null
      : myBookings.some((booking) => booking.sessionId === session.sessionId))
    .sort((first, second) => {
      const firstUpcoming = Date.parse(first.startTime) > now.getTime();
      const secondUpcoming = Date.parse(second.startTime) > now.getTime();
      if (firstUpcoming !== secondUpcoming) return firstUpcoming ? -1 : 1;
      return firstUpcoming
        ? first.startTime.localeCompare(second.startTime)
        : second.startTime.localeCompare(first.startTime);
    });

  const dates = sessions.map((session) => localDeadlineDate(new Date(session.startTime)))
    .filter((date, index, all) => all.indexOf(date) === index)
    .sort();
  const trainers = sampleTrainers.filter((trainer) =>
    sessions.some((session) => session.trainerId === trainer.trainerId),
  );
  const visibleSessions = sessions.filter((session) =>
    (!dateFilter || localDeadlineDate(new Date(session.startTime)) === dateFilter) &&
    (!trainerFilter || session.trainerId === trainerFilter),
  );
  const selectedTrainer = sampleTrainers.find((trainer) => trainer.trainerId === trainerFilter);

  return (
    <View style={[sharedStyles.screen, sharedStyles.placeholder]}>
      <Text accessibilityRole="header" style={sharedStyles.screenTitle}>Booking</Text>
      <FilterOptions label="Booking view" selected={view} options={[
        { value: 'available', label: 'Available sessions' },
        { value: 'booked', label: 'My bookings' },
      ]} onSelect={(value) => {
        setView(value);
        setDateFilter('');
        setTrainerFilter('');
        setBookingToCancel(null);
      }} />
      <View style={sharedStyles.detailsPanel}>
        <DetailSection icon="options-outline" title="Filters"
          summary={`${dateFilter ? formatDateFilter(dateFilter) : 'Any date'} · ${selectedTrainer?.name ?? 'Any trainer'}`}>
          <View style={styles.filters}>
            <FilterOptions label="Filter by date" selected={dateFilter} onSelect={setDateFilter} options={[
              { value: '', label: 'Any date' },
              ...dates.map((date) => ({ value: date, label: formatDateFilter(date) })),
            ]} />
            <FilterOptions label="Filter by trainer" selected={trainerFilter} onSelect={setTrainerFilter} options={[
              { value: '', label: 'Any trainer' },
              ...trainers.map((trainer) => ({ value: trainer.trainerId, label: trainer.name })),
            ]} />
          </View>
        </DetailSection>
      </View>
      <FlatList
        data={visibleSessions}
        extraData={bookingToCancel}
        keyExtractor={(session) => session.sessionId}
        ListEmptyComponent={<Text style={sharedStyles.bodyText}>
          {dateFilter || trainerFilter ? 'No sessions match these filters.'
            : view === 'available' ? 'No available sessions.' : 'No confirmed bookings.'}
        </Text>}
        renderItem={({ item }) => {
          const trainer = sampleTrainers.find((trainer) => trainer.trainerId === item.trainerId);
          const workout = sampleWorkouts.find((workout) => workout.workoutId === item.workoutId);
          const booking = myBookings.find((booking) => booking.sessionId === item.sessionId);
          const spots = getAvailableSpots(item, bookings);
          const canCancel = Date.parse(item.startTime) > now.getTime() && item.status !== 'completed' && item.status !== 'cancelled';
          const workoutName = workout?.name ?? 'Training session';
          const date = new Date(item.startTime).toLocaleDateString(undefined, {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          });

          return (
            <View style={[sharedStyles.card, styles.card]}>
              <View style={styles.heading}>
                <View style={styles.icon}>
                  <Ionicons name="barbell-outline" size={21} color={colors.textPrimary} />
                </View>
                <View style={styles.title}>
                  <Text style={sharedStyles.itemTitle}>{workoutName}</Text>
                  <Text style={sharedStyles.bodyText}>{trainer?.name ?? 'Trainer unavailable'}</Text>
                </View>
              </View>
              <View style={styles.schedule}>
                <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
                <Text style={[sharedStyles.bodyText, styles.title]}>
                  {date} · {formatClockTime(item.startTime)} – {formatClockTime(item.endTime)}
                </Text>
              </View>
              {booking ? (
                <>
                  <Text style={sharedStyles.emphasisText}>
                    {item.status === 'cancelled' ? 'Session cancelled'
                      : item.status === 'completed' ? 'Completed'
                      : Date.parse(item.endTime) < now.getTime() ? 'Past booking' : 'Booked'}
                  </Text>
                  {canCancel && (bookingToCancel === booking.bookingId ? (
                    <View style={styles.confirmation}>
                      <Text accessibilityLiveRegion="polite" style={sharedStyles.emphasisText}>
                        Cancel booking?
                      </Text>
                      <PrimaryButton
                        label="Keep booking"
                        compact
                        onPress={() => setBookingToCancel(null)}
                      />
                      <PrimaryButton
                        label="Confirm cancellation"
                        variant="destructive"
                        compact
                        onPress={() => {
                          cancelBooking(booking.bookingId);
                          setBookingToCancel(null);
                        }}
                      />
                    </View>
                  ) : (
                    <PrimaryButton
                      label="Cancel booking"
                      variant="destructive"
                      compact
                      onPress={() => setBookingToCancel(booking.bookingId)}
                    />
                  ))}
                </>
              ) : (
                <>
                  <Text style={[sharedStyles.emphasisText, styles.spots]}>
                    {spots} {spots === 1 ? 'spot' : 'spots'} available
                  </Text>
                  <PrimaryButton label="Book session" compact onPress={() => bookSession(item.sessionId)} />
                </>
              )}
            </View>
          );
        }}
      />
    </View>
  );
}

function formatDateFilter(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

const styles = StyleSheet.create({
  filters: { gap: spacing.sm },
  confirmation: { gap: spacing.sm },
  card: { padding: spacing.lg, gap: spacing.sm },
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.lime,
  },
  title: { flex: 1 },
  schedule: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  spots: {
    alignSelf: 'flex-start',
    backgroundColor: colors.secondarySurface,
    borderRadius: 8,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
});
