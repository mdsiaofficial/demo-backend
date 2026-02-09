import { Request, Response, NextFunction } from "express";
import {
  LogLevel,
  LogEntry,
  RequestLogData,
  ResponseLogData,
} from "../types/error_types";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";
import path from "path";

// Logger configuration
const LOG_CONFIG = {
  level: (process.env.LOG_LEVEL as LogLevel) || LogLevel.INFO,
  enable_console: true,
  enable_file: true,
  max_file_size: 20 * 1024 * 1024, // 20MB
  max_files: 100,
};

// Create logs directory if it doesn't exist
const logsDir = path.join(process.cwd(), "logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Log level priorities
const LOG_LEVELS = {
  [LogLevel.ERROR]: 0,
  [LogLevel.WARN]: 1,
  [LogLevel.INFO]: 2,
  [LogLevel.DEBUG]: 3,
};

/**
 * Logger class for handling application logging
 */
class Logger {
  private static instance: Logger;
  private logFilePath: string;

  private constructor() {
    // Generate a new log file path for each server start
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    this.logFilePath = path.join(logsDir, `log-${timestamp}.log`);

    // Override console methods to also log to file
    this.overrideConsoleMethods();
  }

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  /**
   * Override console methods to capture all console logs to file
   */
  private overrideConsoleMethods(): void {
    const originalConsoleLog = console.log;
    const originalConsoleInfo = console.info;
    const originalConsoleWarn = console.warn;
    const originalConsoleError = console.error;
    const originalConsoleDebug = console.debug;

    const stringifyArgs = (args: any[]): string => {
      return args
        .map((arg) => {
          if (typeof arg === "string") return arg;
          if (typeof arg === "number" || typeof arg === "boolean")
            return String(arg);
          if (arg === null) return "null";
          if (arg === undefined) return "undefined";
          try {
            return JSON.stringify(arg, null, 2);
          } catch {
            return String(arg);
          }
        })
        .join(" ");
    };

    console.log = (...args: any[]) => {
      originalConsoleLog(...args);
      this.logToFile(LogLevel.INFO, stringifyArgs(args));
    };

    console.info = (...args: any[]) => {
      originalConsoleInfo(...args);
      this.logToFile(LogLevel.INFO, stringifyArgs(args));
    };

    console.warn = (...args: any[]) => {
      originalConsoleWarn(...args);
      this.logToFile(LogLevel.WARN, stringifyArgs(args));
    };

    console.error = (...args: any[]) => {
      originalConsoleError(...args);
      this.logToFile(LogLevel.ERROR, stringifyArgs(args));
    };

    console.debug = (...args: any[]) => {
      originalConsoleDebug(...args);
      this.logToFile(LogLevel.DEBUG, stringifyArgs(args));
    };
  }

  /**
   * Log raw console messages to file
   */
  private logToFile(level: LogLevel, message: string): void {
    if (!LOG_CONFIG.enable_file) return;

    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
    };

    const formatted = this.formatLogEntry(entry);

    try {
      fs.appendFileSync(this.logFilePath, formatted + "\n");
    } catch (error) {
      // Avoid recursion by not using console.error
      const fallbackEntry: LogEntry = {
        level: LogLevel.ERROR,
        message: `Failed to write to log file: ${error}`,
        timestamp: new Date().toISOString(),
      };
      const fallbackFormatted = this.formatLogEntry(fallbackEntry);
      // Try to write fallback to console only
      const originalError = (console as any).originalError || console.error;
      originalError(fallbackFormatted);
    }
  }

  /**
   * Check if log level should be logged
   */
  private shouldLog(level: LogLevel): boolean {
    return LOG_LEVELS[level] <= LOG_LEVELS[LOG_CONFIG.level];
  }

  /**
   * Format log entry
   */
  private formatLogEntry(entry: LogEntry): string {
    const timestamp = entry.timestamp;
    const level = entry.level.toUpperCase().padEnd(5);
    const message = entry.message;
    const metadata = entry.metadata
      ? ` | ${JSON.stringify(entry.metadata)}`
      : "";
    const requestInfo = entry.request_id
      ? ` | Request: ${entry.request_id}`
      : "";
    const userInfo = entry.user_id ? ` | User: ${entry.user_id}` : "";

    return `[${timestamp}] ${level} | ${message}${requestInfo}${userInfo}${metadata}`;
  }

  /**
   * Console logging
   */
  private consoleLog(entry: LogEntry): void {
    if (!LOG_CONFIG.enable_console) return;

    const formatted = this.formatLogEntry(entry);

    switch (entry.level) {
      case LogLevel.ERROR:
        console.log("\n-----------------------------------------------------------------\n")
        console.error(formatted);
        if (entry.error) {
          console.error("Stack trace:", entry.error.stack);
        }
        break;
      case LogLevel.WARN:
        console.log("\n-----------------------------------------------------------------\n")
        console.warn(formatted);
        break;
      case LogLevel.INFO:
        console.log("\n-----------------------------------------------------------------\n")
        console.info(formatted);
        break;
      case LogLevel.DEBUG:
        console.log("\n-----------------------------------------------------------------\n")
        console.debug(formatted);
        break;
    }
  }

  /**
   * File logging
   */
  private fileLog(entry: LogEntry): void {
    if (!LOG_CONFIG.enable_file) return;

    const formatted = this.formatLogEntry(entry);

    try {
      fs.appendFileSync(this.logFilePath, formatted + "\n");
    } catch (error) {
      // Fallback to console if file writing fails
      console.error("Failed to write to log file:", error);
    }
  }

  /**
   * Log message
   */
  log(level: LogLevel, message: string, metadata?: Record<string, any>): void {
    if (!this.shouldLog(level)) return;

    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      metadata,
    };

    this.consoleLog(entry);
    this.fileLog(entry);
  }

  /**
   * Log error
   */
  error(message: string, error?: Error, metadata?: Record<string, any>): void {
    const entry: LogEntry = {
      level: LogLevel.ERROR,
      message,
      timestamp: new Date().toISOString(),
      error,
      metadata,
    };

    this.consoleLog(entry);
    this.fileLog(entry);
  }

  /**
   * Log warning
   */
  warn(message: string, metadata?: Record<string, any>): void {
    this.log(LogLevel.WARN, message, metadata);
  }

  /**
   * Log info
   */
  info(message: string, metadata?: Record<string, any>): void {
    this.log(LogLevel.INFO, message, metadata);
  }

  /**
   * Log debug
   */
  debug(message: string, metadata?: Record<string, any>): void {
    this.log(LogLevel.DEBUG, message, metadata);
  }

  /**
   * Log request
   */
  logRequest(data: RequestLogData): void {
    this.info("Incoming request", {
      method: data.method,
      path: data.path,
      ip: data.ip,
      user_agent: data.user_agent,
      user_id: data.user_id,
      request_id: data.request_id,
    });
  }

  /**
   * Log response
   */
  logResponse(data: ResponseLogData): void {
    const level = data.status_code >= 400 ? LogLevel.WARN : LogLevel.INFO;
    this.log(level, "Request completed", {
      status_code: data.status_code,
      response_time: data.response_time,
      request_id: data.request_id,
      error: data.error?.message,
    });
  }
}

