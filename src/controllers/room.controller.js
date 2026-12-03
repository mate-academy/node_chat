'use strict';

const serviceRoom = require('../services/room.service');

const getRooms = (req, res) => {
  const rooms = serviceRoom.getAll();

  res.send(rooms);
};

const createRoom = (req, res) => {
  const { name } = req.body;

  if (!name || !name.trim()) {
    res.status(400).send({ message: 'Room name is required' });

    return;
  }

  const room = serviceRoom.findByRoomName(name);

  if (room) {
    res.status(409).send({ message: 'Room already exist' });

    return;
  }

  const newRoom = serviceRoom.create(name);

  res.status(201).send(newRoom);
};

const changeRoomName = (req, res) => {
  const { name } = req.body;
  const { id } = req.params;

  if (!name || !name.trim()) {
    res.status(400).send({ message: 'Room name is required' });

    return;
  }

  const roomId = serviceRoom.findById(id);

  if (!roomId) {
    res.status(404).send({ message: 'Room not found' });

    return;
  }

  const duplicateRoom = serviceRoom.findByRoomName(name);

  if (duplicateRoom) {
    res.status(409).send({ message: 'Room already exist' });

    return;
  }

  const updatedRoom = serviceRoom.rename(name, id);

  res.send(updatedRoom);
};

module.exports = {
  getRooms,
  createRoom,
  changeRoomName,
};
