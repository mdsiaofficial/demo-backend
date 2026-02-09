import fs from "fs";
import path from "path";
import { AppDataSource } from "../config/database";
import { Division } from "../models/division";
import { District } from "../models/district";
import { Subdistrict } from "../models/subdistrict";

// Define interfaces for the JSON data structure
interface DivisionData {
  id: string;
  name: string;
  bn_name: string;
  lat: string;
  long: string;
}

interface DistrictData {
  id: string;
  division_id: string;
  name: string;
  bn_name: string;
  lat: string;
  long: string;
}

interface SubdistrictData {
  id: string;
  district_id: string;
  name: string;
  bn_name: string;
  lat?: string;
  long?: string;
}

interface DivisionsJson {
  divisions: DivisionData[];
}

interface DistrictsJson {
  districts: DistrictData[];
}

interface SubdistrictsJson {
  subdistricts: SubdistrictData[];
}

/**
 * Insert all divisions, districts, and subdistricts data into the database
 */
export const insertData = async (): Promise<void> => {
  try {
    // Initialize database connection if not already initialized
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }
    console.log("Connection has been established successfully.");

    // Get repositories
    const divisionRepository = AppDataSource.getRepository(Division);
    const districtRepository = AppDataSource.getRepository(District);
    const subdistrictRepository = AppDataSource.getRepository(Subdistrict);

    // Read and parse JSON files
    const divisionsPath = path.resolve(
      __dirname,
      "../../data/bd-divisions.json",
    );
    const districtsPath = path.resolve(
      __dirname,
      "../../data/bd-districts.json",
    );
    const subdistrictsPath = path.resolve(
      __dirname,
      "../../data/bd-subdistricts.json",
    );

    const divisionsData: DivisionsJson = JSON.parse(
      fs.readFileSync(divisionsPath, "utf8"),
    );
    const districtsData: DistrictsJson = JSON.parse(
      fs.readFileSync(districtsPath, "utf8"),
    );
    const subdistrictsData: SubdistrictsJson = JSON.parse(
      fs.readFileSync(subdistrictsPath, "utf8"),
    );

    // Map to store JSON id -> database id for divisions
    const divisionIdMap = new Map<string, number>();
    // Map to store JSON id -> database id for districts
    const districtIdMap = new Map<string, number>();

    // Insert divisions first
    console.log("Inserting divisions...");
    for (const div of divisionsData.divisions) {
      const division = new Division();
      division.name = div.name;
      division.bn_name = div.bn_name;
      division.latitude = div.lat || "";
      division.longitude = div.long || "";
      const savedDivision = await divisionRepository.save(division);
      // Map JSON id to database auto-generated id
      divisionIdMap.set(div.id, savedDivision.id);
    }
    console.log(`Inserted ${divisionsData.divisions.length} divisions.`);

    // Create a map of database division_id to Division entity
    const divisionsMap = new Map<number, Division>();
    const allDivisions = await divisionRepository.find();
    for (const div of allDivisions) {
      divisionsMap.set(div.id, div);
    }

    // Insert districts
    console.log("Inserting districts...");
    for (const dist of districtsData.districts) {
      // Get the database division_id from JSON division_id
      const dbDivisionId = divisionIdMap.get(dist.division_id);

      if (dbDivisionId !== undefined) {
        const division = divisionsMap.get(dbDivisionId);

        if (division) {
          const district = new District();
          district.name = dist.name;
          district.bn_name = dist.bn_name;
          district.latitude = dist.lat || "";
          district.longitude = dist.long || "";
          district.division = division;
          const savedDistrict = await districtRepository.save(district);
          // Map JSON id to database auto-generated id
          districtIdMap.set(dist.id, savedDistrict.id);
        } else {
          console.warn(
            `Division with db id ${dbDivisionId} not found for district ${dist.name}`,
          );
        }
      } else {
        console.warn(
          `Division mapping not found for JSON id ${dist.division_id} for district ${dist.name}`,
        );
      }
    }
    console.log(`Inserted ${districtsData.districts.length} districts.`);

    // Create a map of database district_id to District entity
    const districtsMap = new Map<number, District>();
    const allDistricts = await districtRepository.find();
    for (const dist of allDistricts) {
      districtsMap.set(dist.id, dist);
    }

    // Insert subdistricts (upazilas)
    console.log("Inserting subdistricts...");
    let insertedCount = 0;
    for (const upazila of subdistrictsData.subdistricts) {
      // Get the database district_id from JSON district_id
      const dbDistrictId = districtIdMap.get(upazila.district_id);

      if (dbDistrictId !== undefined) {
        const district = districtsMap.get(dbDistrictId);

        if (district) {
          const subdistrict = new Subdistrict();
          subdistrict.name = upazila.name;
          subdistrict.bn_name = upazila.bn_name;
          subdistrict.latitude = upazila.lat || "";
          subdistrict.longitude = upazila.long || "";
          subdistrict.district = district;
          await subdistrictRepository.save(subdistrict);
          insertedCount++;
        } else {
          console.warn(
            `District with db id ${dbDistrictId} not found for subdistrict ${upazila.name}`,
          );
        }
      } else {
        console.warn(
          `District mapping not found for JSON id ${upazila.district_id} for subdistrict ${upazila.name}`,
        );
      }
    }
    console.log(`Inserted ${insertedCount} subdistricts.`);

    console.log("Data inserted successfully.");
  } catch (error) {
    console.error("Unable to connect to the database:", error);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
};

