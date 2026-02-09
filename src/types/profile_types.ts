export interface UserProfileResponse {
  user_id: number;
  phone_number: string;
  email?: string;
  first_name: string;
  last_name: string;
  user_avatar?: string;
  gender?: "male" | "female" | "other";
  date_of_birth?: string;
  height?: string;
  weight?: string;
  is_active: boolean;
  is_verified: boolean;
  verification_status?: "unverified" | "pending" | "rejected" | "verified";
  balance?: number;
  refer_code?: string;
  referred_by?: string;
  created_at: Date;
  updated_at: Date;
  last_login_at?: Date;
}

export interface UpdateProfileRequest {
  first_name?: string;
  last_name?: string;
  email?: string;
  balance?: number;
  user_avatar?: string;
  phone_number?: string;
  is_verified?: boolean;
  verification_status?: "unverified" | "pending" | "rejected" | "verified";
  // Personal Information
  gender?: "male" | "female" | "other";
  date_of_birth?: string;
  height?: string;
  weight?: string;
  // Address Information
  division_id?: number;
  district_id?: number;
  subdistrict_id?: number;
  street_address?: string;
}

export interface UpdatePhoneNumberRequest {
  new_phone_number: string;
}

export interface ProfileUpdateResponse {
  user_id: number;
  phone_number: string;
  email?: string;
  first_name: string;
  last_name: string;
  user_avatar?: string;
  gender?: "male" | "female" | "other";
  date_of_birth?: string;
  height?: string;
  weight?: string;
  is_active: boolean;
  is_verified: boolean;
  verification_status?: "unverified" | "pending" | "rejected" | "verified";
  balance?: number;
  refer_code?: string;
  referred_by?: string;
  updated_at: Date;
  message: string;
}

export interface PhoneUpdateResponse {
  user_id: number;
  phone_number: string;
  message: string;
  updated_at: Date;
}

export interface ProfileValidationError {
  field: string;
  message: string;
  value?: any;
}
