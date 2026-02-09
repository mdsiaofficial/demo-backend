import { ZodError } from "zod";
import { ValidationError } from "../types/error_types";

/**
 * Converts Zod validation errors to our custom validation error format
 * @param error - ZodError instance
 * @param message - Custom error message
 * @returns ValidationError instance
 */
export function handleZodError(
  error: ZodError,
  message: string = "Validation failed",
): ValidationError {
  const validation_errors = error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
    value: issue.code,
  }));

  return new ValidationError(message, validation_errors);
}
