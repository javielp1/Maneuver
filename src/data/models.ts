export type Client = {
  clientId: string;
  name: string;
  email: string;
  phoneNumber: string;
  dateJoined: string;
};

export type Trainer = {
  trainerId: string;
  name: string;
  email: string;
  specialization: string[];
  acceptingClients: boolean;
  acceptsOutsideBookings: boolean;
};

export type Workout = {
  workoutId: string;
  trainerId: string;
  name: string;
  description: string;
  estimatedDuration: number; // Minutes
};

export type TrainingSession = {
  sessionId: string;
  trainerId: string;
  workoutId: string | null;
  startTime: string;
  endTime: string;
  capacity: number;
  status: 'scheduled' | 'completed' | 'cancelled';
};

export type Booking = {
  bookingId: string;
  clientId: string;
  sessionId: string;
  creationDate: string;
  status: 'confirmed' | 'cancelled';
};

export type Attendance = {
  attendanceId: string;
  bookingId: string;
  checkIn: string | null;
  checkOut: string | null;
  status: 'attended' | 'no-show';
};

export type FitnessGoal = {
  goalId: string;
  clientId: string;
  description: string;
  target: string;
  deadline: string;
  status: 'in-progress' | 'completed';
};

// Together, clientId, trainerId, and startDate identify a coaching period.
export type CoachingPeriod = {
  clientId: string;
  trainerId: string;
  startDate: string;
  endDate: string | null;
};
