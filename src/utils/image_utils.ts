import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import {
  ImageCategory,
  ImageCategoryConfig,
  UploadedImageInfo,
  ImageDeleteResult,
  ImageUploadOptions,
} from "../types/image_types";

// Default upload configurations for different image categories
export const DEFAULT_IMAGE_CONFIGS: ImageCategoryConfig = {
  [ImageCategory.USER_AVATAR]: {
    fieldName: "user_avatar",
    uploadPath: "uploads/profiles",
    options: {
      maxFileSize: 5 * 1024 * 1024, // 5MB
      allowedMimeTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.CATEGORY_ICON]: {
    fieldName: "category_icon",
    uploadPath: "uploads/categories/icons",
    options: {
      maxFileSize: 2 * 1024 * 1024, // 2MB
      allowedMimeTypes: [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "image/svg+xml",
      ],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp", ".svg"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.CATEGORY_IMAGE]: {
    fieldName: "category_image",
    uploadPath: "uploads/categories/images",
    options: {
      maxFileSize: 10 * 1024 * 1024, // 10MB
      allowedMimeTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.SERVICE_ICON]: {
    fieldName: "service_icon",
    uploadPath: "uploads/services/icons",
    options: {
      maxFileSize: 2 * 1024 * 1024, // 2MB
      allowedMimeTypes: [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "image/svg+xml",
      ],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp", ".svg"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.SERVICE_IMAGE]: {
    fieldName: "service_image",
    uploadPath: "uploads/services/images",
    options: {
      maxFileSize: 10 * 1024 * 1024, // 10MB
      allowedMimeTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.PROVIDER_AVATAR]: {
    fieldName: "provider_avatar",
    uploadPath: "uploads/providers/avatars",
    options: {
      maxFileSize: 5 * 1024 * 1024, // 5MB
      allowedMimeTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.HOSPITAL_IMAGE]: {
    fieldName: "hospital_image",
    uploadPath: "uploads/hospitals/images",
    options: {
      maxFileSize: 10 * 1024 * 1024, // 10MB
      allowedMimeTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.HOSPITAL_LOGO]: {
    fieldName: "hospital_logo",
    uploadPath: "uploads/hospitals/logos",
    options: {
      maxFileSize: 2 * 1024 * 1024, // 2MB
      allowedMimeTypes: [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "image/svg+xml",
      ],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp", ".svg"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.PROVIDER_INFO_NID_FRONT]: {
    fieldName: "nid_front_image",
    uploadPath: "uploads/providers/documents/nid",
    options: {
      maxFileSize: 5 * 1024 * 1024, // 5MB
      allowedMimeTypes: [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "application/pdf",
      ],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp", ".pdf"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.PROVIDER_INFO_NID_BACK]: {
    fieldName: "nid_back_image",
    uploadPath: "uploads/providers/documents/nid",
    options: {
      maxFileSize: 5 * 1024 * 1024, // 5MB
      allowedMimeTypes: [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "application/pdf",
      ],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp", ".pdf"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.PROVIDER_INFO_BIRTH_CERT]: {
    fieldName: "birth_cert_image",
    uploadPath: "uploads/providers/documents/birth_cert",
    options: {
      maxFileSize: 5 * 1024 * 1024, // 5MB
      allowedMimeTypes: [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "application/pdf",
      ],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp", ".pdf"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.PROVIDER_INFO_PASSPORT]: {
    fieldName: "passport_image",
    uploadPath: "uploads/providers/documents/passport",
    options: {
      maxFileSize: 5 * 1024 * 1024, // 5MB
      allowedMimeTypes: [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "application/pdf",
      ],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp", ".pdf"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.CERTIFICATE_IMAGE]: {
    fieldName: "certificate_image",
    uploadPath: "uploads/certificates/image",
    options: {
      maxFileSize: 5 * 1024 * 1024, // 5MB
      allowedMimeTypes: [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "application/pdf",
      ],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp", ".pdf"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.CERTIFICATE_VERIFICATION]: {
    fieldName: "verification_document",
    uploadPath: "uploads/certificates/verification",
    options: {
      maxFileSize: 5 * 1024 * 1024, // 5MB
      allowedMimeTypes: [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "application/pdf",
      ],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp", ".pdf"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.NUMBER_PLATE_IMAGE]: {
    fieldName: "number_plate_image",
    uploadPath: "uploads/certificates/number_plate",
    options: {
      maxFileSize: 5 * 1024 * 1024, // 5MB
      allowedMimeTypes: [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "application/pdf",
      ],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp", ".pdf"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.DRIVER_IMAGE]: {
    fieldName: "driver_image",
    uploadPath: "uploads/ambulance_drivers/driver_images",
    options: {
      maxFileSize: 5 * 1024 * 1024, // 5MB
      allowedMimeTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.DRIVER_NID_FRONT]: {
    fieldName: "driver_nid_front",
    uploadPath: "uploads/ambulance_drivers/nid_front",
    options: {
      maxFileSize: 5 * 1024 * 1024, // 5MB
      allowedMimeTypes: [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "application/pdf",
      ],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp", ".pdf"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.DRIVER_NID_BACK]: {
    fieldName: "driver_nid_back",
    uploadPath: "uploads/ambulance_drivers/nid_back",
    options: {
      maxFileSize: 5 * 1024 * 1024, // 5MB
      allowedMimeTypes: [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "application/pdf",
      ],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp", ".pdf"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.VEHICLE_IMAGE]: {
    fieldName: "vehicle_images",
    uploadPath: "uploads/ambulance_drivers/vehicle_images",
    options: {
      maxFileSize: 5 * 1024 * 1024, // 5MB
      allowedMimeTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.ABOUT_LOGO]: {
    fieldName: "logo",
    uploadPath: "uploads/about/logos",
    options: {
      maxFileSize: 2 * 1024 * 1024, // 2MB
      allowedMimeTypes: [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "image/svg+xml",
      ],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp", ".svg"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.ABOUT_BANNER]: {
    fieldName: "banner",
    uploadPath: "uploads/about/banners",
    options: {
      maxFileSize: 10 * 1024 * 1024, // 10MB
      allowedMimeTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.ABOUT_BANNER_IMAGES]: {
    fieldName: "banners",
    uploadPath: "uploads/about/banner_images",
    options: {
      maxFileSize: 10 * 1024 * 1024, // 10MB
      allowedMimeTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.PROVIDER_IMAGE]: {
    fieldName: "provider_image",
    uploadPath: "uploads/providers/images",
    options: {
      maxFileSize: 5 * 1024 * 1024, // 5MB
      allowedMimeTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.PROVIDER_CV]: {
    fieldName: "cv",
    uploadPath: "uploads/providers/documents/cv",
    options: {
      maxFileSize: 10 * 1024 * 1024, // 10MB
      allowedMimeTypes: ["application/pdf"],
      allowedExtensions: [".pdf"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.BLOG_VIDEO_CONTENT_IMAGE]: {
    fieldName: "blog_video_images",
    uploadPath: "uploads/blog_videos",
    options: {
      maxFileSize: 5 * 1024 * 1024, // 5MB
      allowedMimeTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
      generateUniqueName: true,
    },
  },
  [ImageCategory.INSPIRE_IMAGE]: {
    fieldName: "inspire_image",
    uploadPath: "uploads/inspire",
    options: {
      maxFileSize: 10 * 1024 * 1024, // 10MB
      allowedMimeTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
      generateUniqueName: true,
    },
  },
};

/**
 * Ensure upload directory exists
 */
export const ensureUploadDirectoryExists = (uploadPath: string): void => {
  const fullPath = path.resolve(uploadPath);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
};

/**
 * Generate unique filename with timestamp and UUID
 */
export const generateUniqueFileName = (originalName: string): string => {
  const ext = path.extname(originalName);
  const timestamp = Date.now();
  const uuid = uuidv4().replace(/-/g, "");
  return `${path.basename(originalName, ext)}_${timestamp}_${uuid}${ext}`;
};

/**
 * Generate custom filename based on entity and field type
 */
export const generateCustomFileName = (
  originalName: string,
  category: ImageCategory,
  entityName?: string,
): string => {
  const ext = path.extname(originalName);
  const timestamp = Date.now();

  // Clean entity name (remove spaces, special chars, convert to lowercase)
  const cleanEntityName = entityName
    ? entityName
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "_")
        .replace(/_+/g, "_")
        .replace(/^_|_$/g, "")
    : "unknown";

  switch (category) {
    case ImageCategory.USER_AVATAR:
      return `${cleanEntityName}_${timestamp}${ext}`;

    case ImageCategory.CATEGORY_ICON:
      return `${cleanEntityName}_${timestamp}_icon${ext}`;

    case ImageCategory.CATEGORY_IMAGE:
      return `${cleanEntityName}_${timestamp}_image${ext}`;

    case ImageCategory.SERVICE_ICON:
      return `${cleanEntityName}_${timestamp}_icon${ext}`;

    case ImageCategory.SERVICE_IMAGE:
      return `${cleanEntityName}_${timestamp}_image${ext}`;

    case ImageCategory.PROVIDER_AVATAR:
      return `${cleanEntityName}_${timestamp}${ext}`;

    case ImageCategory.HOSPITAL_IMAGE:
      return `${cleanEntityName}_${timestamp}_image${ext}`;

    case ImageCategory.HOSPITAL_LOGO:
      return `${cleanEntityName}_${timestamp}_logo${ext}`;

    case ImageCategory.PROVIDER_INFO_NID_FRONT:
      return `${cleanEntityName}_${timestamp}_nid_front${ext}`;

    case ImageCategory.PROVIDER_INFO_NID_BACK:
      return `${cleanEntityName}_${timestamp}_nid_back${ext}`;

    case ImageCategory.PROVIDER_INFO_BIRTH_CERT:
      return `${cleanEntityName}_${timestamp}_birth_cert${ext}`;

    case ImageCategory.PROVIDER_INFO_PASSPORT:
      return `${cleanEntityName}_${timestamp}_passport${ext}`;

    case ImageCategory.CERTIFICATE_IMAGE:
      return `${cleanEntityName}_${timestamp}_certificate${ext}`;

    case ImageCategory.CERTIFICATE_VERIFICATION:
      return `${cleanEntityName}_${timestamp}_verification${ext}`;

    case ImageCategory.NUMBER_PLATE_IMAGE:
      return `${cleanEntityName}_${timestamp}_number_plate${ext}`;

    case ImageCategory.DRIVER_IMAGE:
      return `${cleanEntityName}_${timestamp}_driver${ext}`;

    case ImageCategory.DRIVER_NID_FRONT:
      return `${cleanEntityName}_${timestamp}_nid_front${ext}`;

    case ImageCategory.DRIVER_NID_BACK:
      return `${cleanEntityName}_${timestamp}_nid_back${ext}`;

    case ImageCategory.VEHICLE_IMAGE:
      return `${cleanEntityName}_${timestamp}_vehicle${ext}`;

    case ImageCategory.ABOUT_LOGO:
      return `about_${timestamp}_logo${ext}`;

    case ImageCategory.ABOUT_BANNER:
      return `about_${timestamp}_banner${ext}`;

    case ImageCategory.ABOUT_BANNER_IMAGES:
      return `about_${timestamp}_banner_image${ext}`;

    case ImageCategory.PROVIDER_IMAGE:
      return `${cleanEntityName}_${timestamp}_image${ext}`;

    case ImageCategory.PROVIDER_CV:
      return `${cleanEntityName}_${timestamp}_cv${ext}`;

    case ImageCategory.BLOG_VIDEO_CONTENT_IMAGE:
      return `${cleanEntityName}_${timestamp}_blog_image${ext}`;

    case ImageCategory.INSPIRE_IMAGE:
      return `${cleanEntityName}_${timestamp}_inspire_image${ext}`;

    default:
      return generateUniqueFileName(originalName);
  }
};

/**
 * Extract entity name from request for custom filename generation
 */
export const getEntityNameFromRequest = (
  req: any,
  category: ImageCategory,
): string | undefined => {
  const body = req.body;

  switch (category) {
    case ImageCategory.USER_AVATAR:
      return body.first_name || "user";

    case ImageCategory.CATEGORY_ICON:
    case ImageCategory.CATEGORY_IMAGE:
      return body.category_name;

    case ImageCategory.SERVICE_ICON:
    case ImageCategory.SERVICE_IMAGE:
      return body.service_name;

    case ImageCategory.PROVIDER_AVATAR:
      return body.provider_name || body.first_name || "provider";

    case ImageCategory.HOSPITAL_IMAGE:
    case ImageCategory.HOSPITAL_LOGO:
      return body.hospital_name;

    case ImageCategory.PROVIDER_INFO_NID_FRONT:
    case ImageCategory.PROVIDER_INFO_NID_BACK:
    case ImageCategory.PROVIDER_INFO_BIRTH_CERT:
    case ImageCategory.PROVIDER_INFO_PASSPORT:
      return body.provider_name || body.first_name || "provider";

    case ImageCategory.CERTIFICATE_IMAGE:
    case ImageCategory.CERTIFICATE_VERIFICATION:
    case ImageCategory.NUMBER_PLATE_IMAGE:
      return body.certificate_name || body.certificate_type || "certificate";

    case ImageCategory.DRIVER_IMAGE:
    case ImageCategory.DRIVER_NID_FRONT:
    case ImageCategory.DRIVER_NID_BACK:
    case ImageCategory.VEHICLE_IMAGE:
      return body.driver_name || body.certificate_type || "ambulance_driver";

    case ImageCategory.ABOUT_LOGO:
    case ImageCategory.ABOUT_BANNER:
    case ImageCategory.ABOUT_BANNER_IMAGES:
      return "about";

    case ImageCategory.PROVIDER_IMAGE:
    case ImageCategory.PROVIDER_CV:
      return body.provider_name || body.first_name || "provider";

    case ImageCategory.BLOG_VIDEO_CONTENT_IMAGE:
      return body.title || "blog_video";

    case ImageCategory.INSPIRE_IMAGE:
      return body.title || "inspire";

    default:
      return undefined;
  }
};

/**
 * Validate file type based on mime type and extension
 */
export const validateFileType = (
  file: Express.Multer.File,
  options: ImageUploadOptions,
): { isValid: boolean; error?: string } => {
  const { allowedMimeTypes = [], allowedExtensions = [] } = options;

  // Check mime type
  if (
    allowedMimeTypes.length > 0 &&
    !allowedMimeTypes.includes(file.mimetype)
  ) {
    return {
      isValid: false,
      error: `Invalid file type. Allowed types: ${allowedMimeTypes.join(", ")}`,
    };
  }

  // Check file extension
  const fileExt = path.extname(file.originalname).toLowerCase();
  if (allowedExtensions.length > 0 && !allowedExtensions.includes(fileExt)) {
    return {
      isValid: false,
      error: `Invalid file extension. Allowed extensions: ${allowedExtensions.join(", ")}`,
    };
  }

  return { isValid: true };
};

/**
 * Validate file size
 */
export const validateFileSize = (
  file: Express.Multer.File,
  maxFileSize: number,
): { isValid: boolean; error?: string } => {
  if (file.size > maxFileSize) {
    return {
      isValid: false,
      error: `File size exceeds maximum limit of ${formatFileSize(maxFileSize)}`,
    };
  }
  return { isValid: true };
};

/**
 * Format file size in human readable format
 */
export const formatFileSize = (bytes: number): string => {
  const sizes = ["Bytes", "KB", "MB", "GB"];
  if (bytes === 0) return "0 Bytes";
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + " " + sizes[i];
};

/**
 * Delete file from filesystem
 */
export const deleteFileFromStorage = async (
  filePath: string,
): Promise<ImageDeleteResult> => {
  try {
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return {
        success: false,
        message: "File not found",
        error: "File does not exist",
      };
    }

    // Delete the file
    await fs.promises.unlink(filePath);

    return {
      success: true,
      message: "File deleted successfully",
      deletedFile: filePath,
    };
  } catch (error) {
    return {
      success: false,
      message: "Failed to delete file",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

/**
 * Move uploaded file to final destination
 */
export const moveUploadedFile = (
  file: Express.Multer.File,
  destinationPath: string,
  fileName: string,
): Promise<UploadedImageInfo> => {
  return new Promise((resolve, reject) => {
    const finalPath = path.join(destinationPath, fileName);

    fs.rename(file.path, finalPath, (error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve({
        originalName: file.originalname,
        fileName: fileName,
        filePath: finalPath,
        relativePath: path.relative(process.cwd(), finalPath),
        size: file.size,
        mimeType: file.mimetype,
        uploadedAt: new Date(),
      });
    });
  });
};

/**
 * Clean old image when updating
 */
export const cleanOldImage = async (oldImagePath?: string): Promise<void> => {
  if (!oldImagePath) return;

  try {
    let actualPath = oldImagePath;

    // If it's a full URL, extract the path part
    if (
      oldImagePath.startsWith("http://") ||
      oldImagePath.startsWith("https://")
    ) {
      try {
        const url = new URL(oldImagePath);
        actualPath = url.pathname.startsWith("/")
          ? url.pathname.substring(1)
          : url.pathname;
      } catch (urlError) {
        console.warn(
          `Failed to parse URL for old image: ${oldImagePath}`,
          urlError,
        );
        return;
      }
    }

    // Convert relative path to absolute if needed
    const absolutePath = path.isAbsolute(actualPath)
      ? actualPath
      : path.resolve(actualPath);

    if (fs.existsSync(absolutePath)) {
      await fs.promises.unlink(absolutePath);
    }
  } catch (error) {
    // Log error but don't throw - this shouldn't block the update operation
    console.warn(`Failed to delete old image: ${oldImagePath}`, error);
  }
};

/**
 * Get absolute path from relative path
 */
export const getAbsolutePath = (relativePath: string): string => {
  return path.resolve(relativePath);
};

/**
 * Get relative path from absolute path
 */
export const getRelativePath = (absolutePath: string): string => {
  return path.relative(process.cwd(), absolutePath);
};

/**
 * Check if path is within allowed upload directories
 */
export const isPathSafe = (
  filePath: string,
  allowedBasePaths: string[],
): boolean => {
  const resolvedPath = path.resolve(filePath);

  return allowedBasePaths.some((basePath) => {
    const resolvedBasePath = path.resolve(basePath);
    return resolvedPath.startsWith(resolvedBasePath);
  });
};

/**
 * Get file info from path
 */
export const getFileInfo = (filePath: string): UploadedImageInfo | null => {
  try {
    if (!fs.existsSync(filePath)) {
      return null;
    }

    const stats = fs.statSync(filePath);
    const fileName = path.basename(filePath);

    return {
      originalName: fileName,
      fileName: fileName,
      filePath: filePath,
      relativePath: path.relative(process.cwd(), filePath),
      size: stats.size,
      mimeType: getMimeTypeFromExtension(path.extname(fileName)),
      uploadedAt: stats.birthtime,
    };
  } catch (error) {
    return null;
  }
};

/**
 * Get mime type from file extension
 */
export const getMimeTypeFromExtension = (extension: string): string => {
  const mimeTypes: { [key: string]: string } = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".gif": "image/gif",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".bmp": "image/bmp",
    ".ico": "image/x-icon",
  };

  return mimeTypes[extension.toLowerCase()] || "application/octet-stream";
};
