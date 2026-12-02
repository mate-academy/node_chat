'use strict';

/* global io, localStorage */

const socket = io();

const usernameInput = document.querySelector('#username');
const usernameButton = document.querySelector('#username-button');

const roomsList = document.querySelector('#rooms-list');
const roomNameInput = document.querySelector('#room-name');
const createRoomButton = document.querySelector('#create-room-button');

const renameRoomNameInput = document.querySelector('#rename-room-name');
const renameRoomButton = document.querySelector('#rename-room-button');
const deleteRoomButton = document.querySelector('#delete-room-button');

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

  if (currentRoomId) {
    const currentRoom = rooms.find((room) => room.id === currentRoomId);

    if (!currentRoom) {
      currentRoomId = null;
      currentRoomName.textContent = 'Select a room';
      messagesList.innerHTML = '';
    } else {
      currentRoomName.textContent = currentRoom.name;
    }
  }
});

socket.on('room-joined', (room) => {
  currentRoomId = room.id;

  currentRoomName.textContent = room.name;

  messagesList.innerHTML = '';

  room.messages.forEach((message) => {
    displayMessage(message);
  });
});

socket.on('new-message', (message) => {
  displayMessage(message);
});

function displayMessage(message) {
  const li = document.createElement('li');
  const timestamp = new Date(message.createdAt).toLocaleString();

  li.textContent = `${message.username} (${timestamp}): ${message.text}`;

  messagesList.append(li);
}

createRoomButton.addEventListener('click', () => {
  const roomName = roomNameInput.value.trim();

  if (!roomName) {
    return;
  }

  socket.emit('create-room', roomName);

  roomNameInput.value = '';
});

renameRoomButton.addEventListener('click', () => {
  const newName = renameRoomNameInput.value.trim();

  if (!currentRoomId || !newName) {
    return;
  }

  socket.emit('rename-room', {
    roomId: currentRoomId,
    newName,
  });

  renameRoomNameInput.value = '';
});

deleteRoomButton.addEventListener('click', () => {
  if (!currentRoomId || currentRoomId === 'general') {
    return;
  }

  socket.emit('delete-room', currentRoomId);
});

sendMessageButton.addEventListener('click', () => {
  const text = messageInput.value.trim();

  if (!text || !currentRoomId) {
    return;
  }

  socket.emit('send-message', text);

  messageInput.value = '';
});
