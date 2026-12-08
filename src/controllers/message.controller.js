'use strict';

const serviceMessage = require('../services/message.service');
const serviceRoom = require('../services/room.service');
const emitter = require('../emitter');

const getMessages = (req, res) => {
  const { roomId } = req.params;

  const room = serviceRoom.findById(roomId);

  if (!room) {
    res.status(404).send({ message: 'Room not found' });

    return;
  }

  const messages = serviceMessage.getRoomIdMessages(roomId);

  res.send(messages);
};

const createMessage = (req, res) => {
  const { roomId } = req.params;
  const { author, text } = req.body;

  const normalizeAuthor = author?.trim();
  const normalizeText = text?.trim();

  if (!normalizeText) {
    res.status(400).send({ message: 'Please type your message' });

    return;
  }

  if (!normalizeAuthor) {
    res.status(400).send({ message: 'Author is required' });

    return;
  }

  const room = serviceRoom.findById(roomId);

  if (!room) {
    res.status(404).send({ message: 'Room not found' });

    return;
  }

  const newMessage = serviceMessage.create(
    normalizeAuthor,
    normalizeText,
    roomId,
  );

  emitter.emit('newMessage', newMessage);

  res.status(201).send(newMessage);
};

module.exports = {
  getMessages,
  createMessage,
};