/**
 * Check if data exists in the database and insert if empty
 */
export const checkAndInsertData = async (): Promise<void> => {
  try {
    // Initialize database connection if not already initialized
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }
    console.log("Connection has been established successfully.");

    // Get repositories
    const divisionRepository = AppDataSource.getRepository(Division);
    const districtRepository = AppDataSource.getRepository(District);
    const subdistrictRepository = AppDataSource.getRepository(Subdistrict);

    // Check counts
    const divisionCount = await divisionRepository.count();
    const districtCount = await districtRepository.count();
    const subdistrictCount = await subdistrictRepository.count();

    console.log(
      `Current counts - Divisions: ${divisionCount}, Districts: ${districtCount}, Subdistricts: ${subdistrictCount}`,
    );

    if (divisionCount === 0 && districtCount === 0 && subdistrictCount === 0) {
      // Read and parse JSON files
      const divisionsPath = path.resolve(
        __dirname,
        "../../data/bd-divisions.json",
      );
      const districtsPath = path.resolve(
        __dirname,
        "../../data/bd-districts.json",
      );
      const subdistrictsPath = path.resolve(
        __dirname,
        "../../data/bd-subdistricts.json",
      );

      const divisionsData: DivisionsJson = JSON.parse(
        fs.readFileSync(divisionsPath, "utf8"),
      );
      const districtsData: DistrictsJson = JSON.parse(
        fs.readFileSync(districtsPath, "utf8"),
      );
      const subdistrictsData: SubdistrictsJson = JSON.parse(
        fs.readFileSync(subdistrictsPath, "utf8"),
      );

      // Map to store JSON id -> database id for divisions
      const divisionIdMap = new Map<string, number>();
      // Map to store JSON id -> database id for districts
      const districtIdMap = new Map<string, number>();

      // Insert divisions first
      console.log("Inserting divisions...");
      for (const div of divisionsData.divisions) {
        const division = new Division();
        division.name = div.name;
        division.bn_name = div.bn_name;
        division.latitude = div.lat || "";
        division.longitude = div.long || "";
      const savedDivision = await divisionRepository.save(division);
      // Map JSON id to database auto-generated id
      divisionIdMap.set(div.id, savedDivision.id);
      }
      console.log(`Inserted ${divisionsData.divisions.length} divisions.`);

      // Create a map of database division_id to Division entity
      const divisionsMap = new Map<number, Division>();
      const allDivisions = await divisionRepository.find();
      for (const div of allDivisions) {
        divisionsMap.set(div.id, div);
      }

      // Insert districts
      console.log("Inserting districts...");
      for (const dist of districtsData.districts) {
        // Get the database division_id from JSON division_id
        const dbDivisionId = divisionIdMap.get(dist.division_id);

        if (dbDivisionId !== undefined) {
          const division = divisionsMap.get(dbDivisionId);

          if (division) {
            const district = new District();
            district.name = dist.name;
            district.bn_name = dist.bn_name;
            district.latitude = dist.lat || "";
            district.longitude = dist.long || "";
            district.division = division;
          const savedDistrict = await districtRepository.save(district);
          // Map JSON id to database auto-generated id
          districtIdMap.set(dist.id, savedDistrict.id);
          } else {
            console.warn(
              `Division with db id ${dbDivisionId} not found for district ${dist.name}`,
            );
          }
        } else {
          console.warn(
            `Division mapping not found for JSON id ${dist.division_id} for district ${dist.name}`,
          );
        }
      }
      console.log(`Inserted ${districtsData.districts.length} districts.`);

      // Create a map of database district_id to District entity
      const districtsMap = new Map<number, District>();
      const allDistricts = await districtRepository.find();
      for (const dist of allDistricts) {
        districtsMap.set(dist.id, dist);
      }

      // Insert subdistricts (upazilas)
      console.log("Inserting subdistricts...");
      let insertedCount = 0;
      for (const upazila of subdistrictsData.subdistricts) {
        // Get the database district_id from JSON district_id
        const dbDistrictId = districtIdMap.get(upazila.district_id);

        if (dbDistrictId !== undefined) {
          const district = districtsMap.get(dbDistrictId);

          if (district) {
            const subdistrict = new Subdistrict();
            subdistrict.name = upazila.name;
            subdistrict.bn_name = upazila.bn_name;
            subdistrict.latitude = upazila.lat || "";
            subdistrict.longitude = upazila.long || "";
            subdistrict.district = district;
          await subdistrictRepository.save(subdistrict);
          insertedCount++;
          } else {
            console.warn(
              `District with db id ${dbDistrictId} not found for subdistrict ${upazila.name}`,
            );
          }
        } else {
          console.warn(
            `District mapping not found for JSON id ${upazila.district_id} for subdistrict ${upazila.name}`,
          );
        }
      }
      console.log(`Inserted ${insertedCount} subdistricts.`);

      console.log("Data inserted successfully.");
    } else {
      console.log("Data already exists in the database. No need to insert.");
    }
  } catch (error) {
    console.error("Unable to connect to the database:", error);
  }
};

// Run insertData if this script is executed directly
// Usage: npx ts-node src/scripts/insertData.ts
if (require.main === module) {
  insertData()
    .then(() => {
      console.log("Script completed.");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Script failed:", error);
      process.exit(1);
    });
}
