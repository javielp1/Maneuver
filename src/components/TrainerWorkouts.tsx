import { useState } from 'react';
import { FlatList, Text, TextInput, View } from 'react-native';
import { DEMO_TRAINER_ID, sampleWorkouts } from '@/data/sampleData';
import { colors, sharedStyles } from '@/styles/theme';

export function TrainerWorkouts() {
  const [query, setQuery] = useState('');
  const search = query.trim().toLowerCase();
  const workouts = sampleWorkouts.filter((workout) =>
    workout.trainerId === DEMO_TRAINER_ID &&
    (workout.name.toLowerCase().includes(search) || workout.description.toLowerCase().includes(search)),
  ).sort((first, second) => first.name.localeCompare(second.name));

  return (
    <View style={[sharedStyles.screen, sharedStyles.placeholder]}>
      <Text accessibilityRole="header" style={sharedStyles.screenTitle}>Workout library</Text>
      <TextInput
        accessibilityLabel="Search workouts"
        placeholder="Search workouts"
        placeholderTextColor={colors.textSecondary}
        style={sharedStyles.input}
        value={query}
        onChangeText={setQuery}
        autoCorrect={false}
      />
      <FlatList
        keyboardShouldPersistTaps="handled"
        data={workouts}
        keyExtractor={(workout) => workout.workoutId}
        ListEmptyComponent={<Text style={sharedStyles.bodyText}>No matching workouts.</Text>}
        renderItem={({ item }) => (
          <View style={sharedStyles.card}>
            <Text style={sharedStyles.itemTitle}>{item.name}</Text>
            <Text style={sharedStyles.emphasisText}>{item.estimatedDuration} min</Text>
            <Text style={sharedStyles.bodyText}>{item.description}</Text>
          </View>
        )}
      />
    </View>
  );
}
