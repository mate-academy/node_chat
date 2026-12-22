'use strict';

const express = require('express');
const { createRoomsController } = require('../controllers/rooms.controller');

const createRoomsRouter = (deps) => {
  const router = express.Router();
  const controller = createRoomsController(deps);

  router.get('/', controller.getAll);
  router.post('/', controller.create);
  router.patch('/:id', controller.rename);
  router.delete('/:id', controller.remove);
  router.get('/:id/messages', controller.getMessages);

  return router;
};

module.exports = {
  createRoomsRouter,
};
