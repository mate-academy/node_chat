# Chat (with Node.js) 
Implement a chat application (both client and server)

- You type a username and send it to the server
- It is now username (save it in localStorage)
- All the messages should have an author, time and text
- Implement an ability to create rooms (create / rename / join / delete)
- New user should see all prev messages in the room

**Read [the guideline](https://github.com/mate-academy/js_task-guideline/blob/master/README.md) before start**

## How to run

1. `npm install`
2. `npm start` and open http://localhost:3000 (set `PORT` to use another port)
3. `npm test` runs lint and tests

Rooms and messages are saved to `data/chat.json` (set `DATA_FILE` to change the path).
