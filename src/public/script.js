/* global io, localStorage, prompt, confirm */
'use strict';

const socket = io();

const login = document.getElementById('login');
const chat = document.getElementById('chat');

const loginForm = document.getElementById('login-form');
const usernameInput = document.getElementById('username');
const currentUser = document.getElementById('current-user');

const roomsList = document.getElementById('rooms');
const roomTitle = document.getElementById('room-title');
const messages = document.getElementById('messages');

const messageForm = document.getElementById('message-form');
const messageInput = document.getElementById('message-input');

const createRoom = document.getElementById('create-room');
const renameRoom = document.getElementById('rename-room');
const deleteRoom = document.getElementById('delete-room');

let currentRoomId = null;
let rooms = [];

socket.on('connect', () => {
  const savedUsername = localStorage.getItem('username');

  if (savedUsername) {
    socket.emit('setUsername', savedUsername);
  }
});

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const username = usernameInput.value.trim();

  if (username) {
    socket.emit('setUsername', username);
  }
});

socket.on('usernameSaved', (username) => {
  localStorage.setItem('username', username);

  currentUser.textContent = `User: ${username}`;

  login.hidden = true;
  chat.hidden = false;
});

function renderRooms() {
  roomsList.replaceChildren();

  rooms.forEach((room) => {
    const item = document.createElement('li');
    const button = document.createElement('button');

    button.textContent = room.name;

    if (room.id === currentRoomId) {
      button.classList.add('active');
      roomTitle.textContent = room.name;
    }

    button.addEventListener('click', () => {
      socket.emit('joinRoom', room.id);
    });

    item.append(button);
    roomsList.append(item);
  });
}

socket.on('rooms', (roomList) => {
  rooms = roomList;

  renderRooms();
});

function renderMessage(message) {
  const item = document.createElement('div');
  const info = document.createElement('div');
  const text = document.createElement('p');

  const time = new Date(message.time).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  item.className = 'message';
  info.className = 'message-info';

  info.textContent = `${message.author} • ${time}`;
  text.textContent = message.text;

  item.append(info, text);
  messages.append(item);

  messages.scrollTop = messages.scrollHeight;
}

socket.on('roomJoined', (room) => {
  currentRoomId = room.id;

  roomTitle.textContent = room.name;
  messages.replaceChildren();

  deleteRoom.disabled = room.id === 'general';

  room.messages.forEach(renderMessage);

  renderRooms();
});

socket.on('message', renderMessage);

messageForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = messageInput.value.trim();

  if (!text) {
    return;
  }

  socket.emit('sendMessage', text);

  messageInput.value = '';
});

createRoom.addEventListener('click', () => {
  const name = prompt('Enter room name:');

  if (name && name.trim()) {
    socket.emit('createRoom', name);
  }
});

renameRoom.addEventListener('click', () => {
  const name = prompt('Enter new room name:');

  if (name && name.trim()) {
    socket.emit('renameRoom', {
      roomId: currentRoomId,
      name,
    });
  }
});

deleteRoom.addEventListener('click', () => {
  if (confirm('Delete this room?')) {
    socket.emit('deleteRoom', currentRoomId);
  }
});
