import { Router } from "express";

import { rate_limiters } from "../middlewares/rate_limit_middleware";
import { get_all_districts_controller, get_all_divisions_controller, get_all_subdistricts_controller, get_district_by_id_controller, get_division_by_id_controller, get_subdistrict_by_id_controller } from "../controllers/address_controller";

const address_router = Router();

//! Apply rate limiting to all address routes
// address_router.use(rate_limiters.profile);

// ==================== DIVISION ROUTES ====================

/**
 * @route GET /api/v1/address/divisions
 * @desc Get all divisions with optional search
 * @access Public
 * @query {string} search - Search term for name or bn_name (optional)
 */
address_router.get("/divisions", get_all_divisions_controller);

/**
 * @route GET /api/v1/address/division/:id
 * @desc Get division by ID (includes list of districts)
 * @access Public
 */
address_router.get("/divisions/:division_id", get_division_by_id_controller);

// ==================== DISTRICT ROUTES ====================

/**
 * @route GET /api/v1/address/districts
 * @desc Get all districts with optional search and division filter
 * @access Public
 * @query {string} search - Search term for name or bn_name (optional)
 * @query {number} division_id - Filter by division ID (optional)
 */
address_router.get("/districts", get_all_districts_controller);

/**
 * @route GET /api/v1/address/district/:id
 * @desc Get district by ID (includes division info and list of subdistricts)
 * @access Public
 */
address_router.get("/districts/:district_id", get_district_by_id_controller);

// ==================== SUBDISTRICT ROUTES ====================

/**
 * @route GET /api/v1/address/subdistricts
 * @desc Get all subdistricts with optional search, division, and district filters
 * @access Public
 * @query {string} search - Search term for name or bn_name (optional)
 * @query {number} division_id - Filter by division ID (optional)
 * @query {number} district_id - Filter by district ID (optional)
 */
address_router.get("/subdistricts", get_all_subdistricts_controller);

/**
 * @route GET /api/v1/address/subdistrict/:id
 * @desc Get subdistrict by ID (includes district and division info)
 * @access Public
 */
address_router.get(
  "/subdistricts/:subdistrict_id",
  get_subdistrict_by_id_controller,
);

export default address_router;
