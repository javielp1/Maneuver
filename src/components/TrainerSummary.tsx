import { StyleSheet, Text, View } from 'react-native';
import type { Trainer } from '@/data/models';
import { colors, sharedStyles, spacing } from '@/styles/theme';

export function TrainerSummary({ trainer }: { trainer: Pick<Trainer, 'name' | 'specialization' | 'acceptingClients'> }) {
  return (
    <View style={styles.summary}>
      <Text style={styles.name}>{trainer.name}</Text>
      {trainer.specialization.length > 0 && (
        <Text style={sharedStyles.bodyText}>{trainer.specialization.join(', ')}</Text>
      )}
      <Text style={sharedStyles.bodyText}>
        {trainer.acceptingClients ? 'Accepting new clients' : 'Not accepting new clients'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  summary: {
    gap: spacing.xs,
  },
  name: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '600',
  },
});
