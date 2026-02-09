export interface RegisterRequest {
  phone_number: string;
  password: string;
  referred_by?: string;
}

export interface VerifyOTPRequest {
  phone_number: string;
  otp_code: string;
}

export interface ResendOTPRequest {
  phone_number: string;
}

export interface LoginRequest {
  phone_number: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    user: {
      id: number;
      phone_number: string;
      email?: string;
      first_name: string;
      last_name: string;
      is_active: boolean;
      is_verified: boolean;
      balance?: number;
      user_avatar?: string;
      refer_code?: string;
      referred_by?: string;
      created_at: Date;
      updated_at: Date;
    };
    token?: string;
  };
}

export interface JWTPayload {
  id?: number;
  phone_number: string;
  email?: string;
  iat?: number;
  exp?: number;
  aud?: string;
  iss?: string;
}

export interface OTPResponse {
  success: boolean;
  message: string;
  data?: {
    phone_number: string;
    expires_in: number;
    can_resend_after: number;
  };
}

export interface VerifyOTPResponse {
  success: boolean;
  message: string;
  data?: {
    user: {
      id: number;
      phone_number: string;
      email?: string;
      first_name?: string;
      last_name?: string;
      is_active: boolean;
      is_verified: boolean;
    };
    token: string;
  };
}
