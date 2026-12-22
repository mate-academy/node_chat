'use strict';

const WebSocket = require('ws');
const request = require('supertest');
const { createServer } = require('../src/createServer');
const { createStore } = require('../src/store');

const connect = (port) => {
  const socket = new WebSocket(`ws://localhost:${port}`);
  const queue = [];
  const waiting = [];

  socket.on('message', (raw) => {
    const payload = JSON.parse(raw.toString());
    const index = waiting.findIndex(({ type }) => type === payload.type);

    if (index === -1) {
      queue.push(payload);

      return;
    }

    waiting.splice(index, 1)[0].resolve(payload);
  });

  socket.next = (type) => {
    const index = queue.findIndex((payload) => payload.type === type);

    if (index !== -1) {
      return Promise.resolve(queue.splice(index, 1)[0]);
    }

    return new Promise((resolve) => waiting.push({ type, resolve }));
  };

  socket.sendJson = (payload) => socket.send(JSON.stringify(payload));

  return new Promise((resolve, reject) => {
    socket.on('open', () => resolve(socket));
    socket.on('error', reject);
  });
};

describe('chat socket', () => {
  let server;
  let store;
  let port;
  let sockets;

  const open = async () => {
    const socket = await connect(port);

    sockets.push(socket);

    return socket;
  };

  beforeEach((done) => {
    store = createStore();
    server = createServer({ store });
    sockets = [];

    server.listen(0, () => {
      port = server.address().port;
      done();
    });
  });

  afterEach((done) => {
    sockets.forEach((socket) => socket.close());
    server.close(done);
  });

  it('should send rooms on connect', async () => {
    const socket = await open();
    const { rooms } = await socket.next('rooms');

    expect(rooms).toEqual(store.getRooms());
  });

  it('should send a message with author and time to the room', async () => {
    const [room] = store.getRooms();
    const ann = await open();
    const bob = await open();

    ann.sendJson({ type: 'join', roomId: room.id, username: 'Ann' });
    bob.sendJson({ type: 'join', roomId: room.id, username: 'Bob' });
    await ann.next('history');
    await bob.next('history');

    ann.sendJson({ type: 'message', text: 'Hello' });

    const { message } = await bob.next('message');

    expect(message).toMatchObject({
      roomId: room.id,
      author: 'Ann',
      text: 'Hello',
    });
    expect(Number.isNaN(Date.parse(message.time))).toBe(false);
  });

  it('should show previous messages to a new user', async () => {
    const [room] = store.getRooms();

    store.addMessage({ roomId: room.id, author: 'Ann', text: 'First' });
    store.addMessage({ roomId: room.id, author: 'Ann', text: 'Second' });

    const socket = await open();

    socket.sendJson({ type: 'join', roomId: room.id, username: 'Bob' });

    const { messages } = await socket.next('history');

    expect(messages.map(({ text }) => text)).toEqual(['First', 'Second']);
  });

  it('should not deliver messages to other rooms', async () => {
    const [general] = store.getRooms();
    const other = store.createRoom('Other');
    const ann = await open();
    const bob = await open();

    ann.sendJson({ type: 'join', roomId: general.id, username: 'Ann' });
    bob.sendJson({ type: 'join', roomId: other.id, username: 'Bob' });
    await ann.next('history');
    await bob.next('history');

    ann.sendJson({ type: 'message', text: 'Only for general' });
    await ann.next('message');

    bob.sendJson({ type: 'message', text: 'Only for other' });

    const { message } = await bob.next('message');

    expect(message.text).toBe('Only for other');
  });

  it('should not allow sending a message before joining', async () => {
    const socket = await open();

    socket.sendJson({ type: 'message', text: 'Hello' });

    const { message } = await socket.next('error');

    expect(message).toBe('Join a room first');
  });

  it('should not join without a username', async () => {
    const [room] = store.getRooms();
    const socket = await open();

    socket.sendJson({ type: 'join', roomId: room.id, username: ' ' });

    const { message } = await socket.next('error');

    expect(message).toBe('Enter a valid username');
  });

  it('should notify clients about room changes', async () => {
    const socket = await open();

    await socket.next('rooms');

    const { body: room } = await request(server)
      .post('/api/rooms')
      .send({ name: 'News' });
    const created = await socket.next('rooms');

    expect(created.rooms.map(({ name }) => name)).toContain('News');

    await request(server).delete(`/api/rooms/${room.id}`);

    const deleted = await socket.next('roomDeleted');

    expect(deleted.roomId).toBe(room.id);
  });
});
