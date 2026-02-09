import multer from "multer";
import { Request, Response, NextFunction } from "express";
import path from "path";
import {
  ImageCategory,
  ImageConfig,
  MulterFileExtended,
} from "../types/image_types";
import {
  DEFAULT_IMAGE_CONFIGS,
  ensureUploadDirectoryExists,
  generateUniqueFileName,
  generateCustomFileName,
  getEntityNameFromRequest,
  validateFileType,
  validateFileSize,
} from "../utils/image_utils";
import { ValidationError } from "../types/error_types";

/**
 * Create multer storage configuration for image uploads
 */
const createImageStorage = (category: ImageCategory) => {
  const config = DEFAULT_IMAGE_CONFIGS[category];

  return multer.diskStorage({
    destination: (req, file, cb) => {
      try {
        ensureUploadDirectoryExists(config.uploadPath);
        cb(null, config.uploadPath);
      } catch (error) {
        cb(error as Error, "");
      }
    },
    filename: (req, file, cb) => {
      try {
        // Always generate a temporary unique filename
        // The ImageService will handle proper renaming based on entity names
        const fileName = generateUniqueFileName(file.originalname);
        cb(null, fileName);
      } catch (error) {
        cb(error as Error, "");
      }
    },
  });
};

/**
 * Create file filter for image validation
 */
const createImageFileFilter = (category: ImageCategory) => {
  const config = DEFAULT_IMAGE_CONFIGS[category];
  const options = config.options || {};

  return (
    req: Request,
    file: MulterFileExtended,
    cb: multer.FileFilterCallback,
  ) => {
    // Add category to file for later reference
    file.category = category;

    // Validate file type
    const typeValidation = validateFileType(file, options);
    if (!typeValidation.isValid) {
      return cb(
        new ValidationError(typeValidation.error || "Invalid file type", [
          {
            field: config.fieldName,
            message: typeValidation.error || "Invalid file type",
          },
        ]),
      );
    }

    cb(null, true);
  };
};

/**
 * Create multer configuration for specific image category
 */
const createMulterConfig = (category: ImageCategory): multer.Options => {
  const config = DEFAULT_IMAGE_CONFIGS[category];
  const options = config.options || {};

  return {
    storage: createImageStorage(category),
    fileFilter: createImageFileFilter(category),
    limits: {
      fileSize: options.maxFileSize || 5 * 1024 * 1024, // Default 5MB
      files: 1, // Single file upload
    },
  };
};

/**
 * Middleware to validate uploaded file size and other constraints
 */
const validateUploadedFile = (category: ImageCategory) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const file = req.file as MulterFileExtended;

    if (!file) {
      return next(); // File is optional, continue
    }

    const config = DEFAULT_IMAGE_CONFIGS[category];
    const options = config.options || {};

    // Validate file size (redundant check after multer, but good for consistency)
    if (options.maxFileSize) {
      const sizeValidation = validateFileSize(file, options.maxFileSize);
      if (!sizeValidation.isValid) {
        return next(
          new ValidationError(sizeValidation.error || "File too large", [
            {
              field: config.fieldName,
              message: sizeValidation.error || "File too large",
            },
          ]),
        );
      }
    }

    next();
  };
};

/**
 * Create image upload middleware for specific category
 */
export const createImageUploadMiddleware = (category: ImageCategory) => {
  const config = DEFAULT_IMAGE_CONFIGS[category];
  const upload = multer(createMulterConfig(category));

  return [upload.single(config.fieldName), validateUploadedFile(category)];
};

/**
 * Specific middleware for each image category
 */
export const userAvatarUpload = createImageUploadMiddleware(
  ImageCategory.USER_AVATAR,
);
export const categoryIconUpload = createImageUploadMiddleware(
  ImageCategory.CATEGORY_ICON,
);
export const categoryImageUpload = createImageUploadMiddleware(
  ImageCategory.CATEGORY_IMAGE,
);
export const serviceIconUpload = createImageUploadMiddleware(
  ImageCategory.SERVICE_ICON,
);
export const serviceImageUpload = createImageUploadMiddleware(
  ImageCategory.SERVICE_IMAGE,
);
export const providerAvatarUpload = createImageUploadMiddleware(
  ImageCategory.PROVIDER_AVATAR,
);
export const hospitalImageUpload = createImageUploadMiddleware(
  ImageCategory.HOSPITAL_IMAGE,
);
export const hospitalLogoUpload = createImageUploadMiddleware(
  ImageCategory.HOSPITAL_LOGO,
);

/**
 * Generic middleware that accepts category as parameter
 */
export const inspireImageUpload = createImageUploadMiddleware(
  ImageCategory.INSPIRE_IMAGE,
);

