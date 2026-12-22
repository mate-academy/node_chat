'use strict';

const http = require('http');
const path = require('path');
const express = require('express');
const { createStore } = require('./store');
const { createChatSocket } = require('./socket');
const { createRoomsRouter } = require('./routes/rooms.router');

const createServer = ({ store = createStore() } = {}) => {
  const app = express();
  const server = http.createServer(app);
  const chat = createChatSocket({ server, store });

  app.disable('x-powered-by');
  app.use(express.static(path.join(__dirname, 'public')));
  app.use(express.json());

  app.use('/api/rooms', createRoomsRouter({ store, chat }));

  app.use((req, res) => {
    res.status(404).send({ message: 'Not found' });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
      res.status(400).send({ message: 'Invalid JSON' });

      return;
    }

    // eslint-disable-next-line no-console
    console.error(error);
    res.status(500).send({ message: 'Something went wrong' });
  });

  return server;
};

module.exports = {
  createServer,
};
