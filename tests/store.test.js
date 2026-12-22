'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { createStore } = require('../src/store');

describe('store', () => {
  let dir;
  let filePath;

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-'));
    filePath = path.join(dir, 'data', 'chat.json');
  });

  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('should keep rooms and messages after restart', async () => {
    const store = createStore({ filePath });
    const room = store.createRoom('Saved');

    store.addMessage({ roomId: room.id, author: 'Ann', text: 'Hi' });
    await store.flush();

    const restored = createStore({ filePath });

    expect(restored.getRoom(room.id).name).toBe('Saved');
    expect(restored.getMessages(room.id)).toHaveLength(1);
  });
});
