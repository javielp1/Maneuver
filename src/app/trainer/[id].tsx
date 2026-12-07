import { useLocalSearchParams } from 'expo-router';
import { ScrollView, Text } from 'react-native';
import { TrainerSummary } from '@/components/TrainerSummary';
import { useApp } from '@/context/AppContext';
import { sampleTrainers } from '@/data/sampleData';
import { sharedStyles } from '@/styles/theme';

export default function TrainerDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { role } = useApp();
  const trainer = role === 'client'
    ? sampleTrainers.find((trainer) => trainer.trainerId === id)
    : undefined;

  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.placeholder}>
      {trainer ? (
        <>
          <TrainerSummary trainer={trainer} />
          <Text style={sharedStyles.bodyText}>
            Outside bookings: {trainer.acceptsOutsideBookings ? 'Accepted' : 'Not accepted'}
          </Text>
        </>
      ) : (
        <Text style={sharedStyles.bodyText}>Trainer not found.</Text>
      )}
    </ScrollView>
  );
}
