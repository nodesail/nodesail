import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary using the URL parameter only
// The CLOUDINARY_URL environment variable should be in the format:
// cloudinary://{api_key}:{api_secret}@{cloud_name}
cloudinary.config();

export interface CloudinaryUploadResult {
  public_id: string;
  secure_url: string;
  format: string;
  resource_type: string;
  created_at: string;
  bytes: number;
  original_filename: string;
  error?: string;
}

// Define valid resource types
type ResourceType = 'image' | 'video' | 'raw' | 'auto';

/**
 * Upload a file to Cloudinary
 * @param file - File buffer to upload
 * @param options - Upload options
 * @returns Upload result
 */
export async function uploadToCloudinary(
  file: Buffer,
  options: {
    folder?: string;
    resource_type?: ResourceType;
    allowed_formats?: string[];
    max_bytes?: number;
    public_id?: string;
  } = {}
): Promise<CloudinaryUploadResult> {
  try {
    // Default options
    const uploadOptions = {
      folder: options.folder || 'issue-reports',
      resource_type: options.resource_type || 'auto' as ResourceType,
      allowed_formats: options.allowed_formats || ['jpg', 'png', 'pdf', 'doc', 'docx', 'txt', 'webp', 'jpeg', 'gif'],
      max_bytes: options.max_bytes || 5 * 1024 * 1024, // 5MB default
      public_id: options.public_id,
    };

    // Upload to Cloudinary
    return new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          folder: uploadOptions.folder,
          resource_type: uploadOptions.resource_type,
          allowed_formats: uploadOptions.allowed_formats,
          public_id: uploadOptions.public_id,
        },
        (error: any, result: any) => {
          if (error || !result) {
            console.error('Cloudinary upload error:', error);
            reject({
              error: error?.message || 'Upload failed',
            });
          } else {
            resolve(result as CloudinaryUploadResult);
          }
        }
      ).end(file);
    });
  } catch (error) {
    console.error('Error in uploadToCloudinary:', error);
    throw error;
  }
}

/**
 * Delete a file from Cloudinary
 * @param publicId - Public ID of the file to delete
 * @returns Deletion result
 */
export async function deleteFromCloudinary(publicId: string): Promise<{ result: string }> {
  try {
    return await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('Error in deleteFromCloudinary:', error);
    throw error;
  }
}

export default cloudinary; 