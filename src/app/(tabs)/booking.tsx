import { ClientBooking } from '@/components/ClientBooking';
import { TrainerSessions } from '@/components/TrainerSessions';
import { useApp } from '@/context/AppContext';

export default function BookingScreen() {
  const { role } = useApp();
  return role === 'trainer' ? <TrainerSessions /> : <ClientBooking />;
}
