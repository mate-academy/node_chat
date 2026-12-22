import express from 'express';
import 'dotenv/config';
import { client } from './db.js';
import { initWebSocket } from './websocket/index.js';

const PORT = process.env.PORT || 3006;

await client.authenticate();

const app = express();

const server = app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
});

initWebSocket(server);
