'use strict';

const serviceUser = require('../services/user.service');

const createUser = (req, res) => {
  const { name } = req.body;
  const normalizeName = name?.trim();

  if (!normalizeName) {
    res.status(400).send({ message: 'Name is required' });

    return;
  }

  const newUser = serviceUser.create(normalizeName);

  res.status(201).send(newUser);
};

module.exports = {
  createUser,
};
