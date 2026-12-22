import { DataTypes } from 'sequelize';
import { client } from '../db.js';

export const User = client.define('user', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false,
    autoIncrement: true,
  },
  username: {
    type: DataTypes.STRING(32),
    allowNull: false,
    unique: true,
  },
  sessionTokenHash: {
    type: DataTypes.STRING(64),
    allowNull: false,
    unique: true,
  },
});
