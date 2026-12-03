'use strict';

const serviceMessage = require('../services/message.service');
const serviceRoom = require('../services/room.service');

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

module.exports = {
  getMessages,
};
