import { Request, Response } from "express";
import {
  get_all_divisions,
  get_division_by_id,
  get_all_districts,
  get_district_by_id,
  get_all_subdistricts,
  get_subdistrict_by_id,
} from "../services/address_service";
import { success_response, error_response } from "../utils/response_utils";
import { async_handler } from "../utils/async_handler";

// ==================== DIVISION CONTROLLERS ====================

/**
 * Get all divisions with optional search
 * @param req - Express request object
 * @param res - Express response object
 */
export const get_all_divisions_controller = async_handler(
  async (req: Request, res: Response): Promise<void> => {
    try {
      const search = req.query.search as string;

      const result = await get_all_divisions(search);

      success_response(res, result, "Divisions retrieved successfully");
    } catch (error) {
      throw error;
    }
  },
);

/**
 * Get division by ID
 * @param req - Express request object
 * @param res - Express response object
 */
export const get_division_by_id_controller = async_handler(
  async (req: Request, res: Response): Promise<void> => {
    try {
      const division_id = parseInt(req.params.division_id as string);

      if (isNaN(division_id)) {
        error_response(res, "Invalid division ID", 400);
        return;
      }

      const division = await get_division_by_id(division_id);

      success_response(res, division, "Division retrieved successfully");
    } catch (error) {
      throw error;
    }
  },
);

// ==================== DISTRICT CONTROLLERS ====================

/**
 * Get all districts with optional search and division filter
 * @param req - Express request object
 * @param res - Express response object
 */
export const get_all_districts_controller = async_handler(
  async (req: Request, res: Response): Promise<void> => {
    try {
      const search = req.query.search as string;
      const division_id = req.query.division_id
        ? parseInt(req.query.division_id as string)
        : undefined;

      const result = await get_all_districts(search, division_id);

      success_response(res, result, "Districts retrieved successfully");
    } catch (error) {
      throw error;
    }
  },
);

/**
 * Get district by ID
 * @param req - Express request object
 * @param res - Express response object
 */
export const get_district_by_id_controller = async_handler(
  async (req: Request, res: Response): Promise<void> => {
    try {
      const district_id = parseInt(req.params.district_id as string);

      if (isNaN(district_id)) {
        error_response(res, "Invalid district ID", 400);
        return;
      }

      const district = await get_district_by_id(district_id);

      success_response(res, district, "District retrieved successfully");
    } catch (error) {
      throw error;
    }
  },
);

// ==================== SUBDISTRICT CONTROLLERS ====================

/**
 * Get all subdistricts with optional search, division, and district filters
 * @param req - Express request object
 * @param res - Express response object
 */
export const get_all_subdistricts_controller = async_handler(
  async (req: Request, res: Response): Promise<void> => {
    try {
      const search = req.query.search as string;
      const division_id = req.query.division_id
        ? parseInt(req.query.division_id as string)
        : undefined;
      const district_id = req.query.district_id
        ? parseInt(req.query.district_id as string)
        : undefined;

      const result = await get_all_subdistricts(
        search,
        division_id,
        district_id,
      );

      success_response(res, result, "Subdistricts retrieved successfully");
    } catch (error) {
      throw error;
    }
  },
);

/**
 * Get subdistrict by ID
 * @param req - Express request object
 * @param res - Express response object
 */
export const get_subdistrict_by_id_controller = async_handler(
  async (req: Request, res: Response): Promise<void> => {
    try {
      const subdistrict_id = parseInt(req.params.subdistrict_id as string);

      if (isNaN(subdistrict_id)) {
        error_response(res, "Invalid subdistrict ID", 400);
        return;
      }

      const subdistrict = await get_subdistrict_by_id(subdistrict_id);

      success_response(res, subdistrict, "Subdistrict retrieved successfully");
    } catch (error) {
      throw error;
    }
  },
);
