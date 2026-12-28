import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/** True when all three vars are non-empty (empty strings fail Cloudinary uploads with 500). */
export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim(),
  );
}

export async function uploadImage(
  file: string,
  folder: string = "portfolio"
): Promise<string> {
  const result = await cloudinary.uploader.upload(file, {
    folder,
    transformation: [{ quality: "auto", fetch_format: "auto" }],
  });
  return result.secure_url;
}

/** Upload non-image assets (.unitypackage, .zip, etc.) as raw resources. */
export async function uploadRaw(
  file: string,
  folder: string = "portfolio/store"
): Promise<string> {
  const result = await cloudinary.uploader.upload(file, {
    folder,
    resource_type: "raw",
    use_filename: true,
    unique_filename: true,
  });
  return result.secure_url;
}

export async function deleteImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId);
}

export function extractPublicId(url: string): string {
  const parts = url.split("/");
  const filename = parts[parts.length - 1];
  const folderStart = parts.indexOf("portfolio");
  if (folderStart === -1) return filename.split(".")[0];
  return parts.slice(folderStart).join("/").split(".")[0];
}

export default cloudinary;
