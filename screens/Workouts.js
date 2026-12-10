import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { workouts } from '../data';
import { colors, styles } from '../styles';

export default function Workouts() {
  const [query, setQuery] = useState('');
  const matches = workouts.filter(workout => workout.trainerId === 'chris' &&
    workout.name.toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <Text style={styles.heading}>Workout library</Text>
    <TextInput placeholderTextColor={colors.placeholder} accessibilityLabel="Search workouts" placeholder="Search workouts" style={styles.input} value={query} onChangeText={setQuery} />
    {matches.length === 0 && <Text style={styles.text}>No matching workouts.</Text>}
    {matches.map(workout => <View key={workout.id} style={styles.card}>
      <Text style={styles.title}>{workout.name}</Text>
      <Text style={styles.text}>{workout.minutes} min · {workout.description}</Text>
    </View>)}
  </>;
}
