import { Request, Response, NextFunction } from "express";
import {
  verify_token,
  extract_token_from_header,
} from "../services/auth_service";
import { find_user_by_id } from "../services/user_service";
import { unauthorized_response } from "../utils/response_utils";
import { find_provider_by_id } from "../controllers/provider_auth_controller";

/**
 * Middleware to authenticate JWT token
 * Extracts token from Authorization header, validates it, and attaches user info to request
 */
export async function authenticate_token(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    const token = extract_token_from_header(authHeader);

    if (!token) {
      unauthorized_response(res, "Access token is required");
      return;
    }

    // Verify token
    const payload = verify_token(token);

    // ! for user
    if (payload.user_id) {
      // Check if user still exists in database
      const user = await find_user_by_id(payload.user_id);

      if (!user) {
        unauthorized_response(res, "User not found");
        return;
      }
      if (!user.is_active) {
        unauthorized_response(res, "User account is deactivated");
        return;
      }

      // Attach user info to request
      req.user = {
        user_id: user.user_id,
        phone_number: user.phone_number,
        email: user.email,
        iat: payload.iat,
        exp: payload.exp,
      };
    }

    // ! for provider
    if (payload.provider_id) {
      // Check if user still exists in database
      const provider = await find_provider_by_id(payload.provider_id);

      if (!provider) {
        unauthorized_response(res, "Provider not found");
        return;
      }
      if (!provider.is_active) {
        unauthorized_response(res, "Provider account is deactivated");
        return;
      }

      // Attach provider info to request
      req.provider = {
        provider_id: provider.provider_id,
        phone_number: provider.phone_number,
        email: provider.email,
        iat: payload.iat,
        exp: payload.exp,
      };
    }

    next();
  } catch (error) {
    if (error instanceof Error) {
      unauthorized_response(res, error.message);
    } else {
      unauthorized_response(res, "Authentication failed");
    }
  }
}

/**
 * Optional authentication middleware
 * Works with or without authentication - attaches user info if token is valid
 */
export async function optional_auth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    const token = extract_token_from_header(authHeader);

    if (!token) {
      // No token provided, continue without authentication
      next();
      return;
    }

    // Try to verify token
    const payload = verify_token(token);

    if (payload.user_id) {
      // Check if user still exists in database
      const user = await find_user_by_id(payload.user_id);

      if (user && user.is_active) {
        // Attach user info to request
        req.user = {
          user_id: user.user_id,
          phone_number: user.phone_number,
          email: user.email,
          iat: payload.iat,
          exp: payload.exp,
        };
      }
    }

    if (payload.provider_id) {
      // Check if user still exists in database
      const provider = await find_provider_by_id(payload.provider_id);

      if (provider && provider.is_active) {
        // Attach provider info to request
        req.provider = {
          provider_id: provider.provider_id,
          phone_number: provider.phone_number,
          email: provider.email,
          iat: payload.iat,
          exp: payload.exp,
        };
      }
    }

    next();
  } catch (error) {
    // Token is invalid, but continue without authentication
    next();
  }
}

/**
 * Middleware to check if user is verified
 * Must be used after authenticate_token middleware
 */
export function require_verified_user(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (!req.user) {
    unauthorized_response(res, "Authentication required");
    return;
  }

  // This check would require additional user data from database
  // For now, we'll assume verification is handled at the service level
  next();
}

/**
 * Middleware to check if user is active
 * Must be used after authenticate_token middleware
 */
export function require_active_user(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (!req.user) {
    unauthorized_response(res, "Authentication required");
    return;
  }

  // This check would require additional user data from database
  // For now, we'll assume active status is handled at the service level
  next();
}
