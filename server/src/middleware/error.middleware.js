const AppError = require("../utils/AppError");

const handleDuplicateKey = (error) => {
  const field = Object.keys(error.keyValue || {})[0] || "field";
  return new AppError(`${field} already exists`, 409);
};

const handleValidationError = (error) => {
  const message = Object.values(error.errors)
    .map((item) => item.message)
    .join(". ");
  return new AppError(message, 400);
};

const errorHandler = (error, req, res, next) => {
  let normalizedError = error;

  if (error.code === 11000) normalizedError = handleDuplicateKey(error);
  if (error.name === "ValidationError") normalizedError = handleValidationError(error);
  if (error.name === "JsonWebTokenError") normalizedError = new AppError("Invalid token", 401);
  if (error.name === "TokenExpiredError") normalizedError = new AppError("Token expired", 401);

  const statusCode = normalizedError.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: normalizedError.isOperational
      ? normalizedError.message
      : "Something went wrong",
    stack: process.env.NODE_ENV === "development" ? normalizedError.stack : undefined
  });
};

module.exports = errorHandler;
