import type {
  AppSettings,
  ChatMessage,
  Community,
  CommunityEvent,
  CommunityInvite,
  TrainingCheckIn,
  User,
} from './models';

export const CURRENT_USER_ID = 'user-jordan';

export const sampleUsers: User[] = [
  {
    id: 'user-jordan',
    username: 'jordan.lee',
    displayName: 'Jordan Lee',
    bio: 'Barbell mornings, weekend tempo runs, and mobility work.',
    avatarKey: 'JL',
  },
  {
    id: 'user-chris',
    username: 'chrismorgan',
    displayName: 'Chris Morgan',
    bio: 'Strength coach. Building consistent training blocks with the crew.',
    avatarKey: 'CM',
  },
  {
    id: 'user-alex',
    username: 'alex.brooks',
    displayName: 'Alex Brooks',
    bio: 'Kettlebells, gymnastic rings, and joint longevity.',
    avatarKey: 'AB',
  },
  {
    id: 'user-maya',
    username: 'mayapatel',
    displayName: 'Maya Patel',
    bio: '6 AM miles before the city wakes up.',
    avatarKey: 'MP',
  },
  {
    id: 'user-sam',
    username: 'samrivera',
    displayName: 'Sam Rivera',
    bio: '400m repeats, hill sprints, and track recovery.',
    avatarKey: 'SR',
  },
  {
    id: 'user-elena',
    username: 'elenak',
    displayName: 'Elena Kostova',
    bio: 'Olympic lifting & conditioning.',
    avatarKey: 'EK',
  },
];

export const sampleCommunities: Community[] = [
  {
    id: 'comm-barbell',
    name: 'Barbell & Conditioning',
    description:
      'Private training group for morning compound lifts and conditioning finishers.',
    inviteCode: 'BARBELL-01',
    createdByUserId: 'user-chris',
    memberIds: ['user-chris', 'user-jordan', 'user-elena'],
    createdAt: '2026-10-01T09:00:00Z',
  },
  {
    id: 'comm-dawn-run',
    name: 'Dawn Run Crew',
    description:
      'Early miles, route meetups, and pace groups for local road and trail runners.',
    inviteCode: 'DAWN-0600',
    createdByUserId: 'user-jordan',
    memberIds: ['user-jordan', 'user-maya', 'user-sam'],
    createdAt: '2026-10-08T06:00:00Z',
  },
  {
    id: 'comm-mobility',
    name: 'Rings & Kettlebell Lab',
    description:
      'Small group focused on kettlebell complexes, ring strength, and mobility.',
    inviteCode: 'KBLAB-24',
    createdByUserId: 'user-alex',
    memberIds: ['user-alex', 'user-jordan', 'user-chris'],
    createdAt: '2026-10-14T10:00:00Z',
  },
  {
    id: 'comm-track',
    name: 'Sunday Track Intervals',
    description:
      'Invite-only track sessions for speed endurance, splits, and post-run coffee.',
    inviteCode: 'TRACK-88',
    createdByUserId: 'user-sam',
    memberIds: ['user-sam', 'user-maya'],
    createdAt: '2026-10-20T08:30:00Z',
  },
];

export const sampleInvites: CommunityInvite[] = [
  {
    id: 'inv-1',
    communityId: 'comm-track',
    invitedUserId: 'user-jordan',
    invitedByUserId: 'user-sam',
    status: 'pending',
    createdAt: '2026-11-26T18:00:00Z',
  },
];

export const sampleEvents: CommunityEvent[] = [
  {
    id: 'evt-1',
    communityId: 'comm-barbell',
    createdByUserId: 'user-chris',
    title: 'Saturday Heavy Pulls & Sled Push',
    description:
      'Working up to a clean 3-rep deadlift followed by 10 rounds of turf sleds.',
    date: 'Nov 28, 2026',
    time: '07:30 AM',
    location: 'Northside Iron Gym',
    attendeeUserIds: ['user-chris', 'user-elena', 'user-jordan'],
    createdAt: '2026-11-25T10:00:00Z',
  },
  {
    id: 'evt-2',
    communityId: 'comm-dawn-run',
    createdByUserId: 'user-maya',
    title: 'River Path 8-Mile Long Run',
    description:
      'Conversational pace for the first 6 miles, optional pickup on the last 2.',
    date: 'Nov 29, 2026',
    time: '06:30 AM',
    location: 'Boathouse Steps',
    attendeeUserIds: ['user-maya', 'user-sam'],
    createdAt: '2026-11-26T08:00:00Z',
  },
  {
    id: 'evt-3',
    communityId: 'comm-mobility',
    createdByUserId: 'user-alex',
    title: 'Kettlebell Complexes & Shoulder Reset',
    description:
      '45-minute double bell clean & press ladder plus hanging ring stretches.',
    date: 'Dec 1, 2026',
    time: '06:00 PM',
    location: 'Studio B',
    attendeeUserIds: ['user-alex', 'user-chris'],
    createdAt: '2026-11-26T15:00:00Z',
  },
  {
    id: 'evt-4',
    communityId: 'comm-track',
    createdByUserId: 'user-sam',
    title: 'Sunday 800m Repeats',
    description:
      'Private group track workout: 6 x 800m with 90s standing recovery.',
    date: 'Nov 29, 2026',
    time: '08:00 AM',
    location: 'Lincoln High Track',
    attendeeUserIds: ['user-sam', 'user-maya'],
    createdAt: '2026-11-26T17:00:00Z',
  },
];

