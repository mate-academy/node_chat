export const ClientEvent = Object.freeze({
  USER_REGISTER: 'user:register',
  USER_RESUME: 'user:resume',

  ROOM_LIST: 'room:list',
  ROOM_CREATE: 'room:create',
  ROOM_RENAME: 'room:rename',
  ROOM_DELETE: 'room:delete',
  ROOM_JOIN: 'room:join',
  ROOM_LEAVE: 'room:leave',
  ROOM_HISTORY: 'room:history',

  MESSAGE_SEND: 'message:send',
});

export const ServerEvent = Object.freeze({
  USER_REGISTERED: 'user:registered',
  USER_RESUMED: 'user:resumed',

  ROOM_LIST: 'room:list',
  ROOM_CREATED: 'room:created',
  ROOM_RENAMED: 'room:renamed',
  ROOM_DELETED: 'room:deleted',
  ROOM_JOINED: 'room:joined',
  ROOM_LEFT: 'room:left',
  ROOM_HISTORY: 'room:history',

  MESSAGE_CREATED: 'message:created',

  ERROR: 'error',
});
