import { z } from "zod";
import {
  validate_phone_number,
  validate_email,
} from "../utils/validation_utils";

// Custom validation for phone number using existing utility
const phoneSchema = z.string().refine((phone) => validate_phone_number(phone), {
  message:
    "Invalid phone number format. Use Bangladesh format (e.g., 01XXXXXXXXX)",
});

// Verification status enum schema
const verificationStatusEnum = z.enum([
  "unverified",
  "pending",
  "rejected",
  "verified",
]);

// Gender enum schema
const genderEnum = z.enum(["male", "female", "other"]);

// Custom validation for email using existing utility
const emailSchema = z.email().refine((email) => validate_email(email), {
  message: "Invalid email format",
});

// Schema for updating user profile
export const updateProfileSchema = z
  .object({
    first_name: z.string().min(2).max(100).optional(),
    last_name: z.string().min(2).max(100).optional(),
    email: emailSchema.optional(),
    phone_number: phoneSchema.optional(),
    user_avatar: z.string().url().optional(),

    // Personal Information
    gender: genderEnum.optional(),
    date_of_birth: z.string().date().optional(),
    height: z.string().min(1).max(10).optional(),
    weight: z.string().min(1).max(10).optional(),
    // Accept "true"/"false" (string) or boolean, always return boolean
    is_active: z.preprocess((val) => {
      if (typeof val === "string") {
        const v = val.trim().toLowerCase();
        if (v === "true") return true;
        if (v === "false") return false;
        return val;
      }
      return val;
    }, z.boolean().optional()),
    // Accept "true"/"false" (string) or boolean, always return boolean
    is_verified: z.preprocess((val) => {
      if (typeof val === "string") {
        const v = val.trim().toLowerCase();
        if (v === "true") return true;
        if (v === "false") return false;
        return val;
      }
      return val;
    }, z.boolean().optional()),
    verification_status: verificationStatusEnum.optional(),
    // Accept string input and convert to number for integer arrival time
    approximate_arrival_time: z.preprocess((val) => {
      if (typeof val === "string") {
        const v = val.trim();
        if (v === "") return undefined;
        const n = Number(v);
        return Number.isNaN(n) ? val : n;
      }
      return val;
    }, z.number().int().min(0).optional()),
    // Accept string input and convert to number for balance (allows decimals)
    balance: z.preprocess((val) => {
      if (typeof val === "string") {
        const v = val.trim();
        if (v === "") return undefined;
        const n = Number(v);
        return Number.isNaN(n) ? val : n;
      }
      return val;
    }, z.number().optional()),

    // Address fields
    division_id: z.preprocess((val) => {
      if (typeof val === "string") {
        const v = val.trim();
        if (v === "") return undefined;
        const n = parseInt(v);
        return isNaN(n) ? val : n;
      }
      return val;
    }, z.number().int().positive().optional()),
    district_id: z.preprocess((val) => {
      if (typeof val === "string") {
        const v = val.trim();
        if (v === "") return undefined;
        const n = parseInt(v);
        return isNaN(n) ? val : n;
      }
      return val;
    }, z.number().int().positive().optional()),
    subdistrict_id: z.preprocess((val) => {
      if (typeof val === "string") {
        const v = val.trim();
        if (v === "") return undefined;
        const n = parseInt(v);
        return isNaN(n) ? val : n;
      }
      return val;
    }, z.number().int().positive().optional()),
    street_address: z.string().max(1000).optional(),
  })
  .refine(
    (data) => {
      if (
        (data.first_name !== undefined && data.last_name === undefined) ||
        (data.last_name !== undefined && data.first_name === undefined)
      ) {
        return false;
      }
      return true;
    },
    {
      message: "Both first_name and last_name must be provided together",
      path: ["name"],
    },
  );

// Schema for updating phone number
export const updatePhoneNumberSchema = z.object({
  new_phone_number: phoneSchema,
});

// Schema for getting all users with pagination
export const getAllUsersSchema = z.object({
  page: z.preprocess((val) => {
    if (typeof val === "string") {
      const n = parseInt(val);
      return isNaN(n) ? val : n;
    }
    return val;
  }, z.number().int().positive().default(1)),
  limit: z.preprocess((val) => {
    if (typeof val === "string") {
      const n = parseInt(val);
      return isNaN(n) ? val : n;
    }
    return val;
  }, z.number().int().min(1).max(100).default(10)),
  search: z.string().optional(),
  is_active: z.preprocess((val) => {
    if (typeof val === "string") {
      const v = val.trim().toLowerCase();
      if (v === "true") return true;
      if (v === "false") return false;
      return val;
    }
    return val;
  }, z.boolean().optional()),
  is_verified: z.preprocess((val) => {
    if (typeof val === "string") {
      const v = val.trim().toLowerCase();
      if (v === "true") return true;
      if (v === "false") return false;
      return val;
    }
    return val;
  }, z.boolean().optional()),
  provider_category: z.string().optional(),
  provider_category_id: z.preprocess((val) => {
    if (typeof val === "string") {
      const n = parseInt(val);
      return isNaN(n) ? val : n;
    }
    return val;
  }, z.number().optional()),
  balance: z.int().optional(),
  sort_order: z.enum(["ASC", "DESC"]).default("DESC"),
});

// Type exports for use in controllers
export type UpdateProfileRequest = z.infer<typeof updateProfileSchema>;
export type UpdatePhoneNumberRequest = z.infer<typeof updatePhoneNumberSchema>;
export type GetAllUsersRequest = z.infer<typeof getAllUsersSchema>;
