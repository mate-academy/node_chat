'use strict';

const express = require('express');
const cors = require('cors');
const { WebSocketServer } = require('ws');
const userRouter = require('./routes/user.route');
const roomRouter = require('./routes/room.route');
const messageRouter = require('./routes/message.route');
const emitter = require('./emitter');

require('dotenv').config();

const PORT = process.env.PORT || 3005;
const app = express();

app.use(cors());
app.use(express.json());

app.use('/users', userRouter);
app.use('/rooms', roomRouter);
app.use('/messages', messageRouter);

const server = app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server is running on http://localhost:${PORT}`);
});

const wss = new WebSocketServer({ server });

wss.on('connection', (client) => {
  // eslint-disable-next-line no-console
  console.log('A new client connected');

  client.on('message', (message) => {
    try {
      const { roomId } = JSON.parse(message);

      client.roomId = roomId;
    } catch {
      client.send(JSON.stringify({ error: 'Invalid message format' }));
    }
  });
});

emitter.on('newMessage', (message) => {
  for (const client of wss.clients) {
    if (client.roomId === message.roomId) {
      client.send(JSON.stringify(message));
    }
  }
});
