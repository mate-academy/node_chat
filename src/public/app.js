/* eslint-env browser */

'use strict';

const USERNAME_KEY = 'chat.username';
const ROOM_KEY = 'chat.roomId';
const RECONNECT_DELAY = 1500;

const elements = {
  login: document.getElementById('login'),
  loginForm: document.getElementById('login-form'),
  loginName: document.getElementById('login-name'),
  chat: document.getElementById('chat'),
  currentUser: document.getElementById('current-user'),
  logout: document.getElementById('logout'),
  rooms: document.getElementById('rooms'),
  roomForm: document.getElementById('room-form'),
  roomTitle: document.getElementById('room-title'),
  status: document.getElementById('status'),
  messages: document.getElementById('messages'),
  messageForm: document.getElementById('message-form'),
  toast: document.getElementById('toast'),
};

const state = {
  username: localStorage.getItem(USERNAME_KEY),
  roomId: localStorage.getItem(ROOM_KEY),
  rooms: [],
  editingRoomId: null,
  socket: null,
};

let toastTimer = null;

const showError = (text) => {
  elements.toast.textContent = text;
  elements.toast.hidden = false;
  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    elements.toast.hidden = true;
  }, 3000);
};

const formatTime = (iso) => {
  const date = new Date(iso);
  const time = date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (date.toDateString() === new Date().toDateString()) {
    return time;
  }

  return `${date.toLocaleDateString()} ${time}`;
};

const send = (payload) => {
  const { socket } = state;

  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(payload));
  }
};

const request = async (url, options = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));

    throw new Error(body.message || 'Request failed');
  }

  return response.status === 204 ? null : response.json();
};

const renderMessage = (message) => {
  const item = document.createElement('li');
  const meta = document.createElement('div');
  const author = document.createElement('span');
  const time = document.createElement('time');
  const text = document.createElement('p');

  item.className = 'message';

  if (message.author === state.username) {
    item.classList.add('message--own');
  }

  meta.className = 'message__meta';
  author.className = 'message__author';
  author.textContent = message.author;
  time.className = 'message__time';
  time.dateTime = message.time;
  time.textContent = formatTime(message.time);
  text.className = 'message__text';
  text.textContent = message.text;

  meta.append(author, time);
  item.append(meta, text);

  return item;
};

const scrollToBottom = () => {
  elements.messages.scrollTop = elements.messages.scrollHeight;
};

const renderMessages = (messages) => {
  elements.messages.replaceChildren(...messages.map(renderMessage));

  if (messages.length === 0) {
    const empty = document.createElement('li');

    empty.className = 'messages__empty';
    empty.textContent = 'No messages yet. Say hi!';
    elements.messages.append(empty);
  }

  scrollToBottom();
};

const appendMessage = (message) => {
  const empty = elements.messages.querySelector('.messages__empty');

  if (empty) {
    empty.remove();
  }

  elements.messages.append(renderMessage(message));
  scrollToBottom();
};

const createRoomButton = (label, onClick) => {
  const button = document.createElement('button');

  button.type = 'button';
  button.className = 'link-button';
  button.textContent = label;
  button.addEventListener('click', onClick);

  return button;
};

