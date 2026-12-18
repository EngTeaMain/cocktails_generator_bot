export type ErrorStatus = 400 | 401 | 403 | 404 | 409 | 500;

export class AppError extends Error {
  constructor(
    public readonly status: ErrorStatus,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}
