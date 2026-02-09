export interface ImageUploadOptions {
  maxFileSize?: number; // in bytes
  allowedMimeTypes?: string[];
  allowedExtensions?: string[];
  generateUniqueName?: boolean;
  preserveOriginalName?: boolean;
}

export interface ImageConfig {
  fieldName: string;
  uploadPath: string;
  options?: ImageUploadOptions;
}

export interface UploadedImageInfo {
  originalName: string;
  fileName: string;
  filePath: string;
  relativePath: string;
  size: number;
  mimeType: string;
  uploadedAt: Date;
}

export interface ImageOperationResult {
  success: boolean;
  message: string;
  data?: UploadedImageInfo;
  error?: string;
}

export interface ImageDeleteResult {
  success: boolean;
  message: string;
  deletedFile?: string;
  error?: string;
}

export interface ImageUpdateResult {
  success: boolean;
  message: string;
  oldFile?: string;
  newFile?: UploadedImageInfo;
  error?: string;
}

export enum ImageCategory {
  USER_AVATAR = "user_avatar",
  CATEGORY_ICON = "category_icon",
  CATEGORY_IMAGE = "category_image",
  SERVICE_ICON = "service_icon",
  SERVICE_IMAGE = "service_image",
  PROVIDER_AVATAR = "provider_avatar",
  HOSPITAL_IMAGE = "hospital_image",
  HOSPITAL_LOGO = "hospital_logo",
  PROVIDER_INFO_NID_FRONT = "provider_info_nid_front",
  PROVIDER_INFO_NID_BACK = "provider_info_nid_back",
  PROVIDER_INFO_BIRTH_CERT = "provider_info_birth_cert",
  PROVIDER_INFO_PASSPORT = "provider_info_passport",
  CERTIFICATE_IMAGE = "certificate_image",
  CERTIFICATE_VERIFICATION = "certificate_verification",
  NUMBER_PLATE_IMAGE = "number_plate_image",
  DRIVER_IMAGE = "driver_image",
  DRIVER_NID_FRONT = "driver_nid_front",
  DRIVER_NID_BACK = "driver_nid_back",
  VEHICLE_IMAGE = "vehicle_image",
  ABOUT_LOGO = "about_logo",
  ABOUT_BANNER = "about_banner",
  ABOUT_BANNER_IMAGES = "about_banner_images",
  PROVIDER_IMAGE = "provider_image",
  PROVIDER_CV = "provider_cv",
  BLOG_VIDEO_CONTENT_IMAGE = "blog_video_content_image",
  INSPIRE_IMAGE = "inspire_image",
}

export interface ImageCategoryConfig {
  [ImageCategory.USER_AVATAR]: ImageConfig;
  [ImageCategory.CATEGORY_ICON]: ImageConfig;
  [ImageCategory.CATEGORY_IMAGE]: ImageConfig;
  [ImageCategory.SERVICE_ICON]: ImageConfig;
  [ImageCategory.SERVICE_IMAGE]: ImageConfig;
  [ImageCategory.PROVIDER_AVATAR]: ImageConfig;
  [ImageCategory.HOSPITAL_IMAGE]: ImageConfig;
  [ImageCategory.HOSPITAL_LOGO]: ImageConfig;
  [ImageCategory.PROVIDER_INFO_NID_FRONT]: ImageConfig;
  [ImageCategory.PROVIDER_INFO_NID_BACK]: ImageConfig;
  [ImageCategory.PROVIDER_INFO_BIRTH_CERT]: ImageConfig;
  [ImageCategory.PROVIDER_INFO_PASSPORT]: ImageConfig;
  [ImageCategory.CERTIFICATE_IMAGE]: ImageConfig;
  [ImageCategory.CERTIFICATE_VERIFICATION]: ImageConfig;
  [ImageCategory.NUMBER_PLATE_IMAGE]: ImageConfig;
  [ImageCategory.DRIVER_IMAGE]: ImageConfig;
  [ImageCategory.DRIVER_NID_FRONT]: ImageConfig;
  [ImageCategory.DRIVER_NID_BACK]: ImageConfig;
  [ImageCategory.VEHICLE_IMAGE]: ImageConfig;
  [ImageCategory.ABOUT_LOGO]: ImageConfig;
  [ImageCategory.ABOUT_BANNER]: ImageConfig;
  [ImageCategory.ABOUT_BANNER_IMAGES]: ImageConfig;
  [ImageCategory.PROVIDER_IMAGE]: ImageConfig;
  [ImageCategory.PROVIDER_CV]: ImageConfig;
  [ImageCategory.BLOG_VIDEO_CONTENT_IMAGE]: ImageConfig;
  [ImageCategory.INSPIRE_IMAGE]: ImageConfig;
}

export interface MulterFileExtended extends Express.Multer.File {
  category?: ImageCategory;
}
