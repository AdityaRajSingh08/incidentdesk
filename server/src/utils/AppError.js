// An expected error whose message is safe to show to the user.
export class AppError extends Error {
  constructor(status, message, fields = {}) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.fields = fields;
  }
}
