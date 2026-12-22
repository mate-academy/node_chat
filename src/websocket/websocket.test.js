import { EventEmitter } from 'node:events';
import { createHash } from 'node:crypto';
import { jest as jestApi } from '@jest/globals';
import { UniqueConstraintError } from 'sequelize';
import { ClientEvent, ServerEvent } from '../constants/events.js';

const User = {
  findOne: jestApi.fn(),
  findByPk: jestApi.fn(),
  create: jestApi.fn(),
};
const Room = {
  findAll: jestApi.fn(),
  findByPk: jestApi.fn(),
  create: jestApi.fn(),
  update: jestApi.fn(),
  destroy: jestApi.fn(),
};
const RoomMember = {
  findOne: jestApi.fn(),
  findAll: jestApi.fn(),
  create: jestApi.fn(),
  findOrCreate: jestApi.fn(),
  destroy: jestApi.fn(),
};
const Message = { create: jestApi.fn(), findAll: jestApi.fn() };
const transaction = jestApi.fn();
const wss = new EventEmitter();

wss.clients = new Set();

jestApi.unstable_mockModule('../db.js', () => ({ client: { transaction } }));

jestApi.unstable_mockModule('../models/index.js', () => ({
  User,
  Room,
  RoomMember,
  Message,
}));

jestApi.unstable_mockModule('ws', () => ({
  WebSocket: { OPEN: 1 },
  WebSocketServer: function WebSocketServer() {
    return wss;
  },
}));

const { initWebSocket } = await import('./index.js');

const user = { id: 1, username: 'Alice' };
const room = { id: 10, name: 'Chat', creatorId: user.id };
const membership = { userId: user.id, roomId: room.id };
const token = 'a'.repeat(64);

function connect(userId) {
  const socket = new EventEmitter();

  socket.userId = userId;
  socket.readyState = 1;
  socket.send = jestApi.fn();
  wss.clients.add(socket);
  wss.emit('connection', socket);

  return socket;
}

async function receive(socket, text) {
  const [handler] = socket.listeners('message');

  await handler(Buffer.from(text));
}

function request(socket, type, payload) {
  return receive(socket, JSON.stringify({ type, payload }));
}

function responses(socket) {
  return socket.send.mock.calls.map(([text]) => JSON.parse(text));
}

function expectError(socket, code, message) {
  expect(responses(socket)).toEqual([
    { type: ServerEvent.ERROR, payload: { code, message } },
  ]);
}

beforeEach(() => {
  jestApi.resetAllMocks();
  wss.removeAllListeners();
  wss.clients.clear();
  initWebSocket();
});

afterEach(() => {
  jestApi.restoreAllMocks();
});

describe('authentication', () => {
  it('registers a user and stores only the token hash', async () => {
    const socket = connect();

    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue(user);

    await request(socket, ClientEvent.USER_REGISTER, { username: ' Alice ' });

    expect(responses(socket)).toEqual([
      {
        type: ServerEvent.USER_REGISTERED,
        payload: { user, token: expect.stringMatching(/^[a-f0-9]{64}$/) },
      },
    ]);

    const [{ payload }] = responses(socket);

    expect(User.findOne).toHaveBeenCalledWith({
      where: { username: user.username },
    });

    expect(User.create).toHaveBeenCalledWith({
      username: user.username,
      sessionTokenHash: createHash('sha256')
        .update(payload.token)
        .digest('hex'),
    });
  });

  it('rejects a username that already exists', async () => {
    const socket = connect();

    User.findOne.mockResolvedValue(user);

    await request(socket, ClientEvent.USER_REGISTER, {
      username: user.username,
    });

    expectError(socket, 'USERNAME_TAKEN', 'Username is already taken');
    expect(User.create).not.toHaveBeenCalled();
  });

  it('rejects a username claimed during registration', async () => {
    const socket = connect();

    User.findOne.mockResolvedValue(null);

    User.create.mockRejectedValue(
      new UniqueConstraintError({ fields: { username: user.username } }),
    );

    await request(socket, ClientEvent.USER_REGISTER, {
      username: user.username,
    });

    expectError(socket, 'USERNAME_TAKEN', 'Username is already taken');
  });

  it('restores a session and grants room access', async () => {
    const socket = connect();

    User.findOne.mockResolvedValue(user);
    Room.findAll.mockResolvedValue([]);
    RoomMember.findAll.mockResolvedValue([]);

    await request(socket, ClientEvent.USER_RESUME, { token });
    await request(socket, ClientEvent.ROOM_LIST);

    expect(User.findOne).toHaveBeenCalledWith({
      where: {
        sessionTokenHash: createHash('sha256').update(token).digest('hex'),
      },
      attributes: ['id', 'username'],
    });

    expect(responses(socket)).toEqual([
      { type: ServerEvent.USER_RESUMED, payload: { user } },
      { type: ServerEvent.ROOM_LIST, payload: { rooms: [] } },
    ]);
  });

  it('rejects a token without a matching session', async () => {
    const socket = connect();

    User.findOne.mockResolvedValue(null);

    await request(socket, ClientEvent.USER_RESUME, { token });

    expectError(socket, 'INVALID_SESSION', 'Invalid session token');
  });

  it.each([
    ClientEvent.ROOM_LIST,
    ClientEvent.ROOM_CREATE,
    ClientEvent.ROOM_RENAME,
    ClientEvent.ROOM_DELETE,
    ClientEvent.ROOM_JOIN,
    ClientEvent.ROOM_LEAVE,
    ClientEvent.ROOM_HISTORY,
    ClientEvent.MESSAGE_SEND,
  ])('requires authentication for %s', async (type) => {
    const socket = connect();

    await request(socket, type, {
      roomId: room.id,
      name: 'Chat',
      text: 'Hello',
    });

    expectError(socket, 'UNAUTHORIZED', 'Authentication required');
  });
});

