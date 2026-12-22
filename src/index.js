/* eslint-disable no-console */

'use strict';

const { PORT, DATA_FILE } = require('./config');
const { createStore } = require('./store');
const { createServer } = require('./createServer');

const store = createStore({ filePath: DATA_FILE });

createServer({ store }).listen(PORT, () => {
  console.log(`Chat is running on http://localhost:${PORT}`);
});
