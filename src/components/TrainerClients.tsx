import { useState } from 'react';
import { router } from 'expo-router';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { DEMO_TRAINER_ID, sampleClients, sampleCoachingPeriods } from '@/data/sampleData';
import { FilterOptions } from '@/components/FilterOptions';
import { colors, sharedStyles } from '@/styles/theme';
import { localDeadlineDate } from '@/utils/goalDeadline';

export function TrainerClients() {
  const [query, setQuery] = useState('');
  const [relationship, setRelationship] = useState('current');
  const today = localDeadlineDate(new Date());
  const coaching = sampleCoachingPeriods.filter(
    (period) => period.trainerId === DEMO_TRAINER_ID && period.startDate <= today,
  );
  const clients = sampleClients.map((client) => {
    const periods = coaching.filter((period) => period.clientId === client.clientId);
    const isCurrent = periods.some((period) => period.endDate === null || period.endDate >= today);
    return { client, hasCoaching: periods.length > 0, isCurrent };
  }).filter(({ client, hasCoaching, isCurrent }) =>
    hasCoaching &&
    (relationship === 'all' || isCurrent === (relationship === 'current')) &&
    client.name.toLowerCase().includes(query.trim().toLowerCase()),
  ).sort((first, second) =>
    Number(second.isCurrent) - Number(first.isCurrent) || first.client.name.localeCompare(second.client.name),
  );

  return (
    <View style={[sharedStyles.screen, sharedStyles.placeholder]}>
      <Text accessibilityRole="header" style={sharedStyles.screenTitle}>My Clients</Text>
      <TextInput
        accessibilityLabel="Search clients by name"
        placeholder="Search by name"
        placeholderTextColor={colors.textSecondary}
        style={sharedStyles.input}
        value={query}
        onChangeText={setQuery}
        autoCorrect={false}
      />
      <FilterOptions label="Coaching relationship" selected={relationship} onSelect={setRelationship} options={[
        { value: 'current', label: 'Current' },
        { value: 'previous', label: 'Previous' },
        { value: 'all', label: 'All clients' },
      ]} />
      <FlatList
        keyboardShouldPersistTaps="handled"
        data={clients}
        keyExtractor={({ client }) => client.clientId}
        ListEmptyComponent={<Text style={sharedStyles.bodyText}>No clients match your search and filter.</Text>}
        renderItem={({ item: { client, isCurrent } }) => {
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityHint="Opens goals, sessions, attendance, and coaching history"
              onPress={() => router.push({ pathname: '/client/[id]', params: { id: client.clientId } })}
              style={({ pressed }) => [sharedStyles.card, pressed && sharedStyles.accentCard]}
            >
              <Text style={sharedStyles.itemTitle}>{client.name}</Text>
              <Text style={sharedStyles.bodyText}>{isCurrent ? 'Current client' : 'Previous client'}</Text>
              <Text style={sharedStyles.emphasisText}>View client details ›</Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}
