'use strict';
/* global io, localStorage */

const socket = io();

const usernameInput = document.querySelector('#username');
const usernameButton = document.querySelector('#username-button');

const roomsList = document.querySelector('#rooms-list');
const roomNameInput = document.querySelector('#room-name');
const createRoomButton = document.querySelector('#create-room-button');

const currentRoomName = document.querySelector('#current-room-name');
const messagesList = document.querySelector('#messages-list');
const messageInput = document.querySelector('#message-input');
const sendMessageButton = document.querySelector('#send-message-button');

let username = localStorage.getItem('username');
let currentRoomId = null;

if (username) {
  usernameInput.value = username;
}

usernameButton.addEventListener('click', () => {
  const newUsername = usernameInput.value.trim();

  if (!newUsername) {
    return;
  }

  username = newUsername;

  localStorage.setItem('username', username);

  socket.emit('set-username', username);
  // eslint-disable-next-line no-console
  console.log('Username saved:', username);
});

socket.on('connect', () => {
  // eslint-disable-next-line no-console
  console.log('Connected to server:', socket.id);

  if (username) {
    socket.emit('set-username', username);
  }
});

socket.on('rooms-list', (rooms) => {
  roomsList.innerHTML = '';

  rooms.forEach((room) => {
    const li = document.createElement('li');

    li.textContent = room.name;

    li.addEventListener('click', () => {
      socket.emit('join-room', room.id);
    });

    roomsList.append(li);
  });
});

socket.on('room-joined', (room) => {
  currentRoomId = room.id;

  currentRoomName.textContent = room.name;

  messagesList.innerHTML = '';

  room.messages.forEach((message) => {
    const li = document.createElement('li');

    li.textContent = `${message.username}: ${message.text}`;

    messagesList.append(li);
  });
});

socket.on('new-message', (message) => {
  const li = document.createElement('li');

  li.textContent = `${message.username}: ${message.text}`;

  messagesList.append(li);
});

createRoomButton.addEventListener('click', () => {
  const roomName = roomNameInput.value.trim();

  if (!roomName) {
    return;
  }

  socket.emit('create-room', roomName);

  roomNameInput.value = '';
});

sendMessageButton.addEventListener('click', () => {
  const text = messageInput.value.trim();

  if (!text || !currentRoomId) {
    return;
  }

  socket.emit('send-message', text);

  messageInput.value = '';
});
