'use strict';

const express = require('express');
const { createServer } = require('node:http');
const path = require('node:path');
const { Server } = require('socket.io');
const setupSocket = require('./socket');

const app = express();
const server = createServer(app);
const io = new Server(server);

const {
  createRoom,
  renameRoom,
  deleteRoom,
  getRooms,
  getRoom,
} = require('./rooms');

app.use(express.static(path.join(__dirname, 'public')));

const users = new Map();

setupSocket(io, users, {
  createRoom,
  renameRoom,
  deleteRoom,
  getRooms,
  getRoom,
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server is running on port ${PORT}`);
});
