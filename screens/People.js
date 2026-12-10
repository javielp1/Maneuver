import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import Button from '../components/Button';
import History from '../components/History';
import { clients, trainers } from '../data';
import { colors, styles } from '../styles';

export default function People({ role, demo }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Current');
  const [selected, setSelected] = useState(null);

  if (selected) return <>
    <Button label="Back to list" onPress={() => setSelected(null)} />
    <Text style={styles.heading}>{selected.name}</Text>
    {role === 'Client' ?
      <Text style={styles.text}>{selected.focus} · {selected.accepting ? 'Accepting clients' : 'Not accepting clients'} · {selected.outsideBookings ? 'Outside bookings accepted' : 'Coaching clients only'}</Text> :
      <>
        <History client={selected} demo={demo} />
        {demo.goals.filter(goal => goal.clientId === selected.id).map(goal => (
          <Text key={goal.id} style={styles.text}>{goal.title} · {goal.target} · {goal.done ? 'Completed' : 'In progress'}</Text>
        ))}
      </>}
  </>;

  if (role === 'Client') return <>
    <Text style={styles.heading}>My Trainers</Text>
    {trainers.map(trainer => <View key={trainer.id} style={styles.card}>
      <Text style={styles.title}>{trainer.id === 'chris' ? 'Current coach' : 'Other trainer'}</Text>
      <Button label={trainer.name} onPress={() => setSelected(trainer)} />
    </View>)}
  </>;

  const matches = clients.filter(client => client.coach === 'chris' &&
    (filter === 'All' || client.current === (filter === 'Current')) &&
    client.name.toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <Text style={styles.heading}>My Clients</Text>
    <TextInput placeholderTextColor={colors.placeholder} accessibilityLabel="Search clients" placeholder="Search clients" style={styles.input} value={query} onChangeText={setQuery} />
    <View style={styles.row}>
      {['Current', 'Previous', 'All'].map(name =>
        <Button key={name} label={name} active={filter === name} onPress={() => setFilter(name)} />)}
    </View>
    {matches.length === 0 && <Text style={styles.text}>No matching clients.</Text>}
    {matches.map(client => <View key={client.id} style={styles.card}>
      <Button label={client.name} onPress={() => setSelected(client)} />
      <Text style={styles.text}>{client.current ? 'Current client' : 'Previous client'}</Text>
    </View>)}
  </>;
}
