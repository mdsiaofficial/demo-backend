/**
 * Validate Bangladesh phone number format
 * Supports formats: +8801XXXXXXXXX, 01XXXXXXXXX, 1XXXXXXXXX
 * @param phone_number - Phone number to validate
 * @returns Boolean indicating if phone number is valid
 */
export function validate_phone_number(phone_number: string): boolean {
  // Remove any spaces, dashes, or other separators
  const cleanPhone = phone_number.replace(/[\s\-\(\)]/g, "");

  // Bangladesh phone number patterns
  const patterns = [
    // /^\+8801[3-9]\d{8}$/, // +8801XXXXXXXXX
    // /^8801[3-9]\d{8}$/,   // 8801XXXXXXXXX
    /^01[3-9]\d{8}$/, // 01XXXXXXXXX
    // /^1[3-9]\d{8}$/,      // 1XXXXXXXXX
  ];

  return patterns.some((pattern) => pattern.test(cleanPhone));
}

/**
 * Validate email format
 * @param email - Email to validate
 * @returns Boolean indicating if email is valid
 */
export function validate_email(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate full name
 * @param full_name - Full name to validate
 * @returns Object with validation result and message
 */
export function validate_full_name(
  first_name: string,
  last_name: string,
): { isValid: boolean; message: string } {
  if (!first_name || first_name.trim().length === 0) {
    return { isValid: false, message: "First name is required" };
  }

  if (first_name.trim().length < 2) {
    return {
      isValid: false,
      message: "First name must be at least 2 characters long",
    };
  }

  if (first_name.trim().length > 100) {
    return {
      isValid: false,
      message: "First name must be less than 100 characters",
    };
  }

  // Check for valid characters (letters, spaces, dots, hyphens)
  const nameRegex = /^[a-zA-Z\s\.\-]+$/;
  if (!nameRegex.test(first_name.trim())) {
    return {
      isValid: false,
      message: "First name can only contain letters, spaces, dots, and hyphens",
    };
  }

  if (!last_name || last_name.trim().length === 0) {
    return { isValid: false, message: "Last name is required" };
  }

  if (last_name.trim().length < 2) {
    return {
      isValid: false,
      message: "Last name must be at least 2 characters long",
    };
  }

  return { isValid: true, message: "Full name is valid" };
}

/**
 * Sanitize phone number to standard format
 * @param phone_number - Phone number to sanitize
 * @returns Sanitized phone number
 */
export function sanitize_phone_number(phone_number: string): string {
  // Remove any spaces, dashes, or other separators
  let cleanPhone = phone_number.replace(/[\s\-\(\)]/g, "");

  // If it starts with +880, keep it
  if (cleanPhone.startsWith("+880")) {
    return cleanPhone;
  }

  // If it starts with 880, add +
  if (cleanPhone.startsWith("880")) {
    return "+" + cleanPhone;
  }

  // If it starts with 0, replace with +880
  if (cleanPhone.startsWith("0")) {
    return "+880" + cleanPhone.substring(1);
  }

  // If it starts with 1, add +880
  if (cleanPhone.startsWith("1")) {
    return "+880" + cleanPhone;
  }

  return cleanPhone;
}
