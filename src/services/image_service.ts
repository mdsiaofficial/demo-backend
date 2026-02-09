import { Request } from "express";
import path from "path";
import fs from "fs";
import {
  ImageCategory,
  UploadedImageInfo,
  ImageOperationResult,
  ImageDeleteResult,
  ImageUpdateResult,
  MulterFileExtended,
} from "../types/image_types";

// Re-export ImageCategory for convenience
export { ImageCategory } from "../types/image_types";
import {
  DEFAULT_IMAGE_CONFIGS,
  ensureUploadDirectoryExists,
  generateUniqueFileName,
  generateCustomFileName,
  deleteFileFromStorage,
  cleanOldImage,
  getAbsolutePath,
  getRelativePath,
  getFileInfo,
  isPathSafe,
} from "../utils/image_utils";

/**
 * Universal Image Service
 * Handles upload, update, and delete operations for all image types
 */
export class ImageService {
  private static instance: ImageService;
  private allowedBasePaths: string[];

  private constructor() {
    // Initialize allowed base paths from config
    this.allowedBasePaths = Object.values(DEFAULT_IMAGE_CONFIGS).map(
      (config) => config.uploadPath,
    );
  }

  public static getInstance(): ImageService {
    if (!ImageService.instance) {
      ImageService.instance = new ImageService();
    }
    return ImageService.instance;
  }