const renameRoom = async (room, newName) => {
  state.editingRoomId = null;

  if (newName === room.name) {
    renderRooms();

    return;
  }

  try {
    await request(`/api/rooms/${room.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ name: newName }),
    });
  } catch (error) {
    showError(error.message);
    renderRooms();
  }
};

const deleteRoom = async (room) => {
  // eslint-disable-next-line no-alert
  if (!window.confirm(`Delete room "${room.name}" with all its messages?`)) {
    return;
  }

  try {
    await request(`/api/rooms/${room.id}`, { method: 'DELETE' });
  } catch (error) {
    showError(error.message);
  }
};

const renderRenameForm = (room) => {
  const form = document.createElement('form');
  const input = document.createElement('input');
  const save = document.createElement('button');

  form.className = 'rooms__rename';
  input.className = 'field__input';
  input.value = room.name;
  input.maxLength = 40;
  input.required = true;
  save.className = 'button';
  save.type = 'submit';
  save.textContent = 'Save';

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    renameRoom(room, input.value.trim());
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      state.editingRoomId = null;
      renderRooms();
    }
  });

  form.append(input, save);
  setTimeout(() => input.focus());

  return form;
};

function renderRooms() {
  const items = state.rooms.map((room) => {
    const item = document.createElement('li');

    item.className = 'rooms__item';

    if (room.id === state.roomId) {
      item.classList.add('rooms__item--active');
    }

    if (room.id === state.editingRoomId) {
      item.append(renderRenameForm(room));

      return item;
    }

    const join = document.createElement('button');
    const actions = document.createElement('div');

    join.type = 'button';
    join.className = 'rooms__name';
    join.textContent = room.name;
    join.addEventListener('click', () => joinRoom(room.id));

    actions.className = 'rooms__actions';

    actions.append(
      createRoomButton('Rename', () => {
        state.editingRoomId = room.id;
        renderRooms();
      }),
      createRoomButton('Delete', () => deleteRoom(room)),
    );

    item.append(join, actions);

    return item;
  });

  elements.rooms.replaceChildren(...items);
}

function joinRoom(roomId) {
  const room = state.rooms.find(({ id }) => id === roomId);

  state.roomId = room ? room.id : null;
  elements.roomTitle.textContent = room ? room.name : 'No rooms yet';
  elements.messageForm.hidden = !room;
  renderRooms();

  if (!room) {
    localStorage.removeItem(ROOM_KEY);
    elements.messages.replaceChildren();

    return;
  }

  localStorage.setItem(ROOM_KEY, room.id);
  send({ type: 'join', roomId: room.id, username: state.username });
}

const handleRooms = (rooms) => {
  const isFirstLoad = state.rooms.length === 0;
  const current = rooms.find(({ id }) => id === state.roomId);

  state.rooms = rooms;

  if (!current) {
    joinRoom(rooms.length > 0 ? rooms[0].id : null);

    return;
  }

  elements.roomTitle.textContent = current.name;

  if (isFirstLoad) {
    joinRoom(current.id);

    return;
  }

  renderRooms();
};

const handlers = {
  rooms: ({ rooms }) => handleRooms(rooms),
  history: ({ roomId, messages }) => {
    if (roomId === state.roomId) {
      renderMessages(messages);
    }
  },
  message: ({ message }) => {
    if (message.roomId === state.roomId) {
      appendMessage(message);
    }
  },
  roomDeleted: ({ roomId }) => {
    if (roomId === state.roomId) {
      state.roomId = null;
      showError('This room was deleted');
    }
  },
  error: ({ message }) => showError(message),
};

const connect = () => {
  const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
  const socket = new WebSocket(`${protocol}://${window.location.host}`);

  state.socket = socket;

  socket.addEventListener('open', () => {
    elements.status.textContent = '';
    state.rooms = [];
  });

  socket.addEventListener('message', (e) => {
    const payload = JSON.parse(e.data);
    const handler = handlers[payload.type];

    if (handler) {
      handler(payload);
    }
  });

  socket.addEventListener('close', () => {
    if (state.socket !== socket) {
      return;
    }

    elements.status.textContent = 'Reconnecting…';
    setTimeout(connect, RECONNECT_DELAY);
  });
};

const disconnect = () => {
  const { socket } = state;

  state.socket = null;

  if (socket) {
    socket.close();
  }
};

const showChat = () => {
  elements.login.hidden = true;
  elements.chat.hidden = false;
  elements.currentUser.textContent = state.username;
  connect();
};

const showLogin = () => {
  elements.chat.hidden = true;
  elements.login.hidden = false;
  elements.loginName.focus();
};

elements.loginForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const username = elements.loginName.value.trim();

  if (!username) {
    return;
  }

  state.username = username;
  localStorage.setItem(USERNAME_KEY, username);
  showChat();
});

elements.logout.addEventListener('click', () => {
  disconnect();
  localStorage.removeItem(USERNAME_KEY);
  state.username = null;
  state.rooms = [];
  elements.loginName.value = '';
  showLogin();
});

elements.roomForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const input = elements.roomForm.elements.name;
  const roomName = input.value.trim();

  if (!roomName) {
    return;
  }

  try {
    const room = await request('/api/rooms', {
      method: 'POST',
      body: JSON.stringify({ name: roomName }),
    });

    input.value = '';

    if (!state.rooms.some(({ id }) => id === room.id)) {
      state.rooms = [...state.rooms, room];
    }

    joinRoom(room.id);
  } catch (error) {
    showError(error.message);
  }
});

elements.messageForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const input = elements.messageForm.elements.text;
  const text = input.value.trim();

  if (!text) {
    return;
  }

  send({ type: 'message', text });
  input.value = '';
});

if (state.username) {
  showChat();
} else {
  showLogin();
}
