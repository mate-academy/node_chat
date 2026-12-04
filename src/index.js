'use strict';

const express = require('express');
const cors = require('cors');
const { WebSocketServer } = require('ws');
const EventEmitter = require('node:events');
const roomRouter = require('./routes/room.route');
const messageRouter = require('./routes/message.route');

require('dotenv').config();

const PORT = process.env.PORT || 3005;
const app = express();

app.use(cors());
app.use(express.json());

app.use('/rooms', roomRouter);
app.use('/messages', messageRouter);

const server = app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server is running on http://localhost:${PORT}`);
});

const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  // eslint-disable-next-line no-console
  console.log('A new client connected');

  ws.on('message', (data) => {
    // eslint-disable-next-line no-console
    console.log(data.toString('utf-8'));
  });
});
