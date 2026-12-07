import { useState } from 'react';
import { Text, View } from 'react-native';
import type { FitnessGoal } from '@/data/models';
import { sharedStyles } from '@/styles/theme';
import { DetailSection } from './DetailSection';
import { FitnessGoalForm } from './FitnessGoalForm';
import { PrimaryButton } from './PrimaryButton';

export function ClientGoals({ goals, onAdd, onComplete }: {
  goals: FitnessGoal[];
  onAdd?: (description: string, target: string, deadline: string) => void;
  onComplete?: (goalId: string) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const completed = goals.filter((goal) => goal.status === 'completed').length;

  return (
    <DetailSection icon="flag-outline" title="Fitness goals"
      progress={goals.length ? completed / goals.length * 100 : undefined}
      summary={goals.length ? `${completed} of ${goals.length} completed` : 'No goals yet'}>
      {goals.map((goal) => (
        <View key={goal.goalId} style={sharedStyles.detailRow}>
          <Text style={sharedStyles.emphasisText}>{goal.description}</Text>
          <Text style={sharedStyles.bodyText}>Target: {goal.target}</Text>
          <Text accessibilityLiveRegion="polite" style={sharedStyles.bodyText}>
            {goal.status === 'completed' ? 'Completed' : 'In progress'} · Due {goal.deadline}
          </Text>
          {onComplete && goal.status === 'in-progress' && (
            <View style={sharedStyles.inlineAction}>
              <PrimaryButton label="Mark complete" variant="outline" compact onPress={() => onComplete(goal.goalId)} />
            </View>
          )}
        </View>
      ))}
      {onAdd && (
        <View style={sharedStyles.inlineAction}>
          <PrimaryButton
            label={showForm ? 'Cancel new goal' : 'New goal'}
            variant={showForm ? 'outline' : 'primary'}
            compact
            onPress={() => setShowForm(!showForm)}
          />
        </View>
      )}
      {onAdd && showForm && (
        <FitnessGoalForm onAdd={(description, target, deadline) => {
          onAdd(description, target, deadline);
          setShowForm(false);
        }} />
      )}
    </DetailSection>
  );
}
