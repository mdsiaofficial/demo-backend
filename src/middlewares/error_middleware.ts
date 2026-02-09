import { Request, Response, NextFunction } from "express";
import { QueryFailedError, EntityNotFoundError, TypeORMError } from "typeorm";
import jwt from "jsonwebtoken";
import {
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  DatabaseError,
  ErrorResponse,
  ApiErrorResponse,
} from "../types/error_types";
import { logger } from "../utils/logger";

/**
 * Global error handler middleware
 */
export function globalErrorHandler(
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const request_id = (req as any).request_id || "unknown";
  const user_id = (req as any).user?.user_id;

  // Log the error
  logger.error("Global error handler caught error", error, {
    request_id,
    user_id,
    method: req.method,
    path: req.path,
    ip: req.ip || req.connection.remoteAddress || "unknown",
  });

  let status_code = 500;
  let message = "Internal server error";
  let errors: any[] | undefined;

  // Handle different types of errors
  if (error instanceof AppError) {
    status_code = error.status_code;
    message = error.message;

    if (error instanceof ValidationError) {
      errors = error.errors;
    }
  } else if (error instanceof QueryFailedError) {
    // TypeORM query failed error
    status_code = 400;
    message = "Database query failed";

    // Handle unique constraint violations
    if (error.message.includes("Duplicate entry")) {
      status_code = 409;
      message = "Resource already exists";
    }
  } else if (error instanceof EntityNotFoundError) {
    // TypeORM entity not found error
    status_code = 404;
    message = "Resource not found";
  } else if (error instanceof TypeORMError) {
    // General TypeORM error
    status_code = 500;
    message = "Database operation failed";
  } else if (error instanceof jwt.JsonWebTokenError) {
    // JWT token error
    status_code = 401;
    message = "Invalid token";
  } else if (error instanceof jwt.TokenExpiredError) {
    // JWT token expired error
    status_code = 401;
    message = "Token expired";
  } else if (error instanceof jwt.NotBeforeError) {
    // JWT token not before error
    status_code = 401;
    message = "Token not active";
  } else if (error.name === "ValidationError") {
    // Mongoose-style validation error (if using)
    status_code = 400;
    message = "Validation failed";
  } else if (error.name === "CastError") {
    // Mongoose-style cast error (if using)
    status_code = 400;
    message = "Invalid data format";
  } else if (error.name === "MulterError") {
    // Multer file upload error
    status_code = 400;
    message = "File upload error";
  } else {
    // Unknown error
    status_code = 500;
    message =
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : error.message;
  }

  // Create error response
  const error_response: ApiErrorResponse = {
    success: false,
    message,
    timestamp: new Date().toISOString(),
    path: req.path,
    method: req.method,
    request_id,
  };

  // Add errors array if validation errors exist
  if (errors && errors.length > 0) {
    error_response.errors = errors;
  }

  // Add stack trace in development
  if (process.env.NODE_ENV === "development") {
    (error_response as any).stack = error.stack;
  }

  // Send error response
  res.status(status_code).json(error_response);
}

/**
 * Handle TypeORM errors specifically
 */
export function handleTypeORMError(error: TypeORMError): AppError {
  if (error instanceof QueryFailedError) {
    // Handle specific database constraint violations
    const message = error.message;

    if (message.includes("Duplicate entry")) {
      return new ConflictError("Resource already exists");
    }

    if (message.includes("foreign key constraint")) {
      return new ValidationError("Invalid reference", [
        {
          field: "reference",
          message: "Referenced resource does not exist",
        },
      ]);
    }

    return new DatabaseError("Database query failed");
  }

  if (error instanceof EntityNotFoundError) {
    return new NotFoundError("Resource not found");
  }

  return new DatabaseError("Database operation failed");
}

/**
 * Handle JWT errors specifically
 */
export function handleJWTError(error: jwt.JsonWebTokenError): AppError {
  if (error instanceof jwt.TokenExpiredError) {
    return new AuthenticationError("Token has expired");
  }

  if (error instanceof jwt.NotBeforeError) {
    return new AuthenticationError("Token not active yet");
  }

  return new AuthenticationError("Invalid token");
}

/**
 * Handle validation errors specifically
 */
export function handleValidationError(errors: any[]): ValidationError {
  const validation_errors = errors.map((error) => ({
    field: error.field || "unknown",
    message: error.message || "Validation failed",
    value: error.value,
    code: error.code,
  }));

  return new ValidationError("Validation failed", validation_errors);
}

/**
 * Handle file upload errors specifically
 */
export function handleFileUploadError(error: any): AppError {
  if (error.code === "LIMIT_FILE_SIZE") {
    return new ValidationError("File too large", [
      {
        field: "file",
        message: "File size exceeds maximum limit",
      },
    ]);
  }

  if (error.code === "LIMIT_FILE_COUNT") {
    return new ValidationError("Too many files", [
      {
        field: "files",
        message: "Too many files uploaded",
      },
    ]);
  }

  if (error.code === "LIMIT_UNEXPECTED_FILE") {
    return new ValidationError("Unexpected file field", [
      {
        field: "file",
        message: "Unexpected file field in request",
      },
    ]);
  }

  return new AppError("File upload failed", 400);
}

/**
 * Async error wrapper for route handlers
 */
export function asyncErrorHandler(fn: Function) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * 404 handler for unmatched routes
 */
export function notFoundHandler(req: Request, res: Response): void {
  const request_id = (req as any).request_id || "unknown";

  logger.warn("Route not found", {
    request_id,
    method: req.method,
    path: req.path,
    ip: req.ip || req.connection.remoteAddress || "unknown",
  });

  const error_response: ApiErrorResponse = {
    success: false,
    message: "Route not found",
    timestamp: new Date().toISOString(),
    path: req.path,
    method: req.method,
    request_id,
  };

  res.status(404).json(error_response);
}

/**
 * Graceful shutdown error handler
 */
export function gracefulShutdownHandler(error: Error): void {
  logger.error("Unhandled error causing shutdown", error);

  // Give time for logs to be written
  setTimeout(() => {
    process.exit(1);
  }, 1000);
}

/**
 * Unhandled promise rejection handler
 */
export function unhandledRejectionHandler(
  reason: any,
  promise: Promise<any>,
): void {
  logger.error("Unhandled promise rejection", new Error(reason), {
    promise: promise.toString(),
  });

  // Don't exit the process for unhandled promise rejections
  // Just log them and continue
}

/**
 * Uncaught exception handler
 */
export function uncaughtExceptionHandler(error: Error): void {
  logger.error("Uncaught exception", error);

  // Exit the process for uncaught exceptions
  process.exit(1);
}
