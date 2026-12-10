import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { jordan, makeDemo, canBook, isUpcoming } from './data';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Button from './components/Button';
import Home from './screens/Home';
import Booking from './screens/Booking';
import ClientProfile from './screens/ClientProfile';
import TrainerSessions from './screens/TrainerSessions';
import People from './screens/People';
import Workouts from './screens/Workouts';
import { styles } from './styles';

const storageKey = 'maneuver-simple-v2';
const clientTabs = ['Home', 'My Trainers', 'Booking', 'Profile'];
const trainerTabs = ['Home', 'My Clients', 'Sessions', 'Workouts'];
const tabIcons = {
  Home: '⌂', 'My Trainers': '♙', 'My Clients': '♙',
  Booking: '▤', Profile: '◎', Sessions: '◷', Workouts: '◆',
};

export default function App() {
  const [role, setRole] = useState('Client');
  const [screen, setScreen] = useState('Home');
  const [demo, setDemo] = useState(makeDemo);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const saved = await AsyncStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed.sessions) && Array.isArray(parsed.bookings) && Array.isArray(parsed.goals) && Array.isArray(parsed.attendance)) {
            setDemo(parsed);
          }
        }
      } catch {
        setStorageError('Saved data could not be read.');
      }
      setReady(true);
    }
    load();
  }, []);

  useEffect(() => {
    if (!ready || storageError) return;
    AsyncStorage.setItem(storageKey, JSON.stringify(demo))
      .catch(() => setStorageError('Changes could not be saved on this device.'));
  }, [demo, ready, storageError]);

  function switchRole(nextRole) {
    setRole(nextRole);
    setScreen('Home');
  }

  function book(session) {
    setDemo(previous => {
      if (!canBook(session, previous.bookings)) return previous;
      const booking = { id: `booking-${previous.bookings.length + 1}`,
        clientId: jordan.id, sessionId: session.id, status: 'confirmed' };
      return { ...previous, bookings: [...previous.bookings, booking] };
    });
  }

  function cancel(bookingId) {
    setDemo(previous => ({
      ...previous,
      bookings: previous.bookings.map(booking => {
        const session = previous.sessions.find(item => item.id === booking.sessionId);
        if (booking.id === bookingId && booking.clientId === jordan.id &&
            booking.status === 'confirmed' && session && isUpcoming(session)) {
          return { ...booking, status: 'cancelled' };
        }
        return booking;
      }),
    }));
  }

  function addGoal(title, target, deadline) {
    setDemo(previous => ({
      ...previous,
      goals: [...previous.goals, { id: `goal-${previous.goals.length + 1}`, clientId: jordan.id,
        title, target, deadline, done: false }],
    }));
  }

  function completeGoal(id) {
    setDemo(previous => ({ ...previous,
      goals: previous.goals.map(goal => goal.id === id ? { ...goal, done: true } : goal),
    }));
  }

  const tabs = role === 'Client' ? clientTabs : trainerTabs;
  let content;
  if (screen === 'Home') {
    content = <Home role={role} demo={demo} onNavigate={setScreen} />;
  } else if (screen === 'Booking') {
    content = <Booking demo={demo} onBook={book} onCancel={cancel} />;
  } else if (screen === 'Profile') {
    content = <ClientProfile demo={demo} onAdd={addGoal} onComplete={completeGoal} />;
  } else if (screen === 'My Trainers' || screen === 'My Clients') {
    content = <People key={screen} role={role} demo={demo} />;
  } else if (screen === 'Workouts') {
    content = <Workouts />;
  } else {
    content = <TrainerSessions demo={demo} />;
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root}>
        <KeyboardAvoidingView style={styles.frame} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.header}>
            <Text style={styles.logo}>MANEUVER</Text>
            <View style={styles.roleSwitch}>
              <Button label="Client" active={role === 'Client'} onPress={() => switchRole('Client')} />
              <Button label="Trainer" active={role === 'Trainer'} onPress={() => switchRole('Trainer')} />
            </View>
          </View>
          <ScrollView key={role + screen} contentContainerStyle={styles.page}
            keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
            {storageError ? <Text style={styles.error}>{storageError}</Text> : null}
            {ready ? content : <Text style={styles.text}>Loading saved data…</Text>}
          </ScrollView>
          <View style={styles.tabs}>
            {tabs.map(tab => <Button key={tab} icon={tabIcons[tab]} active={screen === tab} label={tab} onPress={() => setScreen(tab)} />)}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
