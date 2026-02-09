import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import path from "path";
import routes from "./routes";
import { requestLogger, errorLogger } from "./utils/logger";
import {
  globalErrorHandler,
  notFoundHandler,
  gracefulShutdownHandler,
  unhandledRejectionHandler,
  uncaughtExceptionHandler,
} from "./middlewares/error_middleware";
import { NODE_ENV, PORT } from "./config/dotenv";

const app = express();

// Core middlewares
app.use(helmet());
app.use(
  cors({
    origin: "*",
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Logging and monitoring middlewares
app.use(requestLogger);

// Serve static files (e.g., images) from the 'uploads' directory with security headers
app.use(
  "/uploads",
  express.static(path.join(__dirname, "../uploads"), {
    setHeaders: (res, file_path) => {
      // Set cache headers for images
      if (
        file_path.endsWith(".jpg") ||
        file_path.endsWith(".jpeg") ||
        file_path.endsWith(".png") ||
        file_path.endsWith(".webp")
      ) {
        res.setHeader("Cache-Control", "public, max-age=31536000"); // 1 year cache
        res.setHeader("X-Content-Type-Options", "nosniff");
      }
    },
  }),
);

// API routes
app.get("/", async (req, res) => {
  try {
    // const dbConnection = DatabaseConnection.getInstance();
    // const dbStatus = dbConnection.isConnectionActive() ? 'connected' : 'disconnected';
    const memoryUsage = process.memoryUsage();
    const uptimeSeconds = process.uptime();

    res.status(200).json({
      message: "SMS Api is running",
      status: "ok",
      timestamp: new Date().toISOString(),
      // database: dbStatus,
      environment: NODE_ENV || "development",
      port: PORT || 5000,
      uptime_seconds: Math.round(uptimeSeconds),
      memory: {
        rss: memoryUsage.rss,
        heapTotal: memoryUsage.heapTotal,
        heapUsed: memoryUsage.heapUsed,
        external: memoryUsage.external,
      },
      version: process.env.npm_package_version,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      timestamp: new Date().toISOString(),
      database: "error",
      message: "Health check failed",
    });
  }
});

// API routes
app.use("/api", routes);

// Health check endpoint with database and runtime status
app.get("/health", async (req, res) => {
  try {
    // const dbConnection = DatabaseConnection.getInstance();
    // const dbStatus = dbConnection.isConnectionActive() ? 'connected' : 'disconnected';
    const memoryUsage = process.memoryUsage();
    const uptimeSeconds = process.uptime();

    res.status(200).json({
      message: "School Management System is running",
      status: "ok",
      timestamp: new Date().toISOString(),
      // database: dbStatus,
      environment: NODE_ENV || "development",
      port: PORT || 5000,
      uptime_seconds: Math.round(uptimeSeconds),
      memory: {
        rss: memoryUsage.rss,
        heapTotal: memoryUsage.heapTotal,
        heapUsed: memoryUsage.heapUsed,
        external: memoryUsage.external,
      },
      version: process.env.npm_package_version,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      timestamp: new Date().toISOString(),
      database: "error",
      message: "Health check failed",
    });
  }
});

// 404 handler
app.use(notFoundHandler);

// Error logging middleware
app.use(errorLogger);

// Global error handler
app.use(globalErrorHandler);

export default app;