  /**
   * Upload a new image
   */
  public async uploadImage(
    file: MulterFileExtended,
    category: ImageCategory,
    customPath?: string,
    entityName?: string,
  ): Promise<ImageOperationResult> {
    try {
      const config = DEFAULT_IMAGE_CONFIGS[category];
      const uploadPath = customPath || config.uploadPath;

      // Ensure upload directory exists
      ensureUploadDirectoryExists(uploadPath);

      let finalPath: string;
      let fileName: string;

      // If entityName is provided and we want to generate a custom name, rename the file
      if (entityName && file.path && file.filename) {
        const options = config.options || {};
        if (options.generateUniqueName) {
          // Generate custom filename based on entity name
          const newFileName = generateCustomFileName(
            file.originalname,
            category,
            entityName,
          );
          const newFilePath = path.join(uploadPath, newFileName);

          // Move file to new location with custom name
          await fs.promises.rename(file.path, newFilePath);

          finalPath = newFilePath;
          fileName = newFileName;
        } else {
          finalPath = file.path;
          fileName = file.filename;
        }
      } else if (file.path && file.filename) {
        // File was saved by multer, use the existing path
        finalPath = file.path;
        fileName = file.filename;
      } else {
        // Fallback: generate new filename and path
        const options = config.options || {};
        if (options.generateUniqueName) {
          fileName = entityName
            ? generateCustomFileName(file.originalname, category, entityName)
            : generateUniqueFileName(file.originalname);
        } else {
          fileName = file.originalname;
        }
        finalPath = path.join(uploadPath, fileName);

        // Move file from temp location to final location if needed
        if (file.buffer) {
          await fs.promises.writeFile(finalPath, file.buffer);
        }
      }

      // Create uploaded image info
      const uploadedInfo: UploadedImageInfo = {
        originalName: file.originalname,
        fileName: fileName,
        filePath: finalPath,
        relativePath: getRelativePath(finalPath),
        size: file.size,
        mimeType: file.mimetype,
        uploadedAt: new Date(),
      };

      return {
        success: true,
        message: "Image uploaded successfully",
        data: uploadedInfo,
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed to upload image",
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Update an existing image (delete old, upload new)
   */
  public async updateImage(
    file: MulterFileExtended,
    category: ImageCategory,
    oldImagePath?: string,
    customPath?: string,
    entityName?: string,
  ): Promise<ImageUpdateResult> {
    try {
      // Upload new image
      const uploadResult = await this.uploadImage(
        file,
        category,
        customPath,
        entityName,
      );

      if (!uploadResult.success) {
        return {
          success: false,
          message: uploadResult.message,
          error: uploadResult.error,
        };
      }

      // Clean up old image if exists
      if (oldImagePath) {
        await cleanOldImage(oldImagePath);
      }

      return {
        success: true,
        message: "Image updated successfully",
        oldFile: oldImagePath,
        newFile: uploadResult.data,
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed to update image",
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Delete an image
   */
  public async deleteImage(imagePath: string): Promise<ImageDeleteResult> {
    try {
      let actualPath = imagePath;

      // If it's a full URL, extract the path part
      if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
        try {
          const url = new URL(imagePath);
          actualPath = url.pathname.startsWith("/")
            ? url.pathname.substring(1)
            : url.pathname;
        } catch (urlError) {
          return {
            success: false,
            message: "Invalid URL format",
            error: "Cannot parse URL to extract file path",
          };
        }
      }

      // Convert to absolute path if needed
      const absolutePath = path.isAbsolute(actualPath)
        ? actualPath
        : getAbsolutePath(actualPath);

      // Security check: ensure path is within allowed directories
      if (!isPathSafe(absolutePath, this.allowedBasePaths)) {
        return {
          success: false,
          message: "Access denied: Invalid file path",
          error: "File path is not within allowed directories",
        };
      }

      return await deleteFileFromStorage(absolutePath);
    } catch (error) {
      return {
        success: false,
        message: "Failed to delete image",
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Get image information
   */
  public async getImageInfo(
    imagePath: string,
  ): Promise<UploadedImageInfo | null> {
    try {
      const absolutePath = path.isAbsolute(imagePath)
        ? imagePath
        : getAbsolutePath(imagePath);

      // Security check
      if (!isPathSafe(absolutePath, this.allowedBasePaths)) {
        return null;
      }

      return getFileInfo(absolutePath);
    } catch (error) {
      return null;
    }
  }

  /**
   * Process uploaded file from request
   */
  public processUploadedFile(
    req: Request,
    category: ImageCategory,
  ): MulterFileExtended | null {
    const config = DEFAULT_IMAGE_CONFIGS[category];
    const file = req.file as MulterFileExtended;

    if (!file) {
      return null;
    }

    // Add category information
    file.category = category;

    return file;
  }

  /**
   * Process multiple uploaded files from request
   */
  public processMultipleUploadedFiles(req: Request): {
    [category: string]: MulterFileExtended;
  } {
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const processedFiles: { [category: string]: MulterFileExtended } = {};

    if (!files) {
      return processedFiles;
    }

    // Process each category
    for (const [category, config] of Object.entries(DEFAULT_IMAGE_CONFIGS)) {
      const categoryFiles = files[config.fieldName];

      if (categoryFiles && categoryFiles.length > 0) {
        const file = categoryFiles[0] as MulterFileExtended;
        file.category = category as ImageCategory;
        processedFiles[category] = file;
      }
    }

    return processedFiles;
  }

  /**
   * Get public URL for an image
   */
  public getImageUrl(imagePath: string, baseUrl?: string): string {
    if (!imagePath) {
      return "";
    }

    // Convert to relative path if absolute
    const relativePath = path.isAbsolute(imagePath)
      ? getRelativePath(imagePath)
      : imagePath;

    // Normalize path separators for URLs
    const urlPath = relativePath.replace(/\\/g, "/");

    // Remove leading slash if present
    const cleanPath = urlPath.startsWith("/") ? urlPath.substring(1) : urlPath;

    if (baseUrl) {
      return `${baseUrl.replace(/\/$/, "")}/${cleanPath}`;
    }

    return `/${cleanPath}`;
  }

  /**
   * Get public URL for an image with base URL from request
   */
  public getImageUrlWithRequest(imagePath: string, req?: any): string {
    if (!imagePath) {
      return "";
    }

    let baseUrl = "";

    if (req) {
      // Extract base URL from request
      const protocol = req.get("x-forwarded-proto") || req.protocol || "http";
      const host =
        req.get("x-forwarded-host") || req.get("host") || req.hostname;
      baseUrl = `${protocol}://${host}`;
    }

    return this.getImageUrl(imagePath, baseUrl);
  }

  /**
   * Validate image category
   */
  public isValidCategory(category: string): category is ImageCategory {
    return Object.values(ImageCategory).includes(category as ImageCategory);
  }

  /**
   * Get configuration for a category
   */
  public getCategoryConfig(category: ImageCategory) {
    return DEFAULT_IMAGE_CONFIGS[category];
  }

  /**
   * Create upload directories for all categories
   */
  public async initializeUploadDirectories(): Promise<void> {
    try {
      for (const config of Object.values(DEFAULT_IMAGE_CONFIGS)) {
        ensureUploadDirectoryExists(config.uploadPath);
      }
    } catch (error) {
      throw new Error(
        `Failed to initialize upload directories: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  }

  /**
   * Cleanup orphaned files (files not referenced in database)
   * This should be run periodically as a maintenance task
   */
  public async cleanupOrphanedFiles(referencedFiles: string[]): Promise<{
    deleted: string[];
    errors: string[];
  }> {
    const deleted: string[] = [];
    const errors: string[] = [];

    try {
      for (const config of Object.values(DEFAULT_IMAGE_CONFIGS)) {
        const uploadPath = getAbsolutePath(config.uploadPath);

        if (!fs.existsSync(uploadPath)) {
          continue;
        }

        const files = await fs.promises.readdir(uploadPath);

        for (const file of files) {
          const filePath = path.join(uploadPath, file);
          const relativePath = getRelativePath(filePath);

          // Skip if file is referenced
          if (
            referencedFiles.includes(relativePath) ||
            referencedFiles.includes(filePath)
          ) {
            continue;
          }

          try {
            await fs.promises.unlink(filePath);
            deleted.push(relativePath);
          } catch (error) {
            errors.push(
              `Failed to delete ${relativePath}: ${error instanceof Error ? error.message : "Unknown error"}`,
            );
          }
        }
      }
    } catch (error) {
      errors.push(
        `Cleanup failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }

    return { deleted, errors };
  }
}

// Export singleton instance
export const imageService = ImageService.getInstance();

// Export convenience functions
export const uploadImage = (
  file: MulterFileExtended,
  category: ImageCategory,
  customPath?: string,
  entityName?: string,
) => imageService.uploadImage(file, category, customPath, entityName);

export const updateImage = (
  file: MulterFileExtended,
  category: ImageCategory,
  oldImagePath?: string,
  customPath?: string,
  entityName?: string,
) =>
  imageService.updateImage(
    file,
    category,
    oldImagePath,
    customPath,
    entityName,
  );

export const deleteImage = (imagePath: string) =>
  imageService.deleteImage(imagePath);

export const getImageInfo = (imagePath: string) =>
  imageService.getImageInfo(imagePath);

export const getImageUrl = (imagePath: string, baseUrl?: string) =>
  imageService.getImageUrl(imagePath, baseUrl);

export const getImageUrlWithRequest = (imagePath: string, req?: any) =>
  imageService.getImageUrlWithRequest(imagePath, req);
