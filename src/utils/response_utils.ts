import { Response } from "express";

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: any;
  timestamp: string;
}

export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

/**
 * Send success response
 * @param res - Express response object
 * @param data - Response data
 * @param message - Success message
 * @param status_code - HTTP status code (default: 200)
 */
export function success_response<T>(
  res: Response,
  data: T,
  message: string = "Success",
  status_code: number = 200,
): void {
  const response: ApiResponse<T> = {
    success: true,
    message,
    data,
    timestamp: new Date().toISOString(),
  };

  res.status(status_code).json(response);
}

/**
 * Send error response
 * @param res - Express response object
 * @param message - Error message
 * @param status_code - HTTP status code (default: 500)
 * @param errors - Additional error details
 */
export function error_response(
  res: Response,
  message: string = "Internal Server Error",
  status_code: number = 500,
  errors?: any,
): void {
  const response: ApiResponse = {
    success: false,
    message,
    errors,
    timestamp: new Date().toISOString(),
  };

  res.status(status_code).json(response);
}

/**
 * Send validation error response
 * @param res - Express response object
 * @param errors - Array of validation errors
 * @param message - Error message (default: 'Validation failed')
 */
export function validation_error_response(
  res: Response,
  errors: ValidationError[],
  message: string = "Validation failed",
): void {
  const response: ApiResponse = {
    success: false,
    message,
    errors,
    timestamp: new Date().toISOString(),
  };

  res.status(400).json(response);
}

/**
 * Send unauthorized response
 * @param res - Express response object
 * @param message - Error message (default: 'Unauthorized')
 */
export function unauthorized_response(
  res: Response,
  message: string = "Unauthorized",
): void {
  error_response(res, message, 401);
}

/**
 * Send forbidden response
 * @param res - Express response object
 * @param message - Error message (default: 'Forbidden')
 */
export function forbidden_response(
  res: Response,
  message: string = "Forbidden",
): void {
  error_response(res, message, 403);
}

/**
 * Send not found response
 * @param res - Express response object
 * @param message - Error message (default: 'Not found')
 */
export function not_found_response(
  res: Response,
  message: string = "Not found",
): void {
  error_response(res, message, 404);
}

/**
 * Send conflict response (for duplicate resources)
 * @param res - Express response object
 * @param message - Error message (default: 'Resource already exists')
 */
export function conflict_response(
  res: Response,
  message: string = "Resource already exists",
): void {
  error_response(res, message, 409);
}
