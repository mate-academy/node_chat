'use strict';

const express = require('express');
const controllerUser = require('../controllers/user.controller');

const router = express.Router();

router.post('/', controllerUser.createUser);

module.exports = router;
