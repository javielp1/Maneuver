import { ClientProfile } from '@/components/ClientProfile';
import { TrainerWorkouts } from '@/components/TrainerWorkouts';
import { useApp } from '@/context/AppContext';

export default function ProfileScreen() {
  const { role } = useApp();
  return role === 'trainer' ? <TrainerWorkouts /> : <ClientProfile />;
}
