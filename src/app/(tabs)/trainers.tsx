import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { TrainerSummary } from '@/components/TrainerSummary';
import { TrainerClients } from '@/components/TrainerClients';
import { useApp } from '@/context/AppContext';
import type { Trainer } from '@/data/models';
import { DEMO_CLIENT_ID, sampleCoachingPeriods, sampleTrainers } from '@/data/sampleData';
import { colors, sharedStyles, spacing } from '@/styles/theme';

export default function TrainersScreen() {
  const { role } = useApp();
  if (role === 'trainer') return <TrainerClients />;

  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const today = `${year}-${month}-${day}`;

  const currentTrainerIds = sampleCoachingPeriods
    .filter(
      (period) =>
        period.clientId === DEMO_CLIENT_ID &&
        period.startDate <= today &&
        (period.endDate === null || period.endDate >= today),
    )
    .map((period) => period.trainerId);

  const currentTrainers = sampleTrainers.filter((trainer) =>
    currentTrainerIds.includes(trainer.trainerId),
  );
  const otherTrainers = sampleTrainers.filter(
    (trainer) => !currentTrainerIds.includes(trainer.trainerId),
  );

  function renderTrainer(trainer: Omit<Trainer, 'email'>, isCurrent = false) {
    return (
      <Pressable
        key={trainer.trainerId}
        accessibilityRole="button"
        accessibilityHint="Opens trainer details"
        onPress={() => router.push({ pathname: '/trainer/[id]', params: { id: trainer.trainerId } })}
        style={({ pressed }) => [sharedStyles.card, isCurrent && styles.currentTrainer, pressed && styles.pressedRow]}
      >
        <TrainerSummary trainer={trainer} />
      </Pressable>
    );
  }

  return (
    <View style={[sharedStyles.screen, sharedStyles.placeholder]}>
      <Text accessibilityRole="header" style={sharedStyles.screenTitle}>My Trainers</Text>
      <FlatList
        data={otherTrainers}
        keyExtractor={(trainer) => trainer.trainerId}
        ListHeaderComponent={
          <>
            <Text accessibilityRole="header" style={styles.sectionTitle}>Your trainers</Text>
            {currentTrainers.length > 0 ? (
              currentTrainers.map((trainer) => renderTrainer(trainer, true))
            ) : (
              <Text style={sharedStyles.bodyText}>You have no current trainers.</Text>
            )}
            <Text accessibilityRole="header" style={[styles.sectionTitle, styles.nextSection]}>
              Other trainers
            </Text>
          </>
        }
        renderItem={({ item }) => renderTrainer(item)}
        ListEmptyComponent={<Text style={sharedStyles.bodyText}>No other trainers.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  nextSection: {
    marginTop: spacing.lg,
  },
  currentTrainer: {
    borderLeftWidth: 4,
    borderLeftColor: colors.buttonBg,
  },
  pressedRow: {
    backgroundColor: colors.background,
  },
});