export const dynamicImageUpload = (category: ImageCategory) => {
  return createImageUploadMiddleware(category);
};

/**
 * Create multer configuration for multiple image categories with proper storage paths
 */
const createMultipleImageMulterConfig = (
  categories: ImageCategory[],
): multer.Options => {
  // Create a custom storage that handles different paths for different fields
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      try {
        // Find the category based on the field name
        const category = categories.find((cat) => {
          const config = DEFAULT_IMAGE_CONFIGS[cat];
          return config.fieldName === file.fieldname;
        });

        if (!category) {
          return cb(new Error(`Unknown field: ${file.fieldname}`), "");
        }

        const config = DEFAULT_IMAGE_CONFIGS[category];
        ensureUploadDirectoryExists(config.uploadPath);
        cb(null, config.uploadPath);
      } catch (error) {
        cb(error as Error, "");
      }
    },
    filename: (req, file, cb) => {
      try {
        // Always generate a temporary unique filename
        // The ImageService will handle proper renaming based on entity names
        const fileName = generateUniqueFileName(file.originalname);
        cb(null, fileName);
      } catch (error) {
        cb(error as Error, "");
      }
    },
  });

  // Create file filter that handles different categories
  const fileFilter = (
    req: Request,
    file: MulterFileExtended,
    cb: multer.FileFilterCallback,
  ) => {
    // Find the category based on the field name
    const category = categories.find((cat) => {
      const config = DEFAULT_IMAGE_CONFIGS[cat];
      return config.fieldName === file.fieldname;
    });

    if (!category) {
      return cb(new Error(`Unknown field: ${file.fieldname}`));
    }

    // Add category to file for later reference
    file.category = category;

    const config = DEFAULT_IMAGE_CONFIGS[category];
    const options = config.options || {};

    // Validate file type
    const typeValidation = validateFileType(file, options);
    if (!typeValidation.isValid) {
      return cb(
        new ValidationError(typeValidation.error || "Invalid file type", [
          {
            field: config.fieldName,
            message: typeValidation.error || "Invalid file type",
          },
        ]),
      );
    }

    cb(null, true);
  };

  // Calculate total allowed files (accounting for multiple files per category)
  const totalAllowedFiles = categories.reduce((total, category) => {
    if (category === ImageCategory.VEHICLE_IMAGE) {
      return total + 5; // Allow up to 5 vehicle images
    }
    if (category === ImageCategory.INSPIRE_IMAGE) {
      return total + 5; // Allow up to 5 inspire images
    }
    return total + 1; // Default 1 file per category
  }, 0);

  return {
    storage,
    fileFilter,
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB max per file
      files: totalAllowedFiles,
      fieldNameSize: 50,
      fieldSize: 1024 * 1024, // 1MB for field value
    },
  };
};

/**
 * Middleware to handle multiple image uploads for entities that support multiple image types
 */
export const createMultipleImageUploadMiddleware = (
  categories: ImageCategory[],
) => {
  // Calculate total allowed files (accounting for multiple files per category)
  const totalAllowedFiles = categories.reduce((total, category) => {
    if (category === ImageCategory.VEHICLE_IMAGE) {
      return total + 5; // Allow up to 5 vehicle images
    }
    if (category === ImageCategory.INSPIRE_IMAGE) {
      return total + 5; // Allow up to 5 inspire images
    }
    return total + 1; // Default 1 file per category
  }, 0);

  const upload = multer(createMultipleImageMulterConfig(categories));

  // Special handling for single category with multiple files
  if (
    categories.length === 1 &&
    (categories[0] === ImageCategory.VEHICLE_IMAGE ||
      categories[0] === ImageCategory.INSPIRE_IMAGE)
  ) {
    const category = categories[0];
    const config = DEFAULT_IMAGE_CONFIGS[category];
    return [
      upload.array(config.fieldName, 5),
      (req: Request, res: Response, next: NextFunction) => {
        // Convert array format to fields format for consistency
        const files = req.files as Express.Multer.File[];
        if (files && files.length > 0) {
          (req.files as any)[config.fieldName] = files;
          // Add category to each file
          files.forEach((file) => {
            (file as MulterFileExtended).category = category;
          });
        }
        next();
      },
    ];
  }

  const fields: multer.Field[] = categories.map((category) => {
    const config = DEFAULT_IMAGE_CONFIGS[category];
    return {
      name: config.fieldName,
      maxCount: 1,
    };
  });

  return [
    upload.fields(fields),
    (req: Request, res: Response, next: NextFunction) => {
      // Validate each uploaded file
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };

      if (files) {
        for (const category of categories) {
          const config = DEFAULT_IMAGE_CONFIGS[category];
          const categoryFiles = files[config.fieldName];

          if (categoryFiles && categoryFiles.length > 0) {
            // For categories that allow multiple files, validate each file
            const isMultipleAllowed = category === ImageCategory.VEHICLE_IMAGE;
            const filesToValidate = isMultipleAllowed
              ? categoryFiles
              : [categoryFiles[0]];

            for (const [index, fileItem] of filesToValidate.entries()) {
              const file = fileItem as MulterFileExtended;
              file.category = category;

              const options = config.options || {};

              // Validate file size
              if (options.maxFileSize) {
                const sizeValidation = validateFileSize(
                  file,
                  options.maxFileSize,
                );
                if (!sizeValidation.isValid) {
                  const fieldName = isMultipleAllowed
                    ? `${config.fieldName}[${index}]`
                    : config.fieldName;
                  return next(
                    new ValidationError(
                      sizeValidation.error || "File too large",
                      [
                        {
                          field: fieldName,
                          message: sizeValidation.error || "File too large",
                        },
                      ],
                    ),
                  );
                }
              }
            }
          }
        }
      }

      next();
    },
  ];
};

