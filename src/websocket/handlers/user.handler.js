import { ServerEvent } from '../../constants/events.js';
import { userService } from '../../services/user.service.js';
import { AppError } from '../../errors/app.error.js';

const register = async ({ ws, payload }) => {
  const username = payload?.username;

  if (typeof username !== 'string') {
    throw AppError.invalidUsername('Username must be a string');
  }

  const normalizedUsername = username.trim();

  if (normalizedUsername === '' || normalizedUsername.length > 32) {
    throw AppError.invalidUsername('Username is not valid');
  }

  const result = await userService.register(normalizedUsername);

  ws.userId = result.user.id;

  ws.send(
    JSON.stringify({
      type: ServerEvent.USER_REGISTERED,
      payload: result,
    }),
  );
};

const resume = async ({ ws, payload }) => {
  const token = payload?.token;

  if (typeof token !== 'string' || token.length !== 64) {
    throw AppError.invalidSession();
  }

  const result = await userService.resume(token);

  ws.userId = result.id;

  ws.send(
    JSON.stringify({
      type: ServerEvent.USER_RESUMED,
      payload: {
        user: result,
      },
    }),
  );
};

export const userHandler = {
  register,
  resume,
};
