// Custom error classes
export class AppError extends Error {
  public status_code: number;
  public is_operational: boolean;

  constructor(
    message: string,
    status_code: number = 500,
    is_operational: boolean = true,
  ) {
    super(message);
    this.status_code = status_code;
    this.is_operational = is_operational;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  public errors: ValidationErrorDetail[];

  constructor(
    message: string,
    errors: ValidationErrorDetail[],
    status_code: number = 400,
  ) {
    super(message, status_code);
    this.errors = errors;
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = "Authentication failed") {
    super(message, 401);
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = "Insufficient permissions") {
    super(message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = "Resource not found") {
    super(message, 404);
  }
}

export class ConflictError extends AppError {
  constructor(message: string = "Resource conflict") {
    super(message, 409);
  }
}

export class DatabaseError extends AppError {
  constructor(message: string = "Database operation failed") {
    super(message, 500, false);
  }
}

export class FileUploadError extends AppError {
  constructor(message: string = "File upload failed") {
    super(message, 400);
  }
}

// Error response interfaces
export interface ErrorResponse {
  success: false;
  message: string;
  errors?: ValidationErrorDetail[];
  stack?: string;
  timestamp: string;
}

export interface ValidationErrorDetail {
  field: string;
  message: string;
  value?: any;
  code?: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: ValidationErrorDetail[];
  timestamp: string;
  path?: string;
  method?: string;
  request_id?: string;
}

// Validation error types
export interface ValidationRule {
  type:
    | "required"
    | "email"
    | "phone"
    | "otp"
    | "length"
    | "range"
    | "pattern"
    | "custom";
  message: string;
  value?: any;
  min?: number;
  max?: number;
  pattern?: RegExp;
  custom_validator?: (value: any) => boolean | Promise<boolean>;
}

export interface ValidationSchema {
  [field: string]: ValidationRule[];
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationErrorDetail[];
}

// Logging types
export enum LogLevel {
  ERROR = "error",
  WARN = "warn",
  INFO = "info",
  DEBUG = "debug",
}

export interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  request_id?: string;
  user_id?: number;
  ip?: string;
  method?: string;
  path?: string;
  status_code?: number;
  duration?: number;
  error?: Error;
  metadata?: Record<string, any>;
}

export interface RequestLogData {
  method: string;
  path: string;
  query: any;
  body: any;
  headers: any;
  ip: string;
  user_agent: string;
  user_id?: number;
  request_id: string;
  timestamp: string;
}

export interface ResponseLogData {
  status_code: number;
  response_time: number;
  request_id: string;
  timestamp: string;
  error?: Error;
}