export const inspireImagesUpload = [
  multer(createMultipleImageMulterConfig([ImageCategory.INSPIRE_IMAGE])).array(
    DEFAULT_IMAGE_CONFIGS[ImageCategory.INSPIRE_IMAGE].fieldName,
    5,
  ),
  (req: Request, res: Response, next: NextFunction) => {
    // Convert array format to fields format for consistency
    const files = req.files as Express.Multer.File[];
    if (files && files.length > 0) {
      const config = DEFAULT_IMAGE_CONFIGS[ImageCategory.INSPIRE_IMAGE];
      (req.files as any)[config.fieldName] = files;
      // Add category to each file
      files.forEach((file) => {
        (file as MulterFileExtended).category = ImageCategory.INSPIRE_IMAGE;
      });
    }
    next();
  },
];

/**
 * Middleware for uploading about images (logo and multiple banners)
 */
export const createAboutImagesUploadMiddleware = () => {
  const logoCategory = ImageCategory.ABOUT_LOGO;
  const bannerCategory = ImageCategory.ABOUT_BANNER_IMAGES;
  const logoConfig = DEFAULT_IMAGE_CONFIGS[logoCategory];
  const bannerConfig = DEFAULT_IMAGE_CONFIGS[bannerCategory];

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      try {
        // Determine destination based on field name
        if (file.fieldname === logoConfig.fieldName) {
          ensureUploadDirectoryExists(logoConfig.uploadPath);
          cb(null, logoConfig.uploadPath);
        } else if (file.fieldname === bannerConfig.fieldName) {
          ensureUploadDirectoryExists(bannerConfig.uploadPath);
          cb(null, bannerConfig.uploadPath);
        } else {
          cb(new Error(`Unexpected field: ${file.fieldname}`), "");
        }
      } catch (error) {
        cb(error as Error, "");
      }
    },
    filename: (req, file, cb) => {
      try {
        const fileName = generateUniqueFileName(file.originalname);
        cb(null, fileName);
      } catch (error) {
        cb(error as Error, "");
      }
    },
  });

  const fileFilter = (
    req: Request,
    file: MulterFileExtended,
    cb: multer.FileFilterCallback,
  ) => {
    // Set category based on field name
    if (file.fieldname === logoConfig.fieldName) {
      file.category = logoCategory;
    } else if (file.fieldname === bannerConfig.fieldName) {
      file.category = bannerCategory;
    } else {
      return cb(new Error(`Unexpected field: ${file.fieldname}`));
    }

    const config = file.category === logoCategory ? logoConfig : bannerConfig;
    const options = config.options || {};

    const typeValidation = validateFileType(file, options);
    if (!typeValidation.isValid) {
      return cb(
        new ValidationError(typeValidation.error || "Invalid file type", [
          {
            field: config.fieldName,
            message: typeValidation.error || "Invalid file type",
          },
        ]),
      );
    }

    cb(null, true);
  };

  const upload = multer({
    storage,
    fileFilter,
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB per file
      files: 4, // Max 1 logo + 3 banners
    },
  });

  // Define fields: logo (single) and banners (multiple)
  const fields: multer.Field[] = [
    { name: logoConfig.fieldName, maxCount: 1 },
    { name: bannerConfig.fieldName, maxCount: 3 },
  ];

  return [
    upload.fields(fields),
    (req: Request, res: Response, next: NextFunction) => {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };

      if (files) {
        // Validate logo file
        const logoFiles = files[logoConfig.fieldName];
        if (logoFiles && logoFiles.length > 0) {
          const file = logoFiles[0] as MulterFileExtended;
          file.category = logoCategory;

          const options = logoConfig.options || {};
          if (options.maxFileSize) {
            const sizeValidation = validateFileSize(file, options.maxFileSize);
            if (!sizeValidation.isValid) {
              return next(
                new ValidationError(sizeValidation.error || "File too large", [
                  {
                    field: logoConfig.fieldName,
                    message: sizeValidation.error || "File too large",
                  },
                ]),
              );
            }
          }
        }

        // Validate banner files
        const bannerFiles = files[bannerConfig.fieldName];
        if (bannerFiles && bannerFiles.length > 0) {
          const options = bannerConfig.options || {};
          for (const file of bannerFiles) {
            const bannerFile = file as MulterFileExtended;
            bannerFile.category = bannerCategory;

            if (options.maxFileSize) {
              const sizeValidation = validateFileSize(
                bannerFile,
                options.maxFileSize,
              );
              if (!sizeValidation.isValid) {
                return next(
                  new ValidationError(
                    sizeValidation.error || "File too large",
                    [
                      {
                        field: bannerConfig.fieldName,
                        message: sizeValidation.error || "File too large",
                      },
                    ],
                  ),
                );
              }
            }
          }
        }
      }

      next();
    },
  ];
};

