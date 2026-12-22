import { Message } from './message.js';
import { Room } from './room.js';
import { RoomMember } from './roomMember.js';
import { User } from './user.js';

User.hasMany(Message, {
  foreignKey: 'userId',
});

Message.belongsTo(User, {
  foreignKey: 'userId',
});

Room.hasMany(Message, {
  foreignKey: 'roomId',
  onDelete: 'CASCADE',
});

Message.belongsTo(Room, {
  foreignKey: 'roomId',
  onDelete: 'CASCADE',
});

User.hasMany(Room, {
  foreignKey: 'creatorId',
  as: 'createdRooms',
});

Room.belongsTo(User, {
  foreignKey: 'creatorId',
  as: 'creator',
});

User.belongsToMany(Room, {
  through: RoomMember,
  foreignKey: 'userId',
  otherKey: 'roomId',
  as: 'joinedRooms',
});

Room.belongsToMany(User, {
  through: RoomMember,
  foreignKey: 'roomId',
  otherKey: 'userId',
  as: 'members',
});

export { User, Room, RoomMember, Message };
