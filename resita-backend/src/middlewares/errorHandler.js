
import multer from "multer";

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal Server Error";
  let errors = err.errors || [];

  // Multer errors
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      statusCode = 413;
      message = "Image exceeds the 5 MB upload limit";
    } else if (
      err.code === "LIMIT_FILE_COUNT" ||
      err.code === "LIMIT_UNEXPECTED_FILE"
    ) {
      statusCode = 400;
      message = "Invalid upload or maximum 5 images allowed";
    } else {
      statusCode = 400;
      message = "Invalid image upload request";
    }

    errors = [];
  }

  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource ID";
    errors = [];
  }

  if (err.code === 11000) {
    statusCode = 409;

    const field = Object.keys(err.keyValue || {})[0];

    message = field
      ? `${field} already exists`
      : "Duplicate resource";

    errors = [];
  }

  if (err.name === "ValidationError") {
    statusCode = 400;

    errors = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));

    message = "Validation failed";
  }

  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token";
    errors = [];
  }

  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Authentication token expired";
    errors = [];
  }

  if (message.startsWith("CORS blocked")) {
    statusCode = 403;
    message = "Origin not allowed";
    errors = [];
  }

  console.error("API ERROR:", {
    method: req.method,
    url: req.originalUrl,
    statusCode,
    message: err.message,
    stack:
      process.env.NODE_ENV === "development"
        ? err.stack
        : undefined,
  });

  if (
    statusCode >= 500 &&
    process.env.NODE_ENV === "production"
  ) {
    message = "Internal Server Error";
    errors = [];
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors,
    ...(process.env.NODE_ENV === "development" && {
      stack: err.stack,
    }),
  });
};

export default errorHandler;