/**
 * Middleware for uploading blog video images (multiple)
 */
export const createBlogVideoImagesUploadMiddleware = () => {
  const category = ImageCategory.BLOG_VIDEO_CONTENT_IMAGE;
  const config = DEFAULT_IMAGE_CONFIGS[category];

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      try {
        ensureUploadDirectoryExists(config.uploadPath);
        cb(null, config.uploadPath);
      } catch (error) {
        cb(error as Error, "");
      }
    },
    filename: (req, file, cb) => {
      try {
        const fileName = generateUniqueFileName(file.originalname);
        cb(null, fileName);
      } catch (error) {
        cb(error as Error, "");
      }
    },
  });

  const fileFilter = (
    req: Request,
    file: MulterFileExtended,
    cb: multer.FileFilterCallback,
  ) => {
    file.category = category;
    const options = config.options || {};

    const typeValidation = validateFileType(file, options);
    if (!typeValidation.isValid) {
      return cb(
        new ValidationError(typeValidation.error || "Invalid file type", [
          {
            field: config.fieldName,
            message: typeValidation.error || "Invalid file type",
          },
        ]),
      );
    }

    cb(null, true);
  };

  const upload = multer({
    storage,
    fileFilter,
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB per file
      files: 5, // Max 5 images
    },
  });

  const fields: multer.Field[] = [{ name: config.fieldName, maxCount: 5 }];

  return [
    upload.fields(fields),
    (req: Request, res: Response, next: NextFunction) => {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };

      if (files) {
        const imageFiles = files[config.fieldName];
        if (imageFiles && imageFiles.length > 0) {
          const options = config.options || {};
          for (const file of imageFiles) {
            const extendedFile = file as MulterFileExtended;
            extendedFile.category = category;

            if (options.maxFileSize) {
              const sizeValidation = validateFileSize(
                extendedFile,
                options.maxFileSize,
              );
              if (!sizeValidation.isValid) {
                return next(
                  new ValidationError(
                    sizeValidation.error || "File too large",
                    [
                      {
                        field: config.fieldName,
                        message: sizeValidation.error || "File too large",
                      },
                    ],
                  ),
                );
              }
            }
          }
        }
      }

      next();
    },
  ];
};

/**
 * Error handling middleware specifically for multer errors
 */
export const handleMulterError = (
  error: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (error instanceof multer.MulterError) {
    let message = "File upload error";
    let statusCode = 400;

    switch (error.code) {
      case "LIMIT_FILE_SIZE":
        message = "File too large";
        break;
      case "LIMIT_FILE_COUNT":
        message = "Too many files";
        break;
      case "LIMIT_FIELD_COUNT":
        message = "Too many fields";
        break;
      case "LIMIT_FIELD_KEY":
        message = "Field name too long";
        break;
      case "LIMIT_FIELD_VALUE":
        message = "Field value too long";
        break;
      case "LIMIT_PART_COUNT":
        message = "Too many parts";
        break;
      case "LIMIT_UNEXPECTED_FILE":
        message = "Unexpected file field";
        break;
      default:
        message = error.message || "File upload error";
    }

    return next(
      new ValidationError(message, [
        {
          field: "file",
          message: message,
        },
      ]),
    );
  }

  next(error);
};
