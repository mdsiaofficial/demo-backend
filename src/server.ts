import dotenv from "dotenv";
import express from "express";
import app from "./app";
// import { DatabaseConnection } from './config/db_connection';
import { logger } from "./utils/logger";
import { AppDataSource } from "./config/database";
import { DB_HOST, DB_NAME, NODE_ENV, PORT } from "./config/dotenv";
import { imageService } from "./services/image_service";
import { checkAndInsertData } from "./scripts/insertData";

dotenv.config();

// Initialize the data source and start server only after successful connection
const startServer = async () => {
  try {
    // Initialize database
    await AppDataSource.initialize();
    console.log("Connected to MySQL");
    console.log(NODE_ENV);

    // Initialize image upload directories
    await imageService.initializeUploadDirectories();
    console.log("📁 Image upload directories initialized");

    // Only start the server after successful initialization
    const server = app.listen(PORT || 5000, () => {
      logger.info(`🚀 Server is running on port http://localhost:${PORT}`);
      logger.info(
        `📊 Database: ${DB_NAME || "demo_db"} on ${DB_HOST || "localhost"}`,
      );
    });

    // Or check if data exists first
    await checkAndInsertData();

    // Handle server errors
    server.on("error", (error) => {
      logger.error("Server error:", error);
      process.exit(1);
    });
  } catch (error) {
    console.error("Error during server startup:", error);
    process.exit(1);
  }
};

// Start the server
startServer();
