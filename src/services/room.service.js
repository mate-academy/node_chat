'use strict';

const { rooms } = require('../store');

const getAll = () => {
  return rooms;
};

module.exports = {
  getAll,
};
