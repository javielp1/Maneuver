export type User = {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatarKey: string;
};

export type Community = {
  id: string;
  name: string;
  description: string;
  inviteCode: string;
  createdByUserId: string;
  memberIds: string[];
  createdAt: string;
};

export type CommunityInviteStatus = 'pending' | 'accepted' | 'declined';

export type CommunityInvite = {
  id: string;
  communityId: string;
  invitedUserId: string;
  invitedByUserId: string;
  status: CommunityInviteStatus;
  createdAt: string;
};

export type CommunityEvent = {
  id: string;
  communityId: string;
  createdByUserId: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  attendeeUserIds: string[];
  createdAt: string;
};

export type CheckInStatus = 'planning' | 'training' | 'finished';

export type TrainingCheckIn = {
  id: string;
  communityId: string;
  userId: string;
  status: CheckInStatus;
  message?: string;
  location?: string;
  time?: string;
  mediaUri?: string;
  openToCompany: boolean;
  joinedUserIds: string[];
  createdAt: string;
};

export type ChatMessage = {
  id: string;
  communityId: string;
  senderUserId: string;
  text: string;
  createdAt: string;
};

export type AppSettings = {
  shareLocation: boolean;
  defaultOpenToCompany: boolean;
};

export type AppState = {
  currentUserId: string;
  users: User[];
  communities: Community[];
  invites: CommunityInvite[];
  events: CommunityEvent[];
  checkIns: TrainingCheckIn[];
  messages: ChatMessage[];
  settings: AppSettings;
  nextIdCounter: number;
};
