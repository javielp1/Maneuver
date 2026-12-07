import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getBookingBlock } from '@/data/bookingLogic';
import { restoreDemoSnapshot } from '@/data/demoSnapshot';
import { createDemoSchedule, DEMO_CLIENT_ID, sampleFitnessGoals } from '@/data/sampleData';
import type { Attendance, Booking, FitnessGoal, Trainer, TrainingSession } from '@/data/models';

type DirectoryTrainer = Omit<Trainer, 'email'>;

type TrainerResponse = {
  trainerid: number;
  firstname: string;
  lastname: string;
  acceptingclients: boolean;
  acceptsoutsidebookings: boolean;
};

export type DemoRole = 'client' | 'trainer';

type AppContextValue = {
  role: DemoRole;
  setRole: (role: DemoRole) => void;
  directoryTrainers: DirectoryTrainer[];
  directoryStatus: 'loading' | 'ready' | 'unavailable';
  trainingSessions: TrainingSession[];
  attendance: Attendance[];
  bookings: Booking[];
  fitnessGoals: FitnessGoal[];
  addFitnessGoal: (description: string, target: string, deadline: string) => void;
  completeFitnessGoal: (goalId: string) => void;
  bookSession: (sessionId: string) => void;
  cancelBooking: (bookingId: string) => void;
};

const AppContext = createContext<AppContextValue | null>(null);
const STORAGE_KEY = 'maneuver:bookings-and-goals';
const TRAINERS_URL = 'https://ic-research2.eastus.cloudapp.azure.com:21955/maneuver/trainers';

export function AppProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<DemoRole>('client');
  const [directoryTrainers, setDirectoryTrainers] = useState<DirectoryTrainer[]>([]);
  const [directoryStatus, setDirectoryStatus] = useState<AppContextValue['directoryStatus']>('loading');
  const [demoSchedule] = useState(() => createDemoSchedule(new Date()));
  const [trainingSessions, setTrainingSessions] = useState(demoSchedule.trainingSessions);
  const [attendance, setAttendance] = useState(demoSchedule.attendance);
  const [bookings, setBookings] = useState(demoSchedule.bookings);
  const [fitnessGoals, setFitnessGoals] = useState(sampleFitnessGoals);
  const [storageStatus, setStorageStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');

  // API rows stay separate from the fictional records used by the demo.
  useEffect(() => {
    const controller = new AbortController();

    async function loadTrainers() {
      try {
        const response = await fetch(TRAINERS_URL, { signal: controller.signal });
        if (!response.ok) throw new Error('Could not load trainers');
        const rows: TrainerResponse[] = await response.json();
        const trainers = rows.map((row) => ({
          trainerId: `database-trainer-${row.trainerid}`,
          name: `${row.firstname} ${row.lastname}`,
          specialization: [],
          acceptingClients: row.acceptingclients,
          acceptsOutsideBookings: row.acceptsoutsidebookings,
        }));
        if (controller.signal.aborted) return;
        setDirectoryTrainers(trainers);
        setDirectoryStatus('ready');
      } catch {
        if (!controller.signal.aborted) setDirectoryStatus('unavailable');
      }
    }

    void loadTrainers();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    let active = true;

    async function loadSavedData() {
      try {
        const json = await AsyncStorage.getItem(STORAGE_KEY);
        if (!active) return;

        if (json !== null) {
          const saved = restoreDemoSnapshot(JSON.parse(json), new Date());
          setTrainingSessions(saved.trainingSessions);
          setAttendance(saved.attendance);
          setBookings(saved.bookings);
          setFitnessGoals(saved.fitnessGoals);
        }
        setStorageStatus('ready');
      } catch (error) {
        if (!active) return;
        console.warn('Could not load saved bookings and goals.', error);
        setStorageStatus('unavailable');
      }
    }

    void loadSavedData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (storageStatus !== 'ready') return;

    async function saveData() {
      try {
        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ trainingSessions, attendance, bookings, fitnessGoals, expandedDemo: true }),
        );
      } catch (error) {
        console.warn('Could not save bookings and goals.', error);
      }
    }

    void saveData();
  }, [trainingSessions, attendance, bookings, fitnessGoals, storageStatus]);

  function bookSession(sessionId: string) {
    const session = trainingSessions.find((session) => session.sessionId === sessionId);
    if (!session) return;

    const now = new Date();
    setBookings((previous) => {
      if (getBookingBlock(session, previous, now)) return previous;

      const booking: Booking = {
        bookingId: `local-booking-${previous.length + 1}`,
        clientId: DEMO_CLIENT_ID,
        sessionId,
        creationDate: now.toISOString(),
        status: 'confirmed',
      };
      return [...previous, booking];
    });
  }

  function cancelBooking(bookingId: string) {
    setBookings((previous) =>
      previous.map((booking) =>
        booking.bookingId === bookingId &&
        booking.clientId === DEMO_CLIENT_ID &&
        booking.status === 'confirmed'
          ? { ...booking, status: 'cancelled' }
          : booking,
      ),
    );
  }

  function addFitnessGoal(description: string, target: string, deadline: string) {
    setFitnessGoals((previous) => [
      ...previous,
      {
        goalId: `local-goal-${previous.length + 1}`,
        clientId: DEMO_CLIENT_ID,
        description,
        target,
        deadline,
        status: 'in-progress',
      },
    ]);
  }

  function completeFitnessGoal(goalId: string) {
    setFitnessGoals((previous) =>
      previous.map((goal) =>
        goal.goalId === goalId && goal.clientId === DEMO_CLIENT_ID
          ? { ...goal, status: 'completed' }
          : goal,
      ),
    );
  }

  const value: AppContextValue = {
    role,
    setRole,
    directoryTrainers,
    directoryStatus,
    trainingSessions,
    attendance,
    bookings,
    fitnessGoals,
    addFitnessGoal,
    completeFitnessGoal,
    bookSession,
    cancelBooking,
  };

  // Wait to show the screens so sample records cannot be edited during startup.
  if (storageStatus === 'loading') return null;

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider.');
  }
  return ctx;
}
