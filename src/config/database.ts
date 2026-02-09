import { DataSource } from "typeorm";
import dotenv from "dotenv";
import { DB_HOST, DB_NAME, DB_PASSWORD, DB_PORT, DB_USERNAME } from "./dotenv";
import { Division } from "../models/division";
import { District } from "../models/district";
import { Subdistrict } from "../models/subdistrict";
// import { currentEnvironment } from './environment';

dotenv.config();

// // Determine if we're in production (compiled) or development
// const isProduction = process.env.NODE_ENV === 'production';
// const isDevelopment = process.env.NODE_ENV === 'development';

// // Entity and migration paths based on environment
// const entityPaths = isProduction
//   ? ['src/models/*.js']
//   : ['src/models/*.ts']

// const migrationPaths = isProduction
//   ? ['src/migrations/*.js']
//   : ['src/migrations/*.ts'];

export const AppDataSource = new DataSource({
  type: "mysql",
  host: DB_HOST || "localhost",
  port: parseInt(DB_PORT || "3306", 10),
  username: DB_USERNAME || "root",
  password: DB_PASSWORD || "",
  database: DB_NAME || "demo_db",
  charset: "utf8mb4",

  // Entity configuration
  entities: [
    Division,
    District,
    Subdistrict
  ],

  // Synchronization (disabled temporarily to fix row size issue)
  synchronize: true,

  // Logging configuration
  logging: false,
});