// Export logger instance
export const logger = Logger.getInstance();

/**
 * Generate request ID
 */
export function generateRequestId(): string {
  return uuidv4();
}

/**
 * Request logging middleware
 */
export function requestLogger(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const start_time = Date.now();
  const request_id = generateRequestId();

  // Add request ID to request object
  (req as any).request_id = request_id;

  // Add request ID to response headers
  res.setHeader("X-Request-ID", request_id);

  // Log incoming request
  const request_data: RequestLogData = {
    method: req.method,
    path: req.path,
    query: req.query,
    body: req.body,
    headers: req.headers,
    ip: req.ip || req.connection.remoteAddress || "unknown",
    user_agent: req.get("User-Agent") || "unknown",
    user_id: (req as any).user?.user_id,
    request_id,
    timestamp: new Date().toISOString(),
  };

  logger.logRequest(request_data);

  // Log response when finished
  res.on("finish", () => {
    const end_time = Date.now();
    const response_time = end_time - start_time;

    const response_data: ResponseLogData = {
      status_code: res.statusCode,
      response_time,
      request_id,
      timestamp: new Date().toISOString(),
    };

    logger.logResponse(response_data);
  });

  next();
}

/**
 * Error logging middleware
 */
export function errorLogger(
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const request_id = (req as any).request_id || "unknown";
  const user_id = (req as any).user?.user_id;

  logger.error("Unhandled error", error, {
    request_id,
    user_id,
    method: req.method,
    path: req.path,
    ip: req.ip || req.connection.remoteAddress || "unknown",
  });

  next(error);
}
