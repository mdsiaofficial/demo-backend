import { Request, Response, NextFunction } from "express";
import {
  ValidationError,
  ValidationRule,
  ValidationSchema,
  ValidationResult,
  ValidationErrorDetail,
} from "../types/error_types";
import {
  validate_phone_number,
  validate_email,
} from "../utils/validation_utils";
import { logger } from "../utils/logger";

/**
 * Enhanced validation middleware with comprehensive validation features
 */

// Common validation schemas
export const COMMON_SCHEMAS = {
  // User registration schema (step 1 - send OTP)
  user_registration: {
    phone_number: [
      { type: "required" as const, message: "Phone number is required" },
      { type: "phone" as const, message: "Invalid phone number format" },
    ],
    password: [
      { type: "required" as const, message: "Password is required" },
      {
        type: "length" as const,
        min: 6,
        max: 100,
        message: "Password must be between 6 and 100 characters",
      },
    ],
  },

  // OTP verification schema (step 2 - verify OTP and complete registration)
  verify_otp: {
    phone_number: [
      { type: "required" as const, message: "Phone number is required" },
      { type: "phone" as const, message: "Invalid phone number format" },
    ],
    otp_code: [
      { type: "required" as const, message: "OTP code is required" },
      {
        type: "length" as const,
        min: 6,
        max: 6,
        message: "OTP code must be 6 digits",
      },
      {
        type: "pattern" as const,
        pattern: /^\d{6}$/,
        message: "OTP code must contain only digits",
      },
    ],
  },

  // Resend OTP schema
  resend_otp: {
    phone_number: [
      { type: "required" as const, message: "Phone number is required" },
      { type: "phone" as const, message: "Invalid phone number format" },
    ],
  },

  // User login schema
  user_login: {
    phone_number: [
      { type: "required" as const, message: "Phone number is required" },
      { type: "phone" as const, message: "Invalid phone number format" },
    ],
    password: [
      { type: "required" as const, message: "Password is required" },
      {
        type: "length" as const,
        min: 6,
        max: 100,
        message: "Password must be between 6 and 100 characters",
      },
    ],
  },

  // Product creation schema
  product_creation: {
    product_name: [
      { type: "required" as const, message: "Product name is required" },
      {
        type: "length" as const,
        min: 1,
        max: 200,
        message: "Product name must be between 1 and 200 characters",
      },
    ],
    product_price: [
      { type: "required" as const, message: "Product price is required" },
      {
        type: "range" as const,
        min: 0,
        message: "Product price must be positive",
      },
    ],
    stock_quantity: [
      { type: "required" as const, message: "Stock quantity is required" },
      {
        type: "range" as const,
        min: 0,
        message: "Stock quantity must be non-negative",
      },
    ],
  },

  // Cart item schema
  cart_item: {
    product_id: [
      { type: "required" as const, message: "Product ID is required" },
      {
        type: "range" as const,
        min: 1,
        message: "Product ID must be positive",
      },
    ],
    quantity: [
      { type: "required" as const, message: "Quantity is required" },
      {
        type: "range" as const,
        min: 1,
        message: "Quantity must be at least 1",
      },
    ],
  },

  // Order creation schema
  order_creation: {
    payment_method: [
      { type: "required" as const, message: "Payment method is required" },
      {
        type: "length" as const,
        min: 1,
        max: 50,
        message: "Payment method must be between 1 and 50 characters",
      },
    ],
    shipping_address: [
      { type: "required" as const, message: "Shipping address is required" },
      {
        type: "length" as const,
        min: 10,
        max: 500,
        message: "Shipping address must be between 10 and 500 characters",
      },
    ],
  },
};

/**
 * Validate a single field against validation rules
 */
async function validate_field(
  field: string,
  value: any,
  rules: ValidationRule[],
): Promise<ValidationErrorDetail[]> {
  const errors: ValidationErrorDetail[] = [];

  for (const rule of rules) {
    try {
      let isValid = true;

      switch (rule.type) {
        case "required":
          isValid = value !== undefined && value !== null && value !== "";
          break;

        case "email":
          isValid = !value || validate_email(value);
          break;

        case "phone":
          isValid = !value || validate_phone_number(value);
          break;

        case "length":
          if (typeof value === "string") {
            if (rule.min !== undefined && value.length < rule.min) {
              isValid = false;
            }
            if (rule.max !== undefined && value.length > rule.max) {
              isValid = false;
            }
          }
          break;

        case "range":
          if (typeof value === "number") {
            if (rule.min !== undefined && value < rule.min) {
              isValid = false;
            }
            if (rule.max !== undefined && value > rule.max) {
              isValid = false;
            }
          }
          break;

        case "pattern":
          if (typeof value === "string" && rule.pattern) {
            isValid = rule.pattern.test(value);
          }
          break;

        case "custom":
          if (rule.custom_validator) {
            isValid = await rule.custom_validator(value);
          }
          break;
      }

      if (!isValid) {
        errors.push({
          field,
          message: rule.message,
          value,
          code: rule.type,
        });
      }
    } catch (error) {
      logger.error(`Validation error for field ${field}`, error as Error);
      errors.push({
        field,
        message: "Validation failed",
        value,
        code: "validation_error",
      });
    }
  }

  return errors;
}

