import { useState } from 'react';
import { Text, View } from 'react-native';
import { clients, formatDate, confirmedFor, getTrainer, getWorkout, isUpcoming } from '../data';
import Button from '../components/Button';
import { styles } from '../styles';

export default function TrainerSessions({ demo }) {
  const [view, setView] = useState('Upcoming');
  const sessions = demo.sessions.filter(session => getTrainer(session).id === 'chris' &&
    isUpcoming(session) === (view === 'Upcoming'));

  return <>
    <Text style={styles.heading}>Sessions</Text>
    <View style={styles.row}>
      {['Upcoming', 'History'].map(name => (
        <Button key={name} label={name} active={view === name} onPress={() => setView(name)} />
      ))}
    </View>
    {sessions.length === 0 && <Text style={styles.text}>No sessions in this view.</Text>}
    {sessions.map(session => {
      const bookings = confirmedFor(demo.bookings, session.id);
      const names = bookings.map(booking => clients.find(client => client.id === booking.clientId).name);
      return <View key={session.id} style={styles.card}>
        <Text style={styles.title}>{getWorkout(session).name}</Text>
        <Text style={styles.text}>{formatDate(session.day)} · {session.time}</Text>
        <Text style={styles.text}>{bookings.length} / {session.capacity} booked</Text>
        <Text style={styles.text}>{names.length ? names.join(', ') : 'No confirmed clients'}</Text>
      </View>;
    })}
  </>;
}
