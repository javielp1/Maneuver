import { Text, View } from 'react-native';
import Button from '../components/Button';
import { confirmedFor, dayFromToday, formatDate, getTrainer, getWorkout, isUpcoming, jordan } from '../data';
import { styles } from '../styles';

export default function Home({ role, demo, onNavigate }) {
  const isClient = role === 'Client';
  const sessions = demo.sessions.filter(session => {
    if (!isClient) return session.trainerId === 'chris';
    return confirmedFor(demo.bookings, session.id).some(booking => booking.clientId === jordan.id);
  });
  const today = sessions.filter(session => session.day === dayFromToday(0));
  const next = sessions.find(isUpcoming);
  const completed = demo.goals.filter(goal => goal.done).length;
  const progress = demo.goals.length ? completed / demo.goals.length : 0;

  return <>
    <Text style={styles.text}>{formatDate(dayFromToday(0))}</Text>
    <Text style={styles.heading}>{isClient ? 'Hi, Jordan' : 'Hi, Chris'}</Text>
    <View style={[styles.card, styles.hero]}>
      <Text style={styles.eyebrow}>NEXT SESSION</Text>
      <Text style={styles.heroTitle}>{next ? getWorkout(next).name : 'No upcoming sessions'}</Text>
      {next && <Text style={styles.heroText}>{formatDate(next.day)} · {next.time}
        {isClient ? ' · ' + getTrainer(next).name : ' · ' + confirmedFor(demo.bookings, next.id).length + ' booked'}</Text>}
    </View>
    <View style={styles.row}>
      <Button active label={isClient ? 'Booking' : 'Sessions'} onPress={() => onNavigate(isClient ? 'Booking' : 'Sessions')} />
      <Button label={isClient ? 'My Trainers' : 'My Clients'} onPress={() => onNavigate(isClient ? 'My Trainers' : 'My Clients')} />
    </View>
    {isClient && <View style={styles.card}>
      <Text style={styles.title}>Goal progress</Text>
      <Text style={styles.text}>{completed} of {demo.goals.length} goals completed</Text>
      <View accessibilityRole="progressbar" accessibilityLabel="Fitness goal progress"
        accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }} style={styles.track}>
        <View style={[styles.progress, { width: (progress * 100) + '%' }]} />
      </View>
    </View>}
    <View style={styles.card}>
      <Text style={styles.title}>Today’s schedule</Text>
      {today.length === 0 && <Text style={styles.text}>No sessions today.</Text>}
      {today.map(session => (
        <View key={session.id} style={styles.divider}>
          <Text style={styles.title}>{getWorkout(session).name}</Text>
          <Text style={styles.text}>{session.time} · {isClient ? getTrainer(session).name :
            confirmedFor(demo.bookings, session.id).length + ' booked'}</Text>
        </View>
      ))}
    </View>
    {isClient && <View style={styles.card}>
      <Text style={styles.title}>Current coach</Text>
      <Text style={styles.text}>Chris Morgan</Text>
    </View>}
  </>;
}
