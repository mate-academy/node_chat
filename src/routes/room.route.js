'use strict';

const express = require('express');
const controllerRoom = require('../controllers/room.controller');

const router = express.Router();

router.get('/', controllerRoom.getRooms);
router.post('/', controllerRoom.createRoom);
router.patch('/:id', controllerRoom.changeRoomName);
router.delete('/:id', controllerRoom.deleteRoom);

module.exports = router;
