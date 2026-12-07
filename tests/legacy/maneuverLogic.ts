import type {
  AppSettings,
  AppState,
  ChatMessage,
  CheckInStatus,
  Community,
  CommunityEvent,
  CommunityInvite,
  TrainingCheckIn,
  User,
} from './models';
import {
  CURRENT_USER_ID,
  defaultSettings,
  sampleCheckIns,
  sampleCommunities,
  sampleEvents,
  sampleInvites,
  sampleMessages,
  sampleUsers,
} from './sampleData';

export type ActionResult<T = undefined> =
  | { ok: true; state: AppState; data: T }
  | { ok: false; error: string };

export function nowIso(overrideIso?: string): string {
  if (overrideIso && overrideIso.trim().length > 0) {
    return overrideIso.trim();
  }
  return new Date().toISOString();
}

export function createInitialState(): AppState {
  return {
    currentUserId: CURRENT_USER_ID,
    users: sampleUsers.map((u) => ({ ...u })),
    communities: sampleCommunities.map((c) => ({
      ...c,
      memberIds: [...c.memberIds],
    })),
    invites: sampleInvites.map((i) => ({ ...i })),
    events: sampleEvents.map((e) => ({
      ...e,
      attendeeUserIds: [...e.attendeeUserIds],
    })),
    checkIns: sampleCheckIns.map((c) => ({
      ...c,
      joinedUserIds: [...c.joinedUserIds],
    })),
    messages: sampleMessages.map((m) => ({ ...m })),
    settings: { ...defaultSettings },
    nextIdCounter: 200,
  };
}

export function getUserById(state: AppState, userId: string): User | undefined {
  return state.users.find((u) => u.id === userId);
}

export function getCommunityById(state: AppState, communityId: string): Community | undefined {
  return state.communities.find((c) => c.id === communityId);
}

export function isMember(state: AppState, communityId: string, userId: string): boolean {
  const community = getCommunityById(state, communityId);
  return community ? community.memberIds.includes(userId) : false;
}

export function getUserCommunities(state: AppState, userId: string): Community[] {
  return state.communities.filter((c) => c.memberIds.includes(userId));
}

export function getPendingInvitesForUser(state: AppState, userId: string): CommunityInvite[] {
  return state.invites.filter((i) => i.invitedUserId === userId && i.status === 'pending');
}

export function getPendingInvitesForCommunity(
  state: AppState,
  communityId: string
): CommunityInvite[] {
  return state.invites.filter((i) => i.communityId === communityId && i.status === 'pending');
}

function buildInviteCode(name: string, suffix: number): string {
  const prefix = name
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);
  return `${prefix || 'GROUP'}-${suffix}`;
}

export function createPrivateGroup(
  state: AppState,
  input: {
    name: string;
    description: string;
    creatorUserId?: string;
    now?: string;
  }
): ActionResult<Community> {
  const name = input.name.trim();
  const description = input.description.trim();
  const creatorUserId = input.creatorUserId ?? state.currentUserId;

  if (!name) {
    return { ok: false, error: 'Enter a group name.' };
  }
  if (!description) {
    return { ok: false, error: 'Enter a short description.' };
  }
  if (!getUserById(state, creatorUserId)) {
    return { ok: false, error: 'User not found.' };
  }

  const duplicate = state.communities.some(
    (c) => c.name.trim().toLowerCase() === name.toLowerCase()
  );
  if (duplicate) {
    return { ok: false, error: 'A group with that name already exists.' };
  }

  const idNum = state.nextIdCounter;
  const community: Community = {
    id: `comm-${idNum}`,
    name,
    description,
    inviteCode: buildInviteCode(name, idNum),
    createdByUserId: creatorUserId,
    memberIds: [creatorUserId],
    createdAt: nowIso(input.now),
  };

  return {
    ok: true,
    data: community,
    state: {
      ...state,
      communities: [community, ...state.communities],
      nextIdCounter: idNum + 1,
    },
  };
}

