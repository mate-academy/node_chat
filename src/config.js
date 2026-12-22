'use strict';

const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const DATA_FILE =
  process.env.DATA_FILE || path.join(__dirname, '..', 'data', 'chat.json');

module.exports = {
  PORT,
  DATA_FILE,
};
