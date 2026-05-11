const ApiError = require('../utils/ApiError');

const errorHandler = (err, req, res, next) => {
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    err = new ApiError(400, 'Validation failed', errors);
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    err = new ApiError(409, `Duplicate value for '${field}'. This ${field} is already taken.`);
  }

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    err = new ApiError(400, `Invalid ${err.path}: ${err.value}`);
  }

  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : 'Internal server error';

  res.status(statusCode).json({
    status: err.status || 'error',
    message,
    ...(err.errors && err.errors.length && { errors: err.errors }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
