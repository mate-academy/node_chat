'use strict';

const express = require('express');
const controllerMessage = require('../controllers/message.controller');

const router = express.Router();

router.get('/:roomId', controllerMessage.getMessages);
router.post('/:roomId', controllerMessage.createMessage);

module.exports = router;
