'use strict';

function createMessage(username, text) {
  const trimmedText = text.trim();

  if (!username || !trimmedText) {
    return null;
  }

  return {
    id: Date.now().toString(),
    username,
    text: trimmedText,
    createdAt: new Date().toISOString(),
  };
}

module.exports = {
  createMessage,
};
