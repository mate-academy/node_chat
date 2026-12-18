'use strict';

const LIMITS = {
  username: 30,
  roomName: 50,
  message: 1000,
};

function readText(value, maxLength) {
  if (typeof value !== 'string') {
    return null;
  }

  const text = value.trim();

  if (!text || text.length > maxLength) {
    return null;
  }

  return text;
}

module.exports = { LIMITS, readText };
