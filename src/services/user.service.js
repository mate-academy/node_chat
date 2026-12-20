'use strict';

const { users } = require('../store');
const { randomUUID } = require('node:crypto');

const create = (name) => {
  const newUser = {
    id: randomUUID(),
    name,
  };

  users.push(newUser);

  return newUser;
};

module.exports = {
  create,
};
