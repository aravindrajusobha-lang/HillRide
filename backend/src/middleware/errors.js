export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function errorHandler(error, _req, res, _next) {
  const malformedJson = error?.type === 'entity.parse.failed';
  const status = error instanceof ApiError ? error.status : malformedJson ? 400 : 500;
  const code = error instanceof ApiError ? error.code : malformedJson ? 'INVALID_JSON' : 'INTERNAL_ERROR';
  const message = status === 500 ? 'The server could not complete the request.' : malformedJson ? 'Request body must contain valid JSON.' : error.message;
  if (status === 500) console.error('Unhandled API error:', error);
  res.status(status).json({ error: { code, message } });
}
