/**
 * All Types and Enums in SMS API
 *
 * This file contains all the types, enums, and interfaces used throughout the SMS API application.
 * Generated from comprehensive analysis of the entire codebase.
 */

// =============================================================================
// ENUMS
// =============================================================================

// TypeScript Enums
enum ImageCategory {
  USER_AVATAR = "user_avatar",
}

enum LogLevel {
  ERROR = "error",
}

type VerificationStatus = "pending" | "verified" | "rejected" | "expired";

type BloodGroup = "O+" | "O-" | "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-";

type Gender = "male" | "female" | "other";

type GuardianRelation =
  | "father"
  | "mother"
  | "husband"
  | "wife"
  | "brother"
  | "sister"
  | "other";

//! Zod Validation Enums
type SortBy = "created_at" | "updated_at";
type SortOrder = "ASC" | "DESC";

// =============================================================================
// VALIDATION SCHEMA TYPES
// =============================================================================

// Auth Types
interface RegisterRequest {
  phone_number: string;
  password: string; // min 6 chars
  referred_by?: string;
}

interface VerifyOTPRequest {
  phone_number: string;
  otp_code: string; // 6 chars
  referred_by?: string; // 10 chars
}

interface ResendOTPRequest {
  phone_number: string;
}

interface LoginRequest {
  phone_number: string;
  password: string; // min 6 chars
}

// Profile Types
interface UpdateProfileRequest {
  first_name?: string; // 2-100 chars
  last_name?: string; // 2-100 chars
  date_of_birth?: string; // YYYY-MM-DD format
  gender?: Gender;
}

interface UpdatePhoneNumberRequest {
  new_phone_number: string;
  otp_code: string; // 6 chars
}

interface GetAllUsersRequest {
  page?: number; // default 1
  limit?: number; // default 10
  search?: string;
  is_active?: boolean;
  sort_by?: SortBy; // default 'created_at'
  sort_order?: SortOrder; // default 'DESC'
}

// =============================================================================
// TYPE DEFINITIONS (from types/*.ts)
// =============================================================================

// Auth Types
interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    user: {
    };
    token?: string;
  };
}

interface JWTPayload {
  id?: number;
  phone_number: string;
  email?: string;
  iat?: number;
  exp?: number;
  aud?: string;
  iss?: string;
}

interface OTPResponse {
  success: boolean;
  message: string;
  data?: {
    phone_number: string;
    expires_in: number;
    can_resend_after: number;
  };
}

interface VerifyOTPResponse {
  success: boolean;
  message: string;
  data?: {
    user: {
      id: number;
      phone_number: string;
      email?: string;
    };
    token: string;
  };
}

// Error Types
interface ErrorResponse {
  success: false;
  message: string;
  errors?: ValidationErrorDetail[];
  timestamp?: string;
}

interface ValidationErrorDetail {
  field: string;
  message: string;
  value?: any;
}

interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: ValidationErrorDetail[];
  timestamp?: string;
  path?: string;
  method?: string;
}

interface ValidationRule {
  type:
    | "required"
    | "email"
    | "phone"
    | "otp"
    | "length"
    | "range"
    | "pattern"
    | "custom";
  field: string;
  value?: any;
  min?: number;
  max?: number;
  pattern?: string;
  customValidator?: Function;
}

interface ValidationSchema {
  [field: string]: ValidationRule[];
}

interface ValidationResult {
  isValid: boolean;
  errors: ValidationErrorDetail[];
}

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: Date;
  data?: any;
  user_id?: number;
  request_id?: string;
}

interface RequestLogData {
  method: string;
  url: string;
  user_agent?: string;
  ip_address?: string;
  user_id?: number;
  duration?: number;
}

interface ResponseLogData {
  status_code: number;
  content_length?: number;
  error?: string;
}

// Image Types
interface ImageUploadOptions {
  maxFileSize?: number;
  allowedTypes?: string[];
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
}

interface ImageConfig {
  fieldName: string;
  maxCount?: number;
  destination: string;
  filename?: Function;
  limits?: { fileSize?: number };
}

interface UploadedImageInfo {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  destination: string;
  filename: string;
  path: string;
  size: number;
}

interface ImageOperationResult {
  success: boolean;
  message: string;
  data?: UploadedImageInfo;
  error?: string;
}

interface ImageDeleteResult {
  success: boolean;
  message: string;
  deletedFiles?: string[];
}

interface ImageUpdateResult {
  success: boolean;
  message: string;
  oldImage?: string;
  newImage?: string;
}

interface ImageCategoryConfig {
  [ImageCategory.USER_AVATAR]: ImageConfig;
}

interface MulterFileExtended extends Express.Multer.File {
  category?: ImageCategory;
}

// Profile Types
interface UserProfileResponse {
  user_id: number;
  phone_number: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  date_of_birth?: string;
  gender?: Gender;
  is_active: boolean;
  is_verified: boolean;
  balance: number;
  user_avatar?: string;
  refer_code: string;
  referred_by?: string;
  created_at: Date;
  updated_at: Date;
}

interface ProfileUpdateResponse {
  user_id: number;
  first_name?: string;
  last_name?: string;
  date_of_birth?: string;
  gender?: Gender;
  updated_at: Date;
}

interface PhoneUpdateResponse {
  user_id: number;
  phone_number: string;
  updated_at: Date;
}

interface ProfileValidationError {
  field: string;
  message: string;
  value?: any;
}

// Request Types
interface AuthenticatedRequest extends Express.Request {
  user?: JWTPayload;
}

interface OptionalAuthRequest extends Express.Request {
  user?: JWTPayload;
}

// =============================================================================
// SERVICE DTOs AND INTERFACES
// =============================================================================

// Common Service Types
interface PaginationOptions {
  page: number;
  limit: number;
  sort_by?: string;
  sort_order?: SortOrder;
}

interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

// Post Interaction Service
interface ViewMetadata {
  ip_address?: string;
  user_agent?: string;
  referrer?: string;
  session_id?: string;
}

// =============================================================================
// UTILITY INTERFACES
// =============================================================================

// Response Utils
interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: ValidationErrorDetail[];
  timestamp?: string;
}

// Rate Limit Middleware
interface RateLimitConfig {
  windowMs: number;
  max: number;
  message?: string;
  standardHeaders?: boolean;
  legacyHeaders?: boolean;
}

interface RateLimitStore {
  [key: string]: {
    resetTime: number;
    remaining: number;
  };
}

enum TransactionStatus {
  PENDING = "pending",
  SUCCESS = "success",
  FAILED = "failed",
  CANCELLED = "cancelled",
}

enum PaymentMethod {
  TBA = "TBA",
  BKASH = "bkash",
  NAGAD = "nagad",
  MCASH = "mcash",
  ROCKET = "rocket",
  UPAY = "upay",
  VISA = "visa",
  MASTERCARD = "mastercard",
}

// =============================================================================
// TYPE S SUMMARY
// =============================================================================

/**
 * SUMMARY:
 *
 * Enums: 23 total
 * - TypeScript Enums: 2 (ImageCategory, LogLevel)
 * - Model Enums: 17 (TypeORM enum types)
 * - Zod Validation Enums: 4 (SortByAuth, SortOrder, CertificateSortBy, etc.)
 *
 * Types: 43 validation schema types
 * Interfaces: 72 total
 * - Auth Types: 8
 * - Error Types: 8
 * - Image Types: 8
 * - Profile Types: 6
 * - Request Types: 2
 * - Service DTOs: 30+
 * - Utility Interfaces: 10+
 */
