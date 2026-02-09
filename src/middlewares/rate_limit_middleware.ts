import { Request, Response, NextFunction } from "express";
import { error_response } from "../utils/response_utils";

interface RateLimitConfig {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Maximum requests per window
  message?: string;
  statusCode?: number;
}

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

// In-memory store for rate limiting (use Redis in production)
const rate_limit_store: RateLimitStore = {};

/**
 * Create rate limiting middleware
 * @param config - Rate limiting configuration
 * @returns Middleware function
 */
export function create_rate_limiter(config: RateLimitConfig) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = get_client_key(req);
    const now = Date.now();

    // Get or create client record
    if (!rate_limit_store[key]) {
      rate_limit_store[key] = {
        count: 0,
        resetTime: now + config.windowMs,
      };
    }

    const client = rate_limit_store[key];

    // Reset counter if window has expired
    if (now > client.resetTime) {
      client.count = 0;
      client.resetTime = now + config.windowMs;
    }

    // Check if limit exceeded
    if (client.count >= config.maxRequests) {
      const retryAfter = Math.ceil((client.resetTime - now) / 1000);

      res.setHeader("Retry-After", retryAfter.toString());
      res.setHeader("X-RateLimit-Limit", config.maxRequests.toString());
      res.setHeader("X-RateLimit-Remaining", "0");
      res.setHeader(
        "X-RateLimit-Reset",
        new Date(client.resetTime).toISOString(),
      );

      return error_response(
        res,
        config.message || "Too many requests, please try again later",
        config.statusCode || 429,
      );
    }

    // Increment counter
    client.count++;

    // Set headers
    res.setHeader("X-RateLimit-Limit", config.maxRequests.toString());
    res.setHeader(
      "X-RateLimit-Remaining",
      (config.maxRequests - client.count).toString(),
    );
    res.setHeader(
      "X-RateLimit-Reset",
      new Date(client.resetTime).toISOString(),
    );

    next();
  };
}

/**
 * Get client identifier for rate limiting
 * @param req - Express request object
 * @returns Client key
 */
function get_client_key(req: Request): string {
  // Use IP address as primary identifier
  const ip = req.ip || req.connection.remoteAddress || "unknown";

  // For auth endpoints, use phone number if available
  if (req.path.includes("/auth") && req.body?.phone_number) {
    return `auth:${req.body.phone_number}`;
  }

  return `ip:${ip}`;
}

/**
 * Clean up expired rate limit records
 */
function cleanup_rate_limits() {
  const now = Date.now();
  const keys = Object.keys(rate_limit_store);

  for (const key of keys) {
    if (rate_limit_store[key].resetTime < now) {
      delete rate_limit_store[key];
    }
  }
}

// Clean up expired records every 5 minutes
setInterval(cleanup_rate_limits, 5 * 60 * 1000);

/**
 * Rate limiting configurations
 */
export const rate_limit_configs = {
  // Auth endpoints: 50 requests per minute (increased by 10x)
  auth: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 50,
    message: "Too many authentication attempts, please try again later",
  },

  // OTP requests: 30 requests per 5 minutes (increased by 10x)
  otp: {
    windowMs: 5 * 60 * 1000, // 5 minutes
    maxRequests: 30,
    message: "Too many OTP requests, please wait before requesting another OTP",
  },

  // General API: 1000 requests per minute (increased by 10x)
  general: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 1000,
    message: "Too many requests, please try again later",
  },

  // Product endpoints: 2000 requests per minute (increased by 10x)
  products: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 2000,
    message: "Too many product requests, please try again later",
  },

  // Cart endpoints: 500 requests per minute (increased by 10x)
  cart: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 500,
    message: "Too many cart operations, please try again later",
  },

  // Order endpoints: 300 requests per minute (increased by 10x)
  orders: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 300,
    message: "Too many order operations, please try again later",
  },

  // User profile endpoints: 200 requests per minute (increased by 10x)
  profile: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 200,
    message: "Too many profile operations, please try again later",
  },
};

/**
 * Pre-configured rate limiters
 */
export const rate_limiters = {
  auth: create_rate_limiter(rate_limit_configs.auth),
  otp: create_rate_limiter(rate_limit_configs.otp),
  general: create_rate_limiter(rate_limit_configs.general),
  products: create_rate_limiter(rate_limit_configs.products),
  cart: create_rate_limiter(rate_limit_configs.cart),
  orders: create_rate_limiter(rate_limit_configs.orders),
  profile: create_rate_limiter(rate_limit_configs.profile),
};

/**
 * Dynamic rate limiter for specific endpoints
 * @param endpoint - Endpoint name
 * @returns Rate limiter middleware
 */
export function get_rate_limiter(endpoint: string) {
  const config =
    rate_limit_configs[endpoint as keyof typeof rate_limit_configs];
  if (!config) {
    return rate_limiters.general;
  }
  return create_rate_limiter(config);
}

/**
 * OTP-specific rate limiter with phone number tracking
 */
export const otp_rate_limiter = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const phone_number = req.body?.phone_number;

  if (!phone_number) {
    return error_response(
      res,
      "Phone number is required for OTP requests",
      400,
    );
  }

  const key = `otp:${phone_number}`;
  const now = Date.now();
  const windowMs = rate_limit_configs.otp.windowMs;
  const maxRequests = rate_limit_configs.otp.maxRequests;

  // Get or create phone record
  if (!rate_limit_store[key]) {
    rate_limit_store[key] = {
      count: 0,
      resetTime: now + windowMs,
    };
  }

  const record = rate_limit_store[key];

  // Reset counter if window has expired
  if (now > record.resetTime) {
    record.count = 0;
    record.resetTime = now + windowMs;
  }

  // Check if limit exceeded
  if (record.count >= maxRequests) {
    const retryAfter = Math.ceil((record.resetTime - now) / 1000);

    res.setHeader("Retry-After", retryAfter.toString());
    res.setHeader("X-RateLimit-Limit", maxRequests.toString());
    res.setHeader("X-RateLimit-Remaining", "0");
    res.setHeader(
      "X-RateLimit-Reset",
      new Date(record.resetTime).toISOString(),
    );

    return error_response(
      res,
      `Too many OTP requests for ${phone_number}, please wait ${retryAfter} seconds before requesting another OTP`,
      429,
    );
  }

  // Increment counter
  record.count++;

  // Set headers
  res.setHeader("X-RateLimit-Limit", maxRequests.toString());
  res.setHeader(
    "X-RateLimit-Remaining",
    (maxRequests - record.count).toString(),
  );
  res.setHeader("X-RateLimit-Reset", new Date(record.resetTime).toISOString());

  next();
};

/**
 * Reset rate limit for a specific client (for testing/admin purposes)
 * @param key - Client key to reset
 */
export function reset_rate_limit(key: string) {
  delete rate_limit_store[key];
}

/**
 * Get rate limit status for a client
 * @param req - Express request object
 * @returns Rate limit status
 */
export function get_rate_limit_status(req: Request) {
  const key = get_client_key(req);
  const record = rate_limit_store[key];

  if (!record) {
    return {
      remaining: rate_limit_configs.general.maxRequests,
      reset: new Date(
        Date.now() + rate_limit_configs.general.windowMs,
      ).toISOString(),
      limit: rate_limit_configs.general.maxRequests,
    };
  }

  return {
    remaining: Math.max(
      0,
      rate_limit_configs.general.maxRequests - record.count,
    ),
    reset: new Date(record.resetTime).toISOString(),
    limit: rate_limit_configs.general.maxRequests,
  };
}
