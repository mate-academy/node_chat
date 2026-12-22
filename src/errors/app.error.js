export class AppError extends Error {
  constructor(code, message) {
    super(message);

    this.name = 'AppError';
    this.code = code;
  }

  static unauthorized() {
    return new AppError('UNAUTHORIZED', 'Authentication required');
  }

  static invalidUsername(message = 'Invalid username') {
    return new AppError('INVALID_USERNAME', message);
  }

  static usernameTaken() {
    return new AppError('USERNAME_TAKEN', 'Username is already taken');
  }

  static invalidSession() {
    return new AppError('INVALID_SESSION', 'Invalid session token');
  }

  static authUnavailable() {
    return new AppError(
      'AUTH_UNAVAILABLE',
      'Authentication is already completed or in progress',
    );
  }

  static invalidRoomId() {
    return new AppError('INVALID_ROOM_ID', 'Invalid room ID');
  }

  static invalidRoomName(message = 'Invalid room name') {
    return new AppError('INVALID_ROOMNAME', message);
  }

  static roomNotFound() {
    return new AppError('ROOM_NOT_FOUND', 'Room not found');
  }

  static roomNotFoundOrForbidden(message = 'Room not found or access denied') {
    return new AppError('ROOM_NOT_FOUND_OR_FORBIDDEN', message);
  }

  static notRoomMember(message = 'You are not a room member') {
    return new AppError('NOT_ROOM_MEMBER', message);
  }

  static invalidMessage(message = 'Invalid message') {
    return new AppError('INVALID_MESSAGE', message);
  }

  static invalidJson() {
    return new AppError('INVALID_JSON', 'Invalid JSON');
  }

  static unknownEvent() {
    return new AppError('UNKNOWN_EVENT', 'Unknown event type');
  }

  static internal() {
    return new AppError('INTERNAL_ERROR', 'Internal server error');
  }
}
