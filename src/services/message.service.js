import { Message, RoomMember, User } from '../models/index.js';
import { AppError } from '../errors/app.error.js';

const send = async (userId, roomId, text) => {
  const membership = await RoomMember.findOne({
    where: {
      userId,
      roomId,
    },
  });

  if (!membership) {
    throw AppError.notRoomMember();
  }

  const user = await User.findByPk(userId, {
    attributes: ['id', 'username'],
  });

  if (!user) {
    throw AppError.notRoomMember();
  }

  const message = await Message.create({
    userId,
    roomId,
    text,
  });

  return {
    id: message.id,
    userId: message.userId,
    author: user.username,
    createdAt: message.createdAt,
    text: message.text,
  };
};

const history = async (userId, roomId) => {
  const membership = await RoomMember.findOne({
    where: {
      userId,
      roomId,
    },
  });

  if (!membership) {
    throw AppError.notRoomMember('Not room member');
  }

  const messages = await Message.findAll({
    where: { roomId },
    include: [
      {
        model: User,
        attributes: ['username'],
      },
    ],
    order: [
      ['createdAt', 'ASC'],
      ['id', 'ASC'],
    ],
  });

  return {
    roomId,
    messages: messages.map((message) => ({
      id: message.id,
      userId: message.userId,
      author: message.user.username,
      createdAt: message.createdAt,
      text: message.text,
    })),
  };
};

export const messageService = {
  send,
  history,
};