describe('rooms', () => {
  it('lists every room with membership specific to each user', async () => {
    const guestId = 2;
    const creator = connect(user.id);
    const guest = connect(guestId);
    const otherRoom = { id: 20, name: 'Games', creatorId: guestId };

    Room.findAll.mockResolvedValue([room, otherRoom]);

    RoomMember.findAll
      .mockResolvedValueOnce([{ userId: user.id, roomId: otherRoom.id }])
      .mockResolvedValueOnce([{ userId: guestId, roomId: room.id }]);

    await request(creator, ClientEvent.ROOM_LIST);
    await request(guest, ClientEvent.ROOM_LIST);

    expect(RoomMember.findAll.mock.calls).toEqual([
      [{ where: { userId: user.id } }],
      [{ where: { userId: guestId } }],
    ]);

    expect(responses(creator)).toEqual([
      {
        type: ServerEvent.ROOM_LIST,
        payload: {
          rooms: [
            { ...room, joined: false },
            { ...otherRoom, joined: true },
          ],
        },
      },
    ]);

    expect(responses(guest)).toEqual([
      {
        type: ServerEvent.ROOM_LIST,
        payload: {
          rooms: [
            { ...room, joined: true },
            { ...otherRoom, joined: false },
          ],
        },
      },
    ]);
  });

  it('creates the room and creator membership atomically', async () => {
    const socket = connect(user.id);
    const databaseTransaction = {};

    transaction.mockImplementation((work) => work(databaseTransaction));
    Room.create.mockResolvedValue(room);
    RoomMember.create.mockResolvedValue(membership);

    await request(socket, ClientEvent.ROOM_CREATE, { name: room.name });

    expect(Room.create).toHaveBeenCalledWith(
      { name: room.name, creatorId: user.id },
      { transaction: databaseTransaction },
    );

    expect(RoomMember.create).toHaveBeenCalledWith(membership, {
      transaction: databaseTransaction,
    });

    expect(responses(socket)).toEqual([
      {
        type: ServerEvent.ROOM_CREATED,
        payload: { room: { ...room, joined: true } },
      },
    ]);
  });

  it('allows the creator to rename a room', async () => {
    const socket = connect(user.id);

    Room.update.mockResolvedValue([1]);

    await request(socket, ClientEvent.ROOM_RENAME, {
      roomId: room.id,
      name: 'Renamed',
    });

    expect(Room.update).toHaveBeenCalledWith(
      { name: 'Renamed' },
      { where: { id: room.id, creatorId: user.id } },
    );

    expect(responses(socket)).toEqual([
      {
        type: ServerEvent.ROOM_RENAMED,
        payload: { roomId: room.id, name: 'Renamed' },
      },
    ]);
  });

  it('rejects a rename by a user who does not own the room', async () => {
    const socket = connect(2);

    Room.update.mockResolvedValue([0]);

    await request(socket, ClientEvent.ROOM_RENAME, {
      roomId: room.id,
      name: 'Renamed',
    });

    expect(Room.update).toHaveBeenCalledWith(
      { name: 'Renamed' },
      { where: { id: room.id, creatorId: 2 } },
    );

    expectError(
      socket,
      'ROOM_NOT_FOUND_OR_FORBIDDEN',
      'Room not found or access denied',
    );
  });

  it('broadcasts creator deletion to open authenticated clients', async () => {
    const creator = connect(user.id);
    const guest = connect(2);
    const closed = connect(3);
    const anonymous = connect();

    closed.readyState = 3;
    Room.destroy.mockResolvedValue(1);

    await request(creator, ClientEvent.ROOM_DELETE, { roomId: room.id });

    expect(Room.destroy).toHaveBeenCalledWith({
      where: { id: room.id, creatorId: user.id },
    });

    const broadcast = {
      type: ServerEvent.ROOM_DELETED,
      payload: { roomId: room.id },
    };

    expect(responses(creator)).toEqual([broadcast]);
    expect(responses(guest)).toEqual([broadcast]);
    expect(responses(closed)).toEqual([]);
    expect(responses(anonymous)).toEqual([]);
  });

  it('rejects deletion by a user who does not own the room', async () => {
    const socket = connect(2);

    Room.destroy.mockResolvedValue(0);

    await request(socket, ClientEvent.ROOM_DELETE, { roomId: room.id });

    expect(Room.destroy).toHaveBeenCalledWith({
      where: { id: room.id, creatorId: 2 },
    });
    expectError(socket, 'ROOM_NOT_FOUND_OR_FORBIDDEN', 'Room not deleted');
  });

  it('accepts a repeated join using the existing membership', async () => {
    const guestMembership = { userId: 2, roomId: room.id };
    const socket = connect(guestMembership.userId);

    Room.findByPk.mockResolvedValue(room);

    RoomMember.findOrCreate
      .mockResolvedValueOnce([guestMembership, true])
      .mockResolvedValueOnce([guestMembership, false]);

    await request(socket, ClientEvent.ROOM_JOIN, { roomId: room.id });
    await request(socket, ClientEvent.ROOM_JOIN, { roomId: room.id });

    expect(RoomMember.findOrCreate.mock.calls).toEqual([
      [{ where: guestMembership }],
      [{ where: guestMembership }],
    ]);
    expect(RoomMember.create).not.toHaveBeenCalled();

    expect(responses(socket)).toEqual([
      { type: ServerEvent.ROOM_JOINED, payload: { roomId: room.id } },
      { type: ServerEvent.ROOM_JOINED, payload: { roomId: room.id } },
    ]);
  });

  it('removes only the membership when leaving a room', async () => {
    const socket = connect(user.id);

    Room.findByPk.mockResolvedValue(room);
    RoomMember.destroy.mockResolvedValue(1);

    await request(socket, ClientEvent.ROOM_LEAVE, { roomId: room.id });

    expect(RoomMember.destroy).toHaveBeenCalledWith({ where: membership });
    expect(Room.destroy).not.toHaveBeenCalled();

    expect(responses(socket)).toEqual([
      { type: ServerEvent.ROOM_LEFT, payload: { roomId: room.id } },
    ]);
  });
});