/**
 * Validate request body against schema
 */
export function validate_body(schema: ValidationSchema) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors: ValidationErrorDetail[] = [];
      const body = req.body;

      for (const [field, rules] of Object.entries(schema)) {
        const field_errors = await validate_field(field, body[field], rules);
        errors.push(...field_errors);
      }

      if (errors.length > 0) {
        const validation_error = new ValidationError(
          "Validation failed",
          errors,
        );
        return next(validation_error);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

/**
 * Validate request query parameters against schema
 */
export function validate_query(schema: ValidationSchema) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors: ValidationErrorDetail[] = [];
      const query = req.query;

      // Sanitize query values before validation
      const sanitizedQuery = sanitize_object(query);

      for (const [field, rules] of Object.entries(schema)) {
        const field_errors = await validate_field(
          field,
          sanitizedQuery[field],
          rules,
        );
        errors.push(...field_errors);
      }

      if (errors.length > 0) {
        const validation_error = new ValidationError(
          "Query validation failed",
          errors,
        );
        return next(validation_error);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

/**
 * Validate request parameters against schema
 */
export function validate_params(schema: ValidationSchema) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors: ValidationErrorDetail[] = [];
      const params = req.params;

      // Sanitize params values before validation
      const sanitizedParams = sanitize_object(params);

      for (const [field, rules] of Object.entries(schema)) {
        const field_errors = await validate_field(
          field,
          sanitizedParams[field],
          rules,
        );
        errors.push(...field_errors);
      }

      if (errors.length > 0) {
        const validation_error = new ValidationError(
          "Parameter validation failed",
          errors,
        );
        return next(validation_error);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

/**
 * Validate specific fields in request body
 */
export function validate_fields(fields: string[], schema: ValidationSchema) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors: ValidationErrorDetail[] = [];
      const body = req.body;

      for (const field of fields) {
        if (schema[field]) {
          const field_errors = await validate_field(
            field,
            body[field],
            schema[field],
          );
          errors.push(...field_errors);
        }
      }

      if (errors.length > 0) {
        const validation_error = new ValidationError(
          "Field validation failed",
          errors,
        );
        return next(validation_error);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

/**
 * Custom validation function
 */
export function custom_validation(
  validator: (req: Request) => Promise<ValidationErrorDetail[]>,
) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = await validator(req);

      if (errors.length > 0) {
        const validation_error = new ValidationError(
          "Custom validation failed",
          errors,
        );
        return next(validation_error);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

/**
 * Sanitize input data
 */
export function sanitize_input(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    // Sanitize body - we can modify this directly
    if (req.body) {
      const sanitizedBody = sanitize_object(req.body);
      Object.keys(req.body).forEach((key) => {
        delete req.body[key];
      });
      Object.assign(req.body, sanitizedBody);
    }

    // For query and params, we'll sanitize them in the validation functions
    // instead of trying to modify the read-only properties here

    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Sanitize object recursively
 */
function sanitize_object(obj: any): any {
  if (typeof obj === "string") {
    return obj.trim();
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => sanitize_object(item));
  }

  if (obj && typeof obj === "object") {
    const sanitized: any = {};
    for (const [key, value] of Object.entries(obj)) {
      sanitized[key] = sanitize_object(value);
    }
    return sanitized;
  }

  return obj;
}

/**
 * Validate pagination parameters
 */
export const validate_pagination = validate_query({
  page: [{ type: "range", min: 1, message: "Page must be at least 1" }],
  limit: [
    {
      type: "range",
      min: 1,
      max: 100,
      message: "Limit must be between 1 and 100",
    },
  ],
});

/**
 * Validate ID parameter
 */
export const validate_id_param = validate_params({
  id: [
    { type: "required", message: "ID is required" },
    { type: "range", min: 1, message: "ID must be positive" },
  ],
});

/**
 * Validate phone number
 */
export const validate_phone = validate_body({
  phone_number: [
    { type: "required", message: "Phone number is required" },
    { type: "phone", message: "Invalid phone number format" },
  ],
});

/**
 * Validate email
 */
export const validate_email_field = validate_body({
  email: [
    { type: "required", message: "Email is required" },
    { type: "email", message: "Invalid email format" },
  ],
});
