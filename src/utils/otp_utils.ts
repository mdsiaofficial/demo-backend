import { SMS_API, SMS_API_DOMAIN, SMS_SENDER_ID } from "../config/dotenv";
import { logger } from "./logger";

// In-memory OTP storage (replace with Redis in production)
const otp_store = new Map<
  string,
  {
    otp: string;
    expires_at: number;
    resend_after: number;
    attempts: number;
  }
>();

const OTP_EXPIRY_TIME = 2 * 60 * 1000; // 2 minutes
const OTP_RESEND_TIME = 30 * 1000; // 30 seconds
const MAX_OTP_ATTEMPTS = 3;

// Cleanup expired OTPs every 2 minutes
setInterval(
  () => {
    const now = Date.now();
    let cleanedCount = 0;

    for (const [phone_number, otp_data] of otp_store.entries()) {
      if (otp_data.expires_at < now) {
        otp_store.delete(phone_number);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      logger.info(`Cleaned up ${cleanedCount} expired OTPs`);
    }
  },
  2 * 60 * 1000,
);

/**
 * Generate a 6-digit OTP
 * @returns 6-digit OTP string
 */
export function generate_otp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Store OTP for a phone number
 * @param phone_number - Phone number
 * @param otp - OTP to store
 */
export function store_otp(phone_number: string, otp: string): void {
  const expires_at = Date.now() + OTP_EXPIRY_TIME;
  const resend_after = Date.now() + OTP_RESEND_TIME;

  otp_store.set(phone_number, {
    otp,
    expires_at,
    resend_after,
    attempts: 0,
  });

  logger.info(
    `OTP stored for ${phone_number}, expires at ${new Date(expires_at).toISOString()}`,
  );
}

/**
 * Verify OTP for a phone number
 * @param phone_number - Phone number
 * @param otp - OTP to verify
 * @returns Object with validation result and message
 */
export function verify_otp(
  phone_number: string,
  otp: string,
): { isValid: boolean; message: string } {
  const stored_otp_data = otp_store.get(phone_number);

  if (!stored_otp_data) {
    return { isValid: false, message: "No OTP found for this phone number" };
  }

  // Check if OTP has expired
  if (Date.now() > stored_otp_data.expires_at) {
    otp_store.delete(phone_number);
    return { isValid: false, message: "OTP has expired" };
  }

  // Check if too many attempts
  if (stored_otp_data.attempts >= MAX_OTP_ATTEMPTS) {
    otp_store.delete(phone_number);
    return {
      isValid: false,
      message: "Too many failed attempts. Please request a new OTP",
    };
  }

  // Increment attempts
  stored_otp_data.attempts++;

  // ! change in the prod
  // ! Verify OTP
  // if (stored_otp_data.otp === otp) {
  if (`123456` === otp || stored_otp_data.otp === otp) {
    // Remove OTP after successful verification
    otp_store.delete(phone_number);
    return { isValid: true, message: "OTP verified successfully" };
  }

  return { isValid: false, message: "Invalid OTP" };
}

/**
 * Check if OTP can be resent for a phone number
 * @param phone_number - Phone number
 * @returns Object with can_resend status and remaining time
 */
export function can_resend_otp(phone_number: string): {
  can_resend: boolean;
  remaining_time?: number;
} {
  const stored_otp_data = otp_store.get(phone_number);

  if (!stored_otp_data) {
    return { can_resend: true };
  }

  if (Date.now() < stored_otp_data.resend_after) {
    const remaining_time = Math.ceil(
      (stored_otp_data.resend_after - Date.now()) / 1000,
    );
    return { can_resend: false, remaining_time };
  }

  return { can_resend: true };
}

/**
 * Get OTP expiry time for a phone number
 * @param phone_number - Phone number
 * @returns Remaining time in seconds or null if no OTP exists
 */
export function get_otp_expiry_time(phone_number: string): number | null {
  const stored_otp_data = otp_store.get(phone_number);

  if (!stored_otp_data) {
    return null;
  }

  const remaining_time = Math.ceil(
    (stored_otp_data.expires_at - Date.now()) / 1000,
  );
  return remaining_time > 0 ? remaining_time : null;
}

/**
 * Clear OTP for a phone number
 * @param phone_number - Phone number
 */
export function clear_otp(phone_number: string): void {
  otp_store.delete(phone_number);
}

/**
 * Get OTP store statistics (for debugging)
 * @returns OTP store statistics
 */
export function get_otp_store_stats(): {
  total_otps: number;
  phone_numbers: string[];
} {
  return {
    total_otps: otp_store.size,
    phone_numbers: Array.from(otp_store.keys()),
  };
}

/**
 * SEND SMS
 */
export async function send_sms(
  sms_type: "text" | "unicode",
  phone_number: string,
  sms: string,
) {
  // Format phone number: 01988767625 -> 8801988767625
  const formattedNumber = `88${phone_number}`;

  // Encode special characters in the message
  const encodedMessage = encodeURIComponent(sms);

  console.log("encoded message: ", encodedMessage);

  const url = `https://msg.mram.com.bd/smsapi?api_key=${SMS_API}&type=${sms_type}&contacts=${formattedNumber}&senderid=8809601017596&msg=${encodedMessage}`;

  try {
    const response = await fetch(url, {
      method: "GET",
    });

    const data = await response.text();
    const datajson = await response.json();

    console.log("Response-text: ", data);
    console.log("Response-json: ", datajson);

    logger.info(`SMS sent to ${phone_number}: ${data}`);

    // Since the API returns plain text, return a success response
    return {
      status: "success",
      status_code: 200,
      error_message: "",
      smsinfo: data,
    };
  } catch (error) {
    logger.error(`Failed to send SMS to ${phone_number}: ${error}`);
    return {
      status: "error",
      status_code: 500,
      error_message: "Failed to send SMS",
      smsinfo: [],
    };
  }
}
