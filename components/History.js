import { Text, View } from 'react-native';
import { styles } from '../styles';
import { coachingPeriods, formatDate, trainers, getWorkout, isUpcoming } from '../data';

export default function History({ client, demo }) {
  const bookings = demo.bookings.filter(booking => booking.clientId === client.id);
  const trainer = trainers.find(item => item.id === client.coach);
  const periods = coachingPeriods.filter(period => period.clientId === client.id);
  return <View style={styles.card}>
    <Text style={styles.title}>Coaching and session history</Text>
    <Text style={styles.text}>{client.current ? 'Current coach' : 'Previous coach'}: {trainer.name}</Text>
    {periods.map(period => <Text key={period.start} style={styles.text}>{period.start} to {period.end || 'Ongoing'}</Text>)}
    {bookings.length === 0 && <Text style={styles.text}>No booking records.</Text>}
    {bookings.map(booking => {
      const session = demo.sessions.find(item => item.id === booking.sessionId);
      const record = demo.attendance.find(item => item.bookingId === booking.id);
      const status = booking.status === 'cancelled' ? 'Cancelled' :
        record ? record.status : isUpcoming(session) ? 'Upcoming' : 'Attendance not recorded';
      return <Text key={booking.id} style={styles.text}>{getWorkout(session).name} · {formatDate(session.day)} · {status}</Text>;
    })}
  </View>;
}
