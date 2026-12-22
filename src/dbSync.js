import 'dotenv/config';
import { client } from './db.js';
import './models/index.js';

try {
  await client.authenticate();
  await client.sync();
} finally {
  await client.close();
}
