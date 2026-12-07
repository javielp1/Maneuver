import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, sharedStyles, spacing } from '@/styles/theme';
import { getDeadlineError } from '@/utils/goalDeadline';
import { DeadlinePicker } from './DeadlinePicker';
import { PrimaryButton } from './PrimaryButton';

type FitnessGoalFormProps = {
  onAdd: (description: string, target: string, deadline: string) => void;
};

export function FitnessGoalForm({ onAdd }: FitnessGoalFormProps) {
  const [description, setDescription] = useState('');
  const [target, setTarget] = useState('');
  const [deadline, setDeadline] = useState('');
  const [error, setError] = useState('');

  function addGoal() {
    const goalDescription = description.trim();
    const goalTarget = target.trim();
    const goalDeadline = deadline.trim();
    if (!goalDescription || !goalTarget) {
      setError('Enter a goal description and target.');
      return;
    }

    const deadlineError = getDeadlineError(goalDeadline);
    if (deadlineError) {
      setError(deadlineError);
      return;
    }

    onAdd(goalDescription, goalTarget, goalDeadline);
    setDescription('');
    setTarget('');
    setDeadline('');
    setError('');
  }

  return (
    <View style={styles.form}>
      <TextInput
        accessibilityLabel="Goal description"
        placeholder="Goal description"
        placeholderTextColor={colors.textSecondary}
        style={sharedStyles.input}
        value={description}
        onChangeText={setDescription}
      />
      <TextInput
        accessibilityLabel="Target"
        placeholder="Target"
        placeholderTextColor={colors.textSecondary}
        style={sharedStyles.input}
        value={target}
        onChangeText={setTarget}
      />
      <DeadlinePicker
        value={deadline}
        onChange={(value) => {
          setDeadline(value);
          setError('');
        }}
      />
      {error ? <Text accessibilityRole="alert" style={sharedStyles.errorText}>{error}</Text> : null}
      <PrimaryButton label="Add goal" onPress={addGoal} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
});
