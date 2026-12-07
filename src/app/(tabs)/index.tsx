import { ClientToday } from '@/components/ClientToday';
import { TrainerSessions } from '@/components/TrainerSessions';
import { useApp } from '@/context/AppContext';

export default function TodayScreen() {
  const { role } = useApp();
  return role === 'trainer' ? <TrainerSessions todayOnly /> : <ClientToday />;
}