export function joinGroupByInviteCode(
  state: AppState,
  input: {
    inviteCode: string;
    userId?: string;
  }
): ActionResult<Community> {
  const userId = input.userId ?? state.currentUserId;
  const code = input.inviteCode.trim().toUpperCase();

  if (!code) {
    return { ok: false, error: 'Enter an invite code.' };
  }

  const community = state.communities.find((c) => c.inviteCode.toUpperCase() === code);
  if (!community) {
    return { ok: false, error: 'No group matches that invite code.' };
  }
  if (community.memberIds.includes(userId)) {
    return { ok: false, error: `You are already in ${community.name}.` };
  }

  const updatedCommunity: Community = {
    ...community,
    memberIds: [...community.memberIds, userId],
  };

  return {
    ok: true,
    data: updatedCommunity,
    state: {
      ...state,
      communities: state.communities.map((c) => (c.id === community.id ? updatedCommunity : c)),
      invites: state.invites.map((inv) =>
        inv.communityId === community.id && inv.invitedUserId === userId && inv.status === 'pending'
          ? { ...inv, status: 'accepted' as const }
          : inv
      ),
    },
  };
}

export function inviteMemberToGroup(
  state: AppState,
  input: {
    communityId: string;
    invitedUserId: string;
    invitedByUserId?: string;
    now?: string;
  }
): ActionResult<CommunityInvite> {
  const invitedByUserId = input.invitedByUserId ?? state.currentUserId;
  const community = getCommunityById(state, input.communityId);

  if (!community) {
    return { ok: false, error: 'Group not found.' };
  }
  if (!community.memberIds.includes(invitedByUserId)) {
    return { ok: false, error: 'Only group members can send invitations.' };
  }
  if (!getUserById(state, input.invitedUserId)) {
    return { ok: false, error: 'User not found.' };
  }
  if (community.memberIds.includes(input.invitedUserId)) {
    return { ok: false, error: 'User is already a member of this group.' };
  }

  const alreadyPending = state.invites.some(
    (inv) =>
      inv.communityId === input.communityId &&
      inv.invitedUserId === input.invitedUserId &&
      inv.status === 'pending'
  );
  if (alreadyPending) {
    return { ok: false, error: 'An invitation is already pending for this member.' };
  }

  const invite: CommunityInvite = {
    id: `inv-${state.nextIdCounter}`,
    communityId: input.communityId,
    invitedUserId: input.invitedUserId,
    invitedByUserId,
    status: 'pending',
    createdAt: nowIso(input.now),
  };

  return {
    ok: true,
    data: invite,
    state: {
      ...state,
      invites: [invite, ...state.invites],
      nextIdCounter: state.nextIdCounter + 1,
    },
  };
}

export function respondToInvite(
  state: AppState,
  input: {
    inviteId: string;
    accept: boolean;
    userId?: string;
  }
): ActionResult<CommunityInvite> {
  const userId = input.userId ?? state.currentUserId;
  const invite = state.invites.find((i) => i.id === input.inviteId);

  if (!invite || invite.invitedUserId !== userId) {
    return { ok: false, error: 'Invitation not found.' };
  }
  if (invite.status !== 'pending') {
    return { ok: false, error: 'Invitation already handled.' };
  }

  const updatedInvite: CommunityInvite = {
    ...invite,
    status: input.accept ? 'accepted' : 'declined',
  };

  const nextCommunities = input.accept
    ? state.communities.map((c) =>
        c.id === invite.communityId && !c.memberIds.includes(userId)
          ? { ...c, memberIds: [...c.memberIds, userId] }
          : c
      )
    : state.communities;

  return {
    ok: true,
    data: updatedInvite,
    state: {
      ...state,
      invites: state.invites.map((i) => (i.id === invite.id ? updatedInvite : i)),
      communities: nextCommunities,
    },
  };
}

export function leaveGroup(
  state: AppState,
  input: {
    communityId: string;
    userId?: string;
  }
): ActionResult<{ communityId: string }> {
  const userId = input.userId ?? state.currentUserId;
  const community = getCommunityById(state, input.communityId);

  if (!community || !community.memberIds.includes(userId)) {
    return { ok: false, error: 'You are not a member of this group.' };
  }

  return {
    ok: true,
    data: { communityId: input.communityId },
    state: {
      ...state,
      communities: state.communities.map((c) =>
        c.id === input.communityId
          ? { ...c, memberIds: c.memberIds.filter((id) => id !== userId) }
          : c
      ),
    },
  };
}

