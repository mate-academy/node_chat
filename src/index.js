'use strict';

const express = require('express');
const cors = require('cors');
const { WebSocketServer } = require('ws');
const EventEmitter = require('node:events');

require('dotenv').config();

const PORT = process.env.PORT || 3005;

const app = express();

app.use(cors());

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server is running on http://localhost:${PORT}`);
});
