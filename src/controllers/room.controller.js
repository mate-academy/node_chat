'use strict';

const serviceRoom = require('../services/room.service');
const serviceMessage = require('../services/message.service');

const getRooms = (req, res) => {
  const rooms = serviceRoom.getAll();

  res.send(rooms);
};

const createRoom = (req, res) => {
  const { name } = req.body;
  const normalizeName = name?.trim();

  if (!normalizeName) {
    res.status(400).send({ message: 'Room name is required' });

    return;
  }

  const room = serviceRoom.findByName(normalizeName);

  if (room) {
    res.status(409).send({ message: 'Room already exists' });

    return;
  }

  const newRoom = serviceRoom.create(normalizeName);

  res.status(201).send(newRoom);
};

const changeRoomName = (req, res) => {
  const { name } = req.body;
  const { id } = req.params;
  const normalizeName = name?.trim();

  if (!normalizeName) {
    res.status(400).send({ message: 'Room name is required' });

    return;
  }

  const room = serviceRoom.findById(id);

  if (!room) {
    res.status(404).send({ message: 'Room not found' });

    return;
  }

  const duplicateRoom = serviceRoom.findByName(normalizeName);

  if (duplicateRoom && duplicateRoom.id !== room.id) {
    res.status(409).send({ message: 'Room already exists' });

    return;
  }

  const updatedRoom = serviceRoom.rename(normalizeName, id);

  res.send(updatedRoom);
};

const deleteRoom = (req, res) => {
  const { id } = req.params;

  const room = serviceRoom.findById(id);

  if (!room) {
    res.status(404).send({ message: 'Room not found' });

    return;
  }

  serviceRoom.remove(id);
  serviceMessage.remove(id);

  res.sendStatus(204);
};

module.exports = {
  getRooms,
  createRoom,
  changeRoomName,
  deleteRoom,
};
