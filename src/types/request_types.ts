import { Request } from "express";
import { JWTPayload } from "./auth_types";

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

export interface AuthenticatedRequest extends Request {
  user?: JWTPayload;
}

export interface OptionalAuthRequest extends Request {
  user?: JWTPayload;
}
