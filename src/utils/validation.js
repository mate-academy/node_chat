'use strict';

const ROOM_NAME_MAX = 40;
const USERNAME_MAX = 30;
const MESSAGE_MAX = 1000;

const normalizeText = (value, maxLength) => {
  if (typeof value !== 'string') {
    return null;
  }

  const text = value.trim();

  if (!text || text.length > maxLength) {
    return null;
  }

  return text;
};

module.exports = {
  ROOM_NAME_MAX,
  USERNAME_MAX,
  MESSAGE_MAX,
  normalizeText,
};