describe('messages', () => {
  const createdAt = '2026-01-01T10:00:00.000Z';

  it('saves and broadcasts a message only to room members', async () => {
    const sender = connect(user.id);
    const member = connect(2);
    const nonMember = connect(3);
    const anonymous = connect();

    RoomMember.findOne.mockResolvedValue(membership);
    RoomMember.findAll.mockResolvedValue([{ userId: user.id }, { userId: 2 }]);
    User.findByPk.mockResolvedValue(user);

    Message.create.mockResolvedValue({
      ...membership,
      id: 5,
      createdAt,
      text: 'Hello',
    });

    await request(sender, ClientEvent.MESSAGE_SEND, {
      roomId: room.id,
      text: ' Hello ',
    });

    expect(Message.create).toHaveBeenCalledWith({
      ...membership,
      text: 'Hello',
    });

    expect(RoomMember.findAll).toHaveBeenCalledWith({
      where: { roomId: room.id },
      attributes: ['userId'],
    });

    const broadcast = {
      type: ServerEvent.MESSAGE_CREATED,
      payload: {
        roomId: room.id,
        message: {
          id: 5,
          userId: user.id,
          author: user.username,
          createdAt,
          text: 'Hello',
        },
      },
    };

    expect(responses(sender)).toEqual([broadcast]);
    expect(responses(member)).toEqual([broadcast]);
    expect(responses(nonMember)).toEqual([]);
    expect(responses(anonymous)).toEqual([]);
  });

  it('rejects messages from non-members', async () => {
    const nonMemberId = 3;
    const nonMember = connect(nonMemberId);
    const member = connect(user.id);

    RoomMember.findOne.mockResolvedValue(null);

    await request(nonMember, ClientEvent.MESSAGE_SEND, {
      roomId: room.id,
      text: 'Hello',
    });

    expectError(nonMember, 'NOT_ROOM_MEMBER', 'You are not a room member');

    expect(RoomMember.findOne).toHaveBeenCalledWith({
      where: { userId: nonMemberId, roomId: room.id },
    });
    expect(Message.create).not.toHaveBeenCalled();
    expect(responses(member)).toEqual([]);
  });

  it('returns history ordered by timestamp and then ID', async () => {
    const socket = connect(user.id);
    const first = {
      id: 9,
      userId: user.id,
      createdAt: '2026-01-01T09:00:00.000Z',
      text: 'First',
    };
    const second = {
      id: 5,
      userId: user.id,
      createdAt,
      text: 'Second',
    };
    const third = {
      id: 6,
      userId: user.id,
      createdAt,
      text: 'Third',
    };
    const messages = [first, second, third];

    RoomMember.findOne.mockResolvedValue(membership);

    Message.findAll.mockResolvedValue(
      messages.map((message) => ({ ...message, user })),
    );

    await request(socket, ClientEvent.ROOM_HISTORY, { roomId: room.id });

    expect(RoomMember.findOne).toHaveBeenCalledWith({ where: membership });

    expect(Message.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { roomId: room.id },
        order: [
          ['createdAt', 'ASC'],
          ['id', 'ASC'],
        ],
      }),
    );

    expect(responses(socket)).toEqual([
      {
        type: ServerEvent.ROOM_HISTORY,
        payload: {
          roomId: room.id,
          messages: messages.map((message) => ({
            ...message,
            author: user.username,
          })),
        },
      },
    ]);
  });

  it('returns an empty history as a successful response', async () => {
    const socket = connect(user.id);

    RoomMember.findOne.mockResolvedValue(membership);
    Message.findAll.mockResolvedValue([]);

    await request(socket, ClientEvent.ROOM_HISTORY, { roomId: room.id });

    expect(responses(socket)).toEqual([
      {
        type: ServerEvent.ROOM_HISTORY,
        payload: { roomId: room.id, messages: [] },
      },
    ]);
  });

  it('rejects history requests from non-members', async () => {
    const socket = connect(3);

    RoomMember.findOne.mockResolvedValue(null);

    await request(socket, ClientEvent.ROOM_HISTORY, { roomId: room.id });

    expectError(socket, 'NOT_ROOM_MEMBER', 'Not room member');
    expect(Message.findAll).not.toHaveBeenCalled();
  });
});