export function getVisibleEvents(
  state: AppState,
  userId: string,
  communityId?: string | null
): CommunityEvent[] {
  const joinedIds = new Set(getUserCommunities(state, userId).map((c) => c.id));
  return state.events
    .filter((evt) => {
      if (!joinedIds.has(evt.communityId)) return false;
      if (communityId && evt.communityId !== communityId) return false;
      return true;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function createEvent(
  state: AppState,
  input: {
    communityId: string;
    title: string;
    description: string;
    date: string;
    time: string;
    location: string;
    createdByUserId?: string;
    now?: string;
  }
): ActionResult<CommunityEvent> {
  const createdByUserId = input.createdByUserId ?? state.currentUserId;
  const title = input.title.trim();
  const description = input.description.trim();
  const date = input.date.trim();
  const time = input.time.trim();
  const location = input.location.trim();

  if (!isMember(state, input.communityId, createdByUserId)) {
    return { ok: false, error: 'Join this group before creating an event.' };
  }
  if (!title || !description || !date || !time || !location) {
    return { ok: false, error: 'Fill in title, description, date, time, and location.' };
  }

  const event: CommunityEvent = {
    id: `evt-${state.nextIdCounter}`,
    communityId: input.communityId,
    createdByUserId,
    title,
    description,
    date,
    time,
    location,
    attendeeUserIds: [createdByUserId],
    createdAt: nowIso(input.now),
  };

  return {
    ok: true,
    data: event,
    state: {
      ...state,
      events: [event, ...state.events],
      nextIdCounter: state.nextIdCounter + 1,
    },
  };
}

export function toggleEventAttendance(
  state: AppState,
  input: {
    eventId: string;
    userId?: string;
  }
): ActionResult<{ attending: boolean }> {
  const userId = input.userId ?? state.currentUserId;
  const event = state.events.find((e) => e.id === input.eventId);

  if (!event) {
    return { ok: false, error: 'Event not found.' };
  }
  if (!isMember(state, event.communityId, userId)) {
    return { ok: false, error: 'Only group members can join this event.' };
  }

  const attending = event.attendeeUserIds.includes(userId);
  const nextAttendees = attending
    ? event.attendeeUserIds.filter((id) => id !== userId)
    : [...event.attendeeUserIds, userId];

  return {
    ok: true,
    data: { attending: !attending },
    state: {
      ...state,
      events: state.events.map((e) =>
        e.id === event.id ? { ...e, attendeeUserIds: nextAttendees } : e
      ),
    },
  };
}

export function getVisibleCheckIns(
  state: AppState,
  userId: string,
  communityId?: string | null
): TrainingCheckIn[] {
  const joinedIds = new Set(getUserCommunities(state, userId).map((c) => c.id));
  return state.checkIns
    .filter((item) => {
      if (!joinedIds.has(item.communityId)) return false;
      if (communityId && item.communityId !== communityId) return false;
      return true;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getActiveCheckIns(
  state: AppState,
  userId: string,
  communityId?: string | null
): TrainingCheckIn[] {
  return getVisibleCheckIns(state, userId, communityId).filter(
    (item) => item.status === 'planning' || item.status === 'training'
  );
}

export function getFinishedCheckIns(
  state: AppState,
  userId: string,
  communityId?: string | null
): TrainingCheckIn[] {
  return getVisibleCheckIns(state, userId, communityId).filter(
    (item) => item.status === 'finished'
  );
}

export function createCheckIn(
  state: AppState,
  input: {
    communityId: string;
    status: CheckInStatus;
    message?: string;
    location?: string;
    time?: string;
    mediaUri?: string;
    openToCompany?: boolean;
    userId?: string;
    now?: string;
  }
): ActionResult<TrainingCheckIn> {
  const userId = input.userId ?? state.currentUserId;

  if (!isMember(state, input.communityId, userId)) {
    return { ok: false, error: 'Join this group before checking in.' };
  }

  const checkIn: TrainingCheckIn = {
    id: `chk-${state.nextIdCounter}`,
    communityId: input.communityId,
    userId,
    status: input.status,
    message: input.message?.trim() || undefined,
    location: input.location?.trim() || undefined,
    time: input.time?.trim() || undefined,
    mediaUri: input.mediaUri?.trim() || undefined,
    openToCompany: input.status === 'planning' ? Boolean(input.openToCompany) : false,
    joinedUserIds: [],
    createdAt: nowIso(input.now),
  };

  // Replace the user's previous active (planning/training) check-in in this group
  // so their live status stays current while finished check-ins remain in activity history.
  const remainingCheckIns = state.checkIns.filter(
    (item) =>
      !(
        item.communityId === input.communityId &&
        item.userId === userId &&
        (item.status === 'planning' || item.status === 'training')
      )
  );

  return {
    ok: true,
    data: checkIn,
    state: {
      ...state,
      checkIns: [checkIn, ...remainingCheckIns],
      nextIdCounter: state.nextIdCounter + 1,
    },
  };
}

export function toggleJoinCheckIn(
  state: AppState,
  input: {
    checkInId: string;
    userId?: string;
  }
): ActionResult<{ joined: boolean }> {
  const userId = input.userId ?? state.currentUserId;
  const checkIn = state.checkIns.find((c) => c.id === input.checkInId);

  if (!checkIn) {
    return { ok: false, error: 'Check-in not found.' };
  }
  if (!isMember(state, checkIn.communityId, userId)) {
    return { ok: false, error: 'Only group members can join this session.' };
  }
  if (checkIn.status !== 'planning' || !checkIn.openToCompany) {
    return { ok: false, error: 'This session is not open to company.' };
  }
  if (checkIn.userId === userId) {
    return { ok: false, error: 'You are hosting this training session.' };
  }

  const alreadyJoined = checkIn.joinedUserIds.includes(userId);
  const nextJoined = alreadyJoined
    ? checkIn.joinedUserIds.filter((id) => id !== userId)
    : [...checkIn.joinedUserIds, userId];

  return {
    ok: true,
    data: { joined: !alreadyJoined },
    state: {
      ...state,
      checkIns: state.checkIns.map((c) =>
        c.id === checkIn.id ? { ...c, joinedUserIds: nextJoined } : c
      ),
    },
  };
}

export function getChatMessages(
  state: AppState,
  communityId: string,
  viewerUserId: string
): ChatMessage[] {
  if (!isMember(state, communityId, viewerUserId)) {
    return [];
  }
  return state.messages
    .filter((m) => m.communityId === communityId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function getLatestCommunityMessage(
  state: AppState,
  communityId: string,
  viewerUserId: string
): ChatMessage | undefined {
  const messages = getChatMessages(state, communityId, viewerUserId);
  return messages.length > 0 ? messages[messages.length - 1] : undefined;
}

export function sendChatMessage(
  state: AppState,
  input: {
    communityId: string;
    text: string;
    senderUserId?: string;
    now?: string;
  }
): ActionResult<ChatMessage> {
  const senderUserId = input.senderUserId ?? state.currentUserId;
  const text = input.text.trim();

  if (!isMember(state, input.communityId, senderUserId)) {
    return { ok: false, error: 'Join this group to send messages.' };
  }
  if (!text) {
    return { ok: false, error: 'Type a message first.' };
  }

  const message: ChatMessage = {
    id: `msg-${state.nextIdCounter}`,
    communityId: input.communityId,
    senderUserId,
    text,
    createdAt: nowIso(input.now),
  };

  return {
    ok: true,
    data: message,
    state: {
      ...state,
      messages: [...state.messages, message],
      nextIdCounter: state.nextIdCounter + 1,
    },
  };
}

export function updateUserProfile(
  state: AppState,
  input: {
    userId?: string;
    displayName: string;
    username: string;
    bio: string;
    avatarKey?: string;
  }
): ActionResult<User> {
  const userId = input.userId ?? state.currentUserId;
  const existing = getUserById(state, userId);

  if (!existing) {
    return { ok: false, error: 'User not found.' };
  }

  const displayName = input.displayName.trim();
  const username = input.username.trim().toLowerCase().replace(/\s+/g, '');
  const bio = input.bio.trim();

  if (!displayName) {
    return { ok: false, error: 'Display name cannot be empty.' };
  }
  if (!username) {
    return { ok: false, error: 'Username cannot be empty.' };
  }

  const duplicate = state.users.some(
    (u) => u.id !== userId && u.username.toLowerCase() === username
  );
  if (duplicate) {
    return { ok: false, error: 'That username is already taken.' };
  }

  const updated: User = {
    ...existing,
    displayName,
    username,
    bio,
    avatarKey: input.avatarKey?.trim().toUpperCase().slice(0, 2) || existing.avatarKey,
  };

  return {
    ok: true,
    data: updated,
    state: {
      ...state,
      users: state.users.map((u) => (u.id === userId ? updated : u)),
    },
  };
}

export function updateAppSettings(
  state: AppState,
  patch: Partial<AppSettings>
): AppState {
  return {
    ...state,
    settings: {
      ...state.settings,
      ...patch,
    },
  };
}
