'use strict';

const express = require('express');
const cors = require('cors');

const PORT = 5001;

const app = express();

app.use(cors());
app.use(express.json());

let nextRoomId = 2;
let nextMessageId = 1;

const rooms = new Map([[1, { id: 1, name: 'General', messages: [] }]]);
const users = [];
let clients = [];

const clean = (value, max = 200) => String(value || '').trim().slice(0, max);

const roomList = () => [...rooms.values()].map(({ id, name }) => ({ id, name }));

const emit = (event, data, roomId) => {
  clients.forEach((client) => {
    if (roomId && client.roomId !== roomId) {
      return;
    }

    client.res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  });
};


app.post('/users', (req, res) => {
    const name = clean(req.body.name, 30);


  if (!users.includes(name)) {
    users.push(name);
  }


  res.status(201).json({ name });
}) 

app.get('/rooms', (req, res) => {
  res.json(roomList());
});

app.post('/rooms', (req, res) => {
  const name = clean(req.body.name, 30);

  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }

  const room = { id: nextRoomId++, name, messages: [] };

  rooms.set(room.id, room);
  emit('rooms', roomList());

  res.status(201).json({ id: room.id, name: room.name });
});

app.patch('/rooms/:id', (req, res) => {
  const room = rooms.get(Number(req.params.id));
  const name = clean(req.body.name, 30);

  if (!room) {
    return res.sendStatus(404);
  }

  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }

  room.name = name;
  emit('rooms', roomList());

  res.json({ id: room.id, name: room.name });
});

app.delete('/rooms/:id', (req, res) => {
    const id = Number(req.params.id)

    if (id === 1) {
        return res.status(400).json({ error: 'Default room cannot be deleted' });
    }

    if (!rooms.delete(id)) {
        return res.sendStatus(404);
    }

  emit('rooms', roomList());
  emit('room-deleted', { id });

  res.sendStatus(204);
})

app.get('/messages', (req, res) => {
  const room = rooms.get(Number(req.query.roomId) || 1);

  if (!room) {
    return res.sendStatus(404);
  }

  res.json(room.messages);
});

app.post('/messages', (req, res) => {
  const room = rooms.get(Number(req.body.roomId) || 1);
  const text = clean(req.body.text);

  if (!room) {
    return res.sendStatus(404);
  }

  if (!text) {
    return res.status(400).json({ error: 'Text is required' });
  }

  const message = {
    id: nextMessageId++,
    author: clean(req.body.author, 30) || 'Anonymous',
    time: new Date().toISOString(),
    text,
  };

  room.messages.push(message);
  emit('message', message, room.id);

  res.status(201).json(message);
});

app.get('/events', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });

  res.write('\n');

  const client = { res, roomId: Number(req.query.roomId) || 1 };

  clients.push(client);

  req.on('close', () => {
    clients = clients.filter((item) => item !== client);
  });
});

app.listen(PORT, () => {
  console.log(`Server: http://127.0.0.1:${PORT}`);
});