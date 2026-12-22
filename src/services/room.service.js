import { client } from '../db.js';
import { Room, RoomMember } from '../models/index.js';
import { AppError } from '../errors/app.error.js';

const list = async (userId) => {
  const allRooms = await Room.findAll();

  const joinedRooms = await RoomMember.findAll({
    where: { userId },
  });

  const joinedRoomIds = new Set(joinedRooms.map((room) => room.roomId));

  const res = allRooms.map((room) => {
    return {
      id: room.id,
      name: room.name,
      creatorId: room.creatorId,
      joined: joinedRoomIds.has(room.id),
    };
  });

  return res;
};

const create = async (userId, name) => {
  return client.transaction(async (transaction) => {
    const room = await Room.create(
      {
        name,
        creatorId: userId,
      },
      { transaction },
    );

    await RoomMember.create(
      {
        userId,
        roomId: room.id,
      },
      { transaction },
    );

    return {
      id: room.id,
      name: room.name,
      creatorId: room.creatorId,
      joined: true,
    };
  });
};

const rename = async (userId, roomId, normalizedRoomName) => {
  const [affectedRows] = await Room.update(
    { name: normalizedRoomName },
    {
      where: {
        id: roomId,
        creatorId: userId,
      },
    },
  );

  if (affectedRows !== 1) {
    throw AppError.roomNotFoundOrForbidden();
  }

  return {
    roomId,
    name: normalizedRoomName,
  };
};

const remove = async (userId, roomId) => {
  const affectedRows = await Room.destroy({
    where: {
      id: roomId,
      creatorId: userId,
    },
  });

  if (affectedRows !== 1) {
    throw AppError.roomNotFoundOrForbidden('Room not deleted');
  }

  return { roomId };
};

const join = async (userId, roomId) => {
  const room = await Room.findByPk(roomId);

  if (!room) {
    throw AppError.roomNotFound();
  }

  await RoomMember.findOrCreate({
    where: {
      userId,
      roomId,
    },
  });

  return { roomId };
};

const leave = async (userId, roomId) => {
  const room = await Room.findByPk(roomId);

  if (!room) {
    throw AppError.roomNotFound();
  }

  await RoomMember.destroy({
    where: {
      userId,
      roomId,
    },
  });

  return { roomId };
};

const getMemberIds = async (roomId) => {
  const members = await RoomMember.findAll({
    where: { roomId },
    attributes: ['userId'],
  });

  return new Set(members.map((member) => member.userId));
};

export const roomService = {
  list,
  create,
  rename,
  remove,
  join,
  leave,
  getMemberIds,
};
