import { randomBytes, createHash } from 'node:crypto';
import { User } from '../models/index.js';
import { UniqueConstraintError } from 'sequelize';
import { AppError } from '../errors/app.error.js';

const register = async (username) => {
  const user = await User.findOne({
    where: { username },
  });

  if (user) {
    throw AppError.usernameTaken();
  }

  const token = randomBytes(32).toString('hex');
  const sessionTokenHash = createHash('sha256').update(token).digest('hex');

  try {
    const newUser = await User.create({
      username,
      sessionTokenHash,
    });

    return {
      user: {
        id: newUser.id,
        username: newUser.username,
      },
      token,
    };
  } catch (error) {
    if (
      error instanceof UniqueConstraintError &&
      Object.hasOwn(error.fields ?? {}, 'username')
    ) {
      throw AppError.usernameTaken();
    }

    throw error;
  }
};

const resume = async (token) => {
  const sessionTokenHash = createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    where: { sessionTokenHash },
    attributes: ['id', 'username'],
  });

  if (!user) {
    throw AppError.invalidSession();
  }

  return { id: user.id, username: user.username };
};

export const userService = {
  register,
  resume,
};