describe('error handling', () => {
  it('returns INVALID_JSON for malformed JSON', async () => {
    const socket = connect();

    await receive(socket, '{');

    expectError(socket, 'INVALID_JSON', 'Invalid JSON');
  });

  it('returns UNKNOWN_EVENT for an unrecognized event type', async () => {
    const socket = connect();

    await request(socket, 'room:unknown');

    expectError(socket, 'UNKNOWN_EVENT', 'Unknown event type');
  });

  it('returns the original code and message of an AppError', async () => {
    const socket = connect(user.id);

    await request(socket, ClientEvent.ROOM_HISTORY, { roomId: 0 });

    expectError(socket, 'INVALID_ROOM_ID', 'Invalid room ID');
    expect(Message.findAll).not.toHaveBeenCalled();
  });

  it('returns a generic error and permits an auth retry', async () => {
    const socket = connect();
    const failure = new Error('Database connection lost');
    const logError = jestApi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    User.findOne.mockRejectedValueOnce(failure).mockResolvedValueOnce(user);

    await request(socket, ClientEvent.USER_RESUME, { token });

    expectError(socket, 'INTERNAL_ERROR', 'Internal server error');
    expect(logError).toHaveBeenCalledWith(failure);

    await request(socket, ClientEvent.USER_RESUME, { token });

    expect(responses(socket)[1]).toEqual({
      type: ServerEvent.USER_RESUMED,
      payload: { user },
    });
  });
});
