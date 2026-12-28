class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

function notFoundHandler(req, res, _next) {
  res.status(404).json({
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: `Endpoint ${req.method} ${req.originalUrl} does not exist.`,
    },
  });
}

function errorHandler(err, _req, res, _next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: {
        code: 'INVALID_JSON',
        message: 'Malformed JSON payload in request body.',
      },
    });
  }

  const statusCode = err.statusCode || 500;
  const code =
    err.code ||
    (statusCode === 400
      ? 'VALIDATION_ERROR'
      : statusCode === 401
      ? 'UNAUTHORIZED'
      : statusCode === 403
      ? 'FORBIDDEN'
      : statusCode === 404
      ? 'NOT_FOUND'
      : 'INTERNAL_SERVER_ERROR');

  if (statusCode >= 500 && process.env.NODE_ENV !== 'test') {
    console.error('[API Error]', err);
  }

  return res.status(statusCode).json({
    error: {
      code,
      message:
        statusCode >= 500 && process.env.NODE_ENV === 'production'
          ? 'An unexpected server error occurred.'
          : err.message || 'Internal server error',
      ...(err.details ? { details: err.details } : {}),
    },
  });
}

module.exports = {
  AppError,
  notFoundHandler,
  errorHandler,
};
