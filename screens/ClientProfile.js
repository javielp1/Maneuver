import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import Button from '../components/Button';
import { dayFromToday, formatDate, jordan } from '../data';
import Deadline from '../components/Deadline';
import History from '../components/History';
import { colors, styles } from '../styles';

export default function ClientProfile({ demo, onAdd, onComplete }) {
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('');
  const [deadline, setDeadline] = useState(dayFromToday(0));
  const [error, setError] = useState('');

  function submit() {
    if (!title.trim() || !target.trim()) {
      setError('Enter a goal and a target.');
      return;
    }
    const date = new Date(deadline + 'T00:00:00Z');
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== deadline ||
        deadline < dayFromToday(0)) {
      setError('Choose a valid date today or later.');
      return;
    }
    onAdd(title.trim(), target.trim(), deadline);
    setTitle('');
    setTarget('');
    setError('');
  }

  return <>
    <Text style={styles.heading}>Profile</Text>
    <View style={styles.card}>
      <Text style={styles.title}>{jordan.name}</Text>
      <Text style={styles.text}>{jordan.email}</Text>
      <Text style={styles.text}>{jordan.phone}</Text>
    </View>
    <Text style={styles.title}>Fitness goals</Text>
    {demo.goals.map(goal => <View key={goal.id} style={styles.card}>
      <Text style={styles.title}>{goal.title}</Text>
      <Text style={styles.text}>{goal.target} · Due {formatDate(goal.deadline)} · {goal.done ? 'Completed' : 'In progress'}</Text>
      {!goal.done && <Button label="Mark complete" onPress={() => onComplete(goal.id)} />}
    </View>)}
    <View style={styles.card}>
      <Text style={styles.title}>Add a goal</Text>
      <TextInput placeholderTextColor={colors.placeholder} style={styles.input} accessibilityLabel="Goal" placeholder="Goal" value={title} onChangeText={setTitle} />
      <TextInput placeholderTextColor={colors.placeholder} style={styles.input} accessibilityLabel="Target" placeholder="Target" value={target} onChangeText={setTarget} />
      <Text style={styles.text}>Choose a deadline</Text>
      <Deadline value={deadline} onChange={setDeadline} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button label="Add goal" active onPress={submit} />
    </View>
    <History client={jordan} demo={demo} />
  </>;
}
