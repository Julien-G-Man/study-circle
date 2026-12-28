const REGISTRY = {
  VALIDATION_ERROR: { status: 400, message: 'The request is not valid' },
  UNAUTHENTICATED: { status: 401, message: 'Log in to continue' },
  INVALID_CREDENTIALS: { status: 401, message: 'Wrong email or password' },
  FORBIDDEN: { status: 403, message: 'You are not allowed to do this' },
  CSRF_INVALID: { status: 403, message: 'The request could not be verified' },
  NOT_FOUND: { status: 404, message: 'Not found' },
  EMAIL_TAKEN: { status: 409, message: 'This email is already registered' },
  ALREADY_MEMBER: { status: 409, message: 'You are already a member of this group' },
  GROUP_FULL: { status: 409, message: 'This group is full' },
  GROUP_CLOSED: { status: 409, message: 'This group has already met' },
  LEADER_CANNOT_LEAVE: { status: 409, message: 'The leader cannot leave the group' },
  CAPACITY_BELOW_MEMBERS: { status: 409, message: 'The limit is below the current member count' },
  RATE_LIMITED: { status: 429, message: 'Too many requests. Try again later' },
  INTERNAL: { status: 500, message: 'Something went wrong' },
};

export class AppError extends Error {
  constructor(code, { details } = {}) {
    const entry = REGISTRY[code];
    if (!entry) throw new TypeError(`Unregistered error code: ${code}`);
    super(entry.message);
    this.name = 'AppError';
    this.code = code;
    this.status = entry.status;
    this.details = details;
  }
}
