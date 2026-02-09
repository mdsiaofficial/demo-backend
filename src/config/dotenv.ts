import dotenv from "dotenv";

dotenv.config();

// Export environment variables for use in the application
export const NODE_ENV = process.env.NODE_ENV || "development";
export const BASE_URL = process.env.BASE_URL || "http://localhost:5000";
export const PORT = process.env.PORT || "5000";
export const CORS_ORIGINS = process.env.CORS_ORIGINS?.split(",") || [
  "http://localhost:3000",
];
export const CLIENT_URL_DEV =
  process.env.CLIENT_URL_DEV || "http://localhost:3000";
export const CLIENT_URL = process.env.CLIENT_URL || "";
export const COOKIE_DOMAIN = process.env.COOKIE_DOMAIN || "localhost";
export const DB_TYPE = process.env.DB_TYPE || "mysql";
export const DB_HOST = process.env.DB_HOST || "localhost";
export const DB_PORT = process.env.DB_PORT || "3306";
export const DB_USERNAME = process.env.DB_USERNAME || "root";
export const DB_PASSWORD = process.env.DB_PASSWORD || "";
export const DB_NAME = process.env.DB_NAME || "demo_db";
export const JWT_SECRET =
  process.env.JWT_SECRET ||
  "qwertyuiop1234567890asdfghjkl1234567890zxcvbnm1234567890";
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
export const SMS_API_DOMAIN = process.env.SMS_API_DOMAIN;
export const SMS_API = process.env.SMS_API;
export const SMS_SENDER_ID = process.env.SMS_SENDER_ID;
