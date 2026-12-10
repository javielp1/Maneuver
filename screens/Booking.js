import { useState } from 'react';
import { Text, View } from 'react-native';
import { formatDate, jordan, trainers, canBook, confirmedFor, getTrainer, getWorkout, isUpcoming } from '../data';
import Button from '../components/Button';
import { styles } from '../styles';

export default function Booking({ demo, onBook, onCancel }) {
  const [view, setView] = useState('Available');
  const [trainerId, setTrainerId] = useState('');
  const [day, setDay] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [confirmId, setConfirmId] = useState(null);
  const mine = demo.bookings.filter(item => item.clientId === jordan.id && item.status === 'confirmed');
  const dates = [...new Set(demo.sessions.filter(isUpcoming).map(session => session.day))];

  const visible = demo.sessions.filter(session => {
    const booked = mine.some(item => item.sessionId === session.id);
    if (view === 'My bookings') return booked;
    return canBook(session, demo.bookings) && (!trainerId || getTrainer(session).id === trainerId)
      && (!day || session.day === day);
  });

  return <>
    <Text style={styles.heading}>Booking</Text>
    <View style={styles.row}>
      {['Available', 'My bookings'].map(name => <Button key={name} label={name} active={view === name}
        onPress={() => { setView(name); setConfirmId(null); }} />)}
    </View>
    {view === 'Available' && <Button label={filtersOpen ? 'Hide filters' : 'Show filters'}
      active={Boolean(trainerId || day)} onPress={() => setFiltersOpen(!filtersOpen)} />}
    {view === 'Available' && !filtersOpen && (trainerId || day) && <Text style={styles.text}>
      {trainers.find(trainer => trainer.id === trainerId)?.name || 'All trainers'} · {day ? formatDate(day) : 'Any date'}
    </Text>}
    {view === 'Available' && filtersOpen && <View style={styles.card}>
      <View style={styles.row}>
        <Button label="All trainers" active={!trainerId} onPress={() => setTrainerId('')} />
        {trainers.map(trainer => <Button key={trainer.id} label={trainer.name}
          active={trainerId === trainer.id} onPress={() => setTrainerId(trainer.id)} />)}
      </View>
      <View style={styles.row}>
        <Button label="Any date" active={!day} onPress={() => setDay('')} />
        {dates.map(date => <Button key={date} label={formatDate(date)} active={date === day} onPress={() => setDay(date)} />)}
      </View>
    </View>}
    {visible.length === 0 && <Text style={styles.text}>No matching sessions.</Text>}
    {visible.map(session => {
      const booking = mine.find(item => item.sessionId === session.id);
      const spots = session.capacity - confirmedFor(demo.bookings, session.id).length;
      return <View key={session.id} style={styles.card}>
        <Text style={styles.title}>{getWorkout(session).name}</Text>
        <Text style={styles.text}>{getTrainer(session).name} · {formatDate(session.day)} · {session.time}</Text>
        {!booking && <Text style={styles.text}>{spots} {spots === 1 ? 'spot' : 'spots'} open</Text>}
        {!booking && spots > 0 && <Button label="Book session" active onPress={() => onBook(session)} />}
        {booking && isUpcoming(session) && (confirmId === booking.id ? <>
          <Text style={styles.title}>Cancel booking?</Text>
          <Button label="Keep booking" onPress={() => setConfirmId(null)} />
          <Button label="Confirm cancellation" active onPress={() => { onCancel(booking.id); setConfirmId(null); }} />
        </> : <Button label="Cancel booking" onPress={() => setConfirmId(booking.id)} />)}
        {booking && !isUpcoming(session) && <Text style={styles.text}>Past booking</Text>}
      </View>;
    })}
  </>;
}
