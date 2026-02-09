import { Repository } from "typeorm";

import { AppDataSource } from "../config/database";
import { Division } from "../models/division";
import { District } from "../models/district";
import { Subdistrict } from "../models/subdistrict";

/**
 * Get division repository
 * @returns TypeORM repository for Division entity
 */
export function get_division_repository(): Repository<Division> {
  return AppDataSource.getRepository(Division);
}

/**
 * Get district repository
 * @returns TypeORM repository for District entity
 */
export function get_district_repository(): Repository<District> {
  return AppDataSource.getRepository(District);
}

/**
 * Get subdistrict repository
 * @returns TypeORM repository for Subdistrict entity
 */
export function get_subdistrict_repository(): Repository<Subdistrict> {
  return AppDataSource.getRepository(Subdistrict);
}

// ==================== DIVISION SERVICES ====================

/**
 * Get all divisions with optional search
 * @param search - Search term for name or bn_name
 * @returns List of divisions
 */
export async function get_all_divisions(search?: string) {
  try {
    const divisionRepository = get_division_repository();

    // Build query
    const queryBuilder = divisionRepository.createQueryBuilder("division");

    // Apply search filter
    if (search) {
      queryBuilder.andWhere(
        "(division.name LIKE :search OR division.bn_name LIKE :search)",
        { search: `%${search}%` },
      );
    }

    // Get results
    const divisions = await queryBuilder
      .orderBy("division.name", "ASC")
      .getMany();

    return {
      divisions: divisions.map((division) => ({
        division_id: division.id,
        name: division.name,
        bn_name: division.bn_name,
        latitude: division.latitude,
        longitude: division.longitude,
        created_at: division.created_at,
        updated_at: division.updated_at,
      })),
      total: divisions.length,
    };
  } catch (error) {
    throw new Error(
      `Failed to get divisions: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

/**
 * Get division by ID
 * @param division_id - Division ID
 * @returns Division object
 */
export async function get_division_by_id(division_id: number) {
  try {
    const divisionRepository = get_division_repository();
    const division = await divisionRepository.findOne({
      where: { id: division_id },
      relations: ["districts"],
    });

    if (!division) {
      throw new Error("Division not found");
    }

    return {
      division_id: division.id,
      name: division.name,
      bn_name: division.bn_name,
      latitude: division.latitude,
      longitude: division.longitude,
      districts: division.districts?.map((district) => ({
        district_id: district.id,
        name: district.name,
        bn_name: district.bn_name,
      })),
      created_at: division.created_at,
      updated_at: division.updated_at,
    };
  } catch (error) {
    throw new Error(
      `Failed to get division: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

// ==================== DISTRICT SERVICES ====================

/**
 * Get all districts with optional search and division filter
 * @param search - Search term for name or bn_name
 * @param division_id - Filter by division ID
 * @returns List of districts
 */
export async function get_all_districts(search?: string, division_id?: number) {
  try {
    const districtRepository = get_district_repository();

    // Build query
    const queryBuilder = districtRepository
      .createQueryBuilder("district")
      .leftJoinAndSelect("district.division", "division");

    // Apply search filter
    if (search) {
      queryBuilder.andWhere(
        "(district.name LIKE :search OR district.bn_name LIKE :search)",
        { search: `%${search}%` },
      );
    }

    // Apply division filter
    if (division_id) {
      queryBuilder.andWhere("division.division_id = :division_id", {
        division_id,
      });
    }

    // Get results
    const districts = await queryBuilder
      .orderBy("district.name", "ASC")
      .getMany();

    return {
      districts: districts.map((district) => ({
        district_id: district.id,
        name: district.name,
        bn_name: district.bn_name,
        division_id: district.division?.id,
        division_name: district.division?.name,
        latitude: district.latitude,
        longitude: district.longitude,
        created_at: district.created_at,
        updated_at: district.updated_at,
      })),
      total: districts.length,
    };
  } catch (error) {
    throw new Error(
      `Failed to get districts: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

/**
 * Get district by ID
 * @param district_id - District ID
 * @returns District object
 */
export async function get_district_by_id(district_id: number) {
  try {
    const districtRepository = get_district_repository();
    const district = await districtRepository.findOne({
      where: { id: district_id },
      relations: ["division", "subdistricts"],
    });

    if (!district) {
      throw new Error("District not found");
    }

    return {
      district_id: district.id,
      name: district.name,
      bn_name: district.bn_name,
      latitude: district.latitude,
      longitude: district.longitude,
      division: district.division
        ? {
            division_id: district.division.id,
            name: district.division.name,
            bn_name: district.division.bn_name,
          }
        : null,
      subdistricts: district.subdistricts?.map((subdistrict) => ({
        subdistrict_id: subdistrict.id,
        name: subdistrict.name,
        bn_name: subdistrict.bn_name,
      })),
      created_at: district.created_at,
      updated_at: district.updated_at,
    };
  } catch (error) {
    throw new Error(
      `Failed to get district: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

// ==================== SUBDISTRICT SERVICES ====================

/**
 * Get all subdistricts with optional search, division, and district filters
 * @param search - Search term for name or bn_name
 * @param division_id - Filter by division ID
 * @param district_id - Filter by district ID
 * @returns List of subdistricts
 */
export async function get_all_subdistricts(
  search?: string,
  division_id?: number,
  district_id?: number,
) {
  try {
    const subdistrictRepository = get_subdistrict_repository();

    // Build query
    const queryBuilder = subdistrictRepository
      .createQueryBuilder("subdistrict")
      .leftJoinAndSelect("subdistrict.district", "district")
      .leftJoinAndSelect("district.division", "division");

    // Apply search filter
    if (search) {
      queryBuilder.andWhere(
        "(subdistrict.name LIKE :search OR subdistrict.bn_name LIKE :search)",
        { search: `%${search}%` },
      );
    }

    // Apply division filter
    if (division_id) {
      queryBuilder.andWhere("division.division_id = :division_id", {
        division_id,
      });
    }

    // Apply district filter
    if (district_id) {
      queryBuilder.andWhere("district.district_id = :district_id", {
        district_id,
      });
    }

    // Get results
    const subdistricts = await queryBuilder
      .orderBy("subdistrict.name", "ASC")
      .getMany();

    return {
      subdistricts: subdistricts.map((subdistrict) => ({
        subdistrict_id: subdistrict.id,
        name: subdistrict.name,
        bn_name: subdistrict.bn_name,
        district_id: subdistrict.district?.id,
        district_name: subdistrict.district?.name,
        division_id: subdistrict.district?.division?.id,
        division_name: subdistrict.district?.division?.name,
        latitude: subdistrict.latitude,
        longitude: subdistrict.longitude,
        created_at: subdistrict.created_at,
        updated_at: subdistrict.updated_at,
      })),
      total: subdistricts.length,
    };
  } catch (error) {
    throw new Error(
      `Failed to get subdistricts: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

/**
 * Get subdistrict by ID
 * @param subdistrict_id - Subdistrict ID
 * @returns Subdistrict object
 */
export async function get_subdistrict_by_id(subdistrict_id: number) {
  try {
    const subdistrictRepository = get_subdistrict_repository();
    const subdistrict = await subdistrictRepository.findOne({
      where: { id: subdistrict_id },
      relations: ["district", "district.division"],
    });

    if (!subdistrict) {
      throw new Error("Subdistrict not found");
    }

    return {
      subdistrict_id: subdistrict.id,
      name: subdistrict.name,
      bn_name: subdistrict.bn_name,
      latitude: subdistrict.latitude,
      longitude: subdistrict.longitude,
      district: subdistrict.district
        ? {
            district_id: subdistrict.district.id,
            name: subdistrict.district.name,
            bn_name: subdistrict.district.bn_name,
          }
        : null,
      division: subdistrict.district?.division
        ? {
            division_id: subdistrict.district.division.id,
            name: subdistrict.district.division.name,
            bn_name: subdistrict.district.division.bn_name,
          }
        : null,
      created_at: subdistrict.created_at,
      updated_at: subdistrict.updated_at,
    };
  } catch (error) {
    throw new Error(
      `Failed to get subdistrict: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}
