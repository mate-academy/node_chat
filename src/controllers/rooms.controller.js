'use strict';

const { ROOM_NAME_MAX, normalizeText } = require('../utils/validation');

const NAME_ERROR = `Room name should be from 1 to ${ROOM_NAME_MAX} characters`;

const createRoomsController = ({ store, chat }) => {
  const getAll = (req, res) => {
    res.send(store.getRooms());
  };

  const create = (req, res) => {
    const name = normalizeText(req.body.name, ROOM_NAME_MAX);

    if (!name) {
      res.status(400).send({ message: NAME_ERROR });

      return;
    }

    const room = store.createRoom(name);

    chat.broadcastRooms();
    res.status(201).send(room);
  };

  const rename = (req, res) => {
    const name = normalizeText(req.body.name, ROOM_NAME_MAX);

    if (!name) {
      res.status(400).send({ message: NAME_ERROR });

      return;
    }

    const room = store.renameRoom(req.params.id, name);

    if (!room) {
      res.status(404).send({ message: 'Room not found' });

      return;
    }

    chat.broadcastRooms();
    res.send(room);
  };

  const remove = (req, res) => {
    const { id } = req.params;

    if (!store.deleteRoom(id)) {
      res.status(404).send({ message: 'Room not found' });

      return;
    }

    chat.notifyRoomDeleted(id);
    res.sendStatus(204);
  };

  const getMessages = (req, res) => {
    const { id } = req.params;

    if (!store.getRoom(id)) {
      res.status(404).send({ message: 'Room not found' });

      return;
    }

    res.send(store.getMessages(id));
  };

  return {
    getAll,
    create,
    rename,
    remove,
    getMessages,
  };
};

module.exports = {
  createRoomsController,
};