export const sampleCheckIns: TrainingCheckIn[] = [
  {
    id: 'chk-1',
    communityId: 'comm-barbell',
    userId: 'user-elena',
    status: 'training',
    message: 'Front squats and paused cleans on platform 2.',
    location: 'Northside Iron Gym',
    time: 'Now',
    openToCompany: false,
    joinedUserIds: [],
    createdAt: '2026-11-27T17:45:00Z',
  },
  {
    id: 'chk-2',
    communityId: 'comm-dawn-run',
    userId: 'user-maya',
    status: 'planning',
    message: 'Easy 5-mile recovery loop. Happy to have company.',
    location: 'East River Trailhead',
    time: 'Tomorrow · 6:15 AM',
    openToCompany: true,
    joinedUserIds: ['user-sam'],
    createdAt: '2026-11-27T17:20:00Z',
  },
  {
    id: 'chk-3',
    communityId: 'comm-mobility',
    userId: 'user-alex',
    status: 'planning',
    message: 'Solo ring strength and hip mobility block.',
    location: 'Studio B',
    time: 'Tonight · 7:00 PM',
    openToCompany: false,
    joinedUserIds: [],
    createdAt: '2026-11-27T16:50:00Z',
  },
  {
    id: 'chk-4',
    communityId: 'comm-barbell',
    userId: 'user-chris',
    status: 'planning',
    message: 'Bench press volume and weighted pull-ups. Spotter welcome.',
    location: 'Northside Iron Gym',
    time: 'Tomorrow · 6:00 AM',
    openToCompany: true,
    joinedUserIds: [],
    createdAt: '2026-11-27T16:15:00Z',
  },
  {
    id: 'chk-5',
    communityId: 'comm-barbell',
    userId: 'user-chris',
    status: 'finished',
    message: 'Five working sets of deadlifts at RPE 8 and 12 minutes on the rower.',
    location: 'Northside Iron Gym',
    time: '06:15 AM',
    mediaUri: 'asset:barbell-session',
    openToCompany: false,
    joinedUserIds: [],
    createdAt: '2026-11-27T11:20:00Z',
  },
  {
    id: 'chk-6',
    communityId: 'comm-dawn-run',
    userId: 'user-maya',
    status: 'finished',
    message: '8 miles negative split along the river path. Closed at 6:55/mi.',
    location: 'River Path',
    time: '06:00 AM',
    mediaUri: 'asset:morning-run',
    openToCompany: false,
    joinedUserIds: [],
    createdAt: '2026-11-27T08:45:00Z',
  },
  {
    id: 'chk-7',
    communityId: 'comm-mobility',
    userId: 'user-alex',
    status: 'finished',
    message: 'Double 24kg clean & press ladder plus skin-the-cats on rings.',
    location: 'Studio B',
    time: '04:30 PM',
    mediaUri: 'asset:kettlebell-rack',
    openToCompany: false,
    joinedUserIds: [],
    createdAt: '2026-11-26T16:30:00Z',
  },
];

export const sampleMessages: ChatMessage[] = [
  {
    id: 'msg-1',
    communityId: 'comm-barbell',
    senderUserId: 'user-chris',
    text: 'Morning crew — platforms 2 and 3 are open for 6:15 AM lifts.',
    createdAt: '2026-11-27T05:40:00Z',
  },
  {
    id: 'msg-2',
    communityId: 'comm-barbell',
    senderUserId: 'user-elena',
    text: 'On my way in 10. Bringing fractional plates.',
    createdAt: '2026-11-27T05:52:00Z',
  },
  {
    id: 'msg-3',
    communityId: 'comm-barbell',
    senderUserId: 'user-jordan',
    text: 'Count me in for Saturday morning pulls.',
    createdAt: '2026-11-27T06:01:00Z',
  },
  {
    id: 'msg-4',
    communityId: 'comm-dawn-run',
    senderUserId: 'user-maya',
    text: 'East river path is clear all the way to the bridge.',
    createdAt: '2026-11-27T06:15:00Z',
  },
  {
    id: 'msg-5',
    communityId: 'comm-dawn-run',
    senderUserId: 'user-sam',
    text: 'Great, see you at the trailhead tomorrow morning.',
    createdAt: '2026-11-27T06:22:00Z',
  },
  {
    id: 'msg-6',
    communityId: 'comm-mobility',
    senderUserId: 'user-alex',
    text: 'Bringing extra bands for tonight’s shoulder reset.',
    createdAt: '2026-11-26T14:20:00Z',
  },
  {
    id: 'msg-7',
    communityId: 'comm-track',
    senderUserId: 'user-sam',
    text: 'Sunday 8:00 AM at Lincoln High Track. 800s on deck.',
    createdAt: '2026-11-26T17:50:00Z',
  },
];

export const defaultSettings: AppSettings = {
  shareLocation: true,
  defaultOpenToCompany: true,
};
