// Every error leaves the API as { error: { code, message } } with the right HTTP status.
// Errors we raise on purpose (HttpError) keep their message; anything else is a crash and is hidden.

export class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// Any /api URL no route matched.
export function notFound(req, res) {
  res.status(404).json({ error: { code: 'not_found', message: `No route for ${req.method} ${req.path}` } });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const expected = err instanceof HttpError;
  if (!expected) console.error(err);
  if (res.headersSent) return res.end();
  res.status(expected ? err.status : 500).json({
    error: expected
      ? { code: err.code, message: err.message }
      : { code: 'internal_error', message: 'Something went wrong on the server.' },
  });
}
