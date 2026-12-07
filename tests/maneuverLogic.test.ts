import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createCheckIn,
  createEvent,
  createInitialState,
  createPrivateGroup,
  getActiveCheckIns,
  getChatMessages,
  getFinishedCheckIns,
  getPendingInvitesForUser,
  getVisibleEvents,
  inviteMemberToGroup,
  isMember,
  joinGroupByInviteCode,
  leaveGroup,
  respondToInvite,
  sendChatMessage,
  toggleEventAttendance,
  toggleJoinCheckIn,
  updateAppSettings,
  updateUserProfile,
} from './legacy/maneuverLogic';
import { CURRENT_USER_ID } from './legacy/sampleData';

test('private community isolation hides non-member events, check-ins, and chats', () => {
  const state = createInitialState();

  assert.equal(isMember(state, 'comm-barbell', CURRENT_USER_ID), true);
  assert.equal(isMember(state, 'comm-track', CURRENT_USER_ID), false);

  const visibleEvents = getVisibleEvents(state, CURRENT_USER_ID);
  assert.equal(visibleEvents.some((e) => e.communityId === 'comm-track'), false);
  assert.equal(getChatMessages(state, 'comm-track', CURRENT_USER_ID).length, 0);
});

test('creating private groups, accepting invites, joining by code, and leaving groups', () => {
  const state = createInitialState();

  const created = createPrivateGroup(state, {
    name: 'Morning Mobility Crew',
    description: '20-minute daily flow before work.',
    now: '2026-11-27T12:00:00Z',
  });
  assert.equal(created.ok, true);
  if (!created.ok) return;
  assert.equal(isMember(created.state, created.data.id, CURRENT_USER_ID), true);

  const pending = getPendingInvitesForUser(created.state, CURRENT_USER_ID);
  assert.equal(pending.length, 1);

  const accepted = respondToInvite(created.state, {
    inviteId: pending[0].id,
    accept: true,
  });
  assert.equal(accepted.ok, true);
  if (!accepted.ok) return;
  assert.equal(isMember(accepted.state, 'comm-track', CURRENT_USER_ID), true);

  const joinedByCode = joinGroupByInviteCode(state, { inviteCode: 'track-88' });
  assert.equal(joinedByCode.ok, true);
  if (!joinedByCode.ok) return;
  assert.equal(isMember(joinedByCode.state, 'comm-track', CURRENT_USER_ID), true);

  const invited = inviteMemberToGroup(state, {
    communityId: 'comm-barbell',
    invitedUserId: 'user-sam',
  });
  assert.equal(invited.ok, true);

  const left = leaveGroup(state, { communityId: 'comm-barbell' });
  assert.equal(left.ok, true);
  if (!left.ok) return;
  assert.equal(isMember(left.state, 'comm-barbell', CURRENT_USER_ID), false);
});

test('any community member can create events and members can join or leave events', () => {
  const state = createInitialState();

  const missingFields = createEvent(state, {
    communityId: 'comm-barbell',
    title: 'Saturday Lift',
    description: '',
    date: 'Dec 5, 2026',
    time: '08:00 AM',
    location: 'Northside Iron Gym',
  });
  assert.equal(missingFields.ok, false);

  const created = createEvent(state, {
    communityId: 'comm-barbell',
    title: 'Saturday Squat Session',
    description: 'Back squats and sled conditioning.',
    date: 'Dec 5, 2026',
    time: '08:00 AM',
    location: 'Northside Iron Gym',
    now: '2026-11-27T13:00:00Z',
  });
  assert.equal(created.ok, true);
  if (!created.ok) return;
  assert.deepEqual(created.data.attendeeUserIds, [CURRENT_USER_ID]);

  // Another member (Elena) joins and leaves the event.
  const joined = toggleEventAttendance(created.state, {
    eventId: created.data.id,
    userId: 'user-elena',
  });
  assert.equal(joined.ok, true);
  if (!joined.ok) return;
  assert.equal(joined.data.attending, true);

  const left = toggleEventAttendance(joined.state, {
    eventId: created.data.id,
    userId: 'user-elena',
  });
  assert.equal(left.ok, true);
  if (!left.ok) return;
  assert.equal(left.data.attending, false);
});

