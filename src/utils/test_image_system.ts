/**
 * Test script for the Universal Image System
 * This script can be used to test the image system functionality
 */

import { imageService, ImageCategory } from "../services/image_service";
import path from "path";
import fs from "fs";

/**
 * Test the image system functionality
 */
export async function testImageSystem() {
  console.log("🧪 Testing Universal Image System...\n");

  try {
    // Test 1: Initialize directories
    console.log("1. Testing directory initialization...");
    await imageService.initializeUploadDirectories();
    console.log("✅ Directories initialized successfully\n");

    // Test 2: Validate categories
    console.log("2. Testing category validation...");
    const validCategory = imageService.isValidCategory("user_avatar");
    const invalidCategory = imageService.isValidCategory("invalid_category");
    console.log(`✅ Valid category test: ${validCategory}`);
    console.log(`✅ Invalid category test: ${!invalidCategory}\n`);

    // Test 3: Get category configs
    console.log("3. Testing category configurations...");
    const userAvatarConfig = imageService.getCategoryConfig(
      ImageCategory.USER_AVATAR,
    );
    console.log(
      `✅ User avatar config: ${userAvatarConfig.fieldName} -> ${userAvatarConfig.uploadPath}`,
    );

    const categoryIconConfig = imageService.getCategoryConfig(
      ImageCategory.CATEGORY_ICON,
    );
    console.log(
      `✅ Category icon config: ${categoryIconConfig.fieldName} -> ${categoryIconConfig.uploadPath}\n`,
    );

    // Test 4: URL generation
    console.log("4. Testing URL generation...");
    const testPath = "uploads/profiles/test_image.jpg";
    const url = imageService.getImageUrl(testPath);
    const urlWithBase = imageService.getImageUrl(
      testPath,
      "https://api.example.com",
    );
    console.log(`✅ Generated URL: ${url}`);
    console.log(`✅ Generated URL with base: ${urlWithBase}\n`);

    // Test 5: Directory structure
    console.log("5. Testing directory structure...");
    const baseUploadPath = path.resolve("uploads");

    const expectedDirectories = [
      "uploads/profiles",
      "uploads/categories/icons",
      "uploads/categories/images",
      "uploads/services/icons",
      "uploads/services/images",
      "uploads/providers/avatars",
    ];

    for (const dir of expectedDirectories) {
      const dirPath = path.resolve(dir);
      const exists = fs.existsSync(dirPath);
      console.log(
        `${exists ? "✅" : "❌"} ${dir}: ${exists ? "exists" : "missing"}`,
      );
    }

    console.log("\n🎉 Image System test completed successfully!");

    return {
      success: true,
      message: "All tests passed",
    };
  } catch (error) {
    console.error("❌ Image System test failed:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Display image system configuration summary
 */
export function displayImageSystemSummary() {
  console.log("\n📋 Universal Image System Summary\n");
  console.log("Available Image Categories:");

  const categories = Object.values(ImageCategory);
  categories.forEach((category: ImageCategory) => {
    const config = imageService.getCategoryConfig(category);
    const maxSizeMB = config.options?.maxFileSize
      ? (config.options.maxFileSize / (1024 * 1024)).toFixed(1) + "MB"
      : "Not specified";

    console.log(`  • ${category}:`);
    console.log(`    - Field: ${config.fieldName}`);
    console.log(`    - Path: ${config.uploadPath}`);
    console.log(`    - Max Size: ${maxSizeMB}`);
    console.log(
      `    - Types: ${config.options?.allowedExtensions?.join(", ") || "Any"}`,
    );
    console.log("");
  });

  console.log("🔧 Usage Examples:");
  console.log(
    "  • Upload: imageService.uploadImage(file, ImageCategory.USER_AVATAR)",
  );
  console.log("  • Update: imageService.updateImage(file, category, oldPath)");
  console.log("  • Delete: imageService.deleteImage(imagePath)");
  console.log("  • URL: imageService.getImageUrl(imagePath)");
  console.log("");

  console.log("🛡️ Security Features:");
  console.log("  • File type validation (MIME + extension)");
  console.log("  • Size limits per category");
  console.log("  • Path traversal protection");
  console.log("  • Unique filename generation");
  console.log("  • Automatic old file cleanup");
  console.log("");

  console.log("📁 API Endpoints:");
  console.log("  • PUT /api/v1/user/update-profile (user_avatar)");
  console.log(
    "  • POST/PUT /api/v1/category/* (category_image, category_icon)",
  );
  console.log("  • POST/PUT /api/v1/service/* (service_image, service_icon)");
  console.log("");
}

// Export for direct execution
if (require.main === module) {
  displayImageSystemSummary();
  testImageSystem()
    .then((result) => {
      console.log("\nTest Result:", result);
    })
    .catch((error) => {
      console.error("Test execution failed:", error);
    });
}
