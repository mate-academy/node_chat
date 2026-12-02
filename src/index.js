'use strict';

const express = require('express');
const cors = require('cors');
const { WebSocketServer } = require('ws');
const EventEmitter = require('node:events');
const { randomUUID } = require('node:crypto');
const roomRouter = require('./routes/room.route');

require('dotenv').config();

const PORT = process.env.PORT || 3005;
const app = express();

app.use(cors());
app.use(express.json());

app.use('/rooms', roomRouter);

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server is running on http://localhost:${PORT}`);
});
