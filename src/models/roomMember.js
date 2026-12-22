import { DataTypes } from 'sequelize';
import { client } from '../db.js';

export const RoomMember = client.define('roomMember', {
  userId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false,
  },
  roomId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false,
  },
});
