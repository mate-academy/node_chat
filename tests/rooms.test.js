'use strict';

const request = require('supertest');
const { createServer } = require('../src/createServer');
const { createStore, DEFAULT_ROOM } = require('../src/store');

describe('rooms api', () => {
  let server;
  let store;

  beforeEach(() => {
    store = createStore();
    server = createServer({ store });
  });

  it('should have a default room', async () => {
    const response = await request(server).get('/api/rooms');

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].name).toBe(DEFAULT_ROOM);
  });

  it('should create a room', async () => {
    const response = await request(server)
      .post('/api/rooms')
      .send({ name: '  Frontend  ' });

    expect(response.status).toBe(201);
    expect(response.body.name).toBe('Frontend');
    expect(store.getRoom(response.body.id)).not.toBeNull();
  });

  it('should not create a room with an empty name', async () => {
    const response = await request(server)
      .post('/api/rooms')
      .send({ name: '   ' });

    expect(response.status).toBe(400);
    expect(store.getRooms()).toHaveLength(1);
  });

  it('should not create a room with a too long name', async () => {
    const response = await request(server)
      .post('/api/rooms')
      .send({ name: 'a'.repeat(41) });

    expect(response.status).toBe(400);
  });

  it('should rename a room', async () => {
    const room = store.createRoom('Old');

    const response = await request(server)
      .patch(`/api/rooms/${room.id}`)
      .send({ name: 'New' });

    expect(response.status).toBe(200);
    expect(response.body.name).toBe('New');
    expect(store.getRoom(room.id).name).toBe('New');
  });

  it('should return 404 when renaming a missing room', async () => {
    const response = await request(server)
      .patch('/api/rooms/missing')
      .send({ name: 'New' });

    expect(response.status).toBe(404);
  });

  it('should delete a room with its messages', async () => {
    const room = store.createRoom('Temp');

    store.addMessage({ roomId: room.id, author: 'Ann', text: 'Hi' });

    const response = await request(server).delete(`/api/rooms/${room.id}`);

    expect(response.status).toBe(204);
    expect(store.getRoom(room.id)).toBeNull();
    expect(store.getMessages(room.id)).toHaveLength(0);
  });

  it('should return 404 when deleting a missing room', async () => {
    const response = await request(server).delete('/api/rooms/missing');

    expect(response.status).toBe(404);
  });

  it('should return room messages', async () => {
    const [room] = store.getRooms();

    store.addMessage({ roomId: room.id, author: 'Ann', text: 'Hi' });

    const response = await request(server).get(
      `/api/rooms/${room.id}/messages`,
    );

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0]).toMatchObject({ author: 'Ann', text: 'Hi' });
  });

  it('should respond with 400 for invalid json', async () => {
    const response = await request(server)
      .post('/api/rooms')
      .set('Content-Type', 'application/json')
      .send('{"name":');

    expect(response.status).toBe(400);
  });
});