test('check-ins support planning, training, finished, solo vs open to company, and joining', () => {
  const state = createInitialState();

  const soloPlan = createCheckIn(state, {
    communityId: 'comm-barbell',
    status: 'planning',
    message: 'Solo technique work.',
    time: '05:30 PM',
    openToCompany: false,
    now: '2026-11-27T14:00:00Z',
  });
  assert.equal(soloPlan.ok, true);
  if (!soloPlan.ok) return;

  // Cannot join a solo planned session.
  const joinSolo = toggleJoinCheckIn(soloPlan.state, {
    checkInId: soloPlan.data.id,
    userId: 'user-chris',
  });
  assert.equal(joinSolo.ok, false);

  // Open-to-company planned session can be joined by another group member.
  const openPlan = createCheckIn(soloPlan.state, {
    communityId: 'comm-barbell',
    status: 'planning',
    message: 'Tempo squats — happy for company.',
    location: 'Northside Iron Gym',
    time: '06:00 PM',
    openToCompany: true,
    now: '2026-11-27T14:10:00Z',
  });
  assert.equal(openPlan.ok, true);
  if (!openPlan.ok) return;

  const active = getActiveCheckIns(openPlan.state, CURRENT_USER_ID, 'comm-barbell');
  assert.equal(active.some((c) => c.id === openPlan.data.id), true);

  const joined = toggleJoinCheckIn(openPlan.state, {
    checkInId: openPlan.data.id,
    userId: 'user-chris',
  });
  assert.equal(joined.ok, true);
  if (!joined.ok) return;
  assert.equal(joined.data.joined, true);

  // Finishing training moves the check-in into finished activity.
  const finished = createCheckIn(joined.state, {
    communityId: 'comm-barbell',
    status: 'finished',
    message: 'Completed 5x5 squats.',
    mediaUri: 'asset:barbell-session',
    now: '2026-11-27T15:30:00Z',
  });
  assert.equal(finished.ok, true);
  if (!finished.ok) return;

  const recent = getFinishedCheckIns(finished.state, CURRENT_USER_ID, 'comm-barbell');
  assert.equal(recent[0].id, finished.data.id);
});

test('group chat, profile updates, and settings work as expected', () => {
  const state = createInitialState();

  const blocked = sendChatMessage(state, {
    communityId: 'comm-track',
    text: 'Hello?',
  });
  assert.equal(blocked.ok, false);

  const sent = sendChatMessage(state, {
    communityId: 'comm-barbell',
    text: 'See everyone at 6:15 AM.',
    now: '2026-11-27T19:00:00Z',
  });
  assert.equal(sent.ok, true);
  if (!sent.ok) return;

  const thread = getChatMessages(sent.state, 'comm-barbell', CURRENT_USER_ID);
  assert.equal(thread[thread.length - 1].text, 'See everyone at 6:15 AM.');

  const taken = updateUserProfile(sent.state, {
    displayName: 'Jordan Lee',
    username: 'chrismorgan',
    bio: 'Updated bio',
  });
  assert.equal(taken.ok, false);

  const updated = updateUserProfile(sent.state, {
    displayName: 'Jordan L.',
    username: 'jordan.runs',
    bio: 'Barbell + marathon prep.',
    avatarKey: 'JR',
  });
  assert.equal(updated.ok, true);
  if (!updated.ok) return;
  assert.equal(updated.data.username, 'jordan.runs');

  const updatedSettings = updateAppSettings(updated.state, {
    shareLocation: false,
    defaultOpenToCompany: false,
  });
  assert.equal(updatedSettings.settings.shareLocation, false);
  assert.equal(updatedSettings.settings.defaultOpenToCompany, false);
});
