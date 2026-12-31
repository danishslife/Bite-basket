const CLOUD_NAME =
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "culbvuvk";
const RECIPE_PRESET =
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "bitebasket_recipes";
const AVATAR_PRESET =
  process.env.NEXT_PUBLIC_CLOUDINARY_AVATAR_PRESET || "bitebasket_avatars";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

const MAX_BYTES = 8 * 1024 * 1024;

export const recipePhotoUploadEnabled = Boolean(CLOUD_NAME && RECIPE_PRESET);
export const avatarUploadEnabled = Boolean(CLOUD_NAME && AVATAR_PRESET);

async function uploadToCloudinary(file: File, preset: string): Promise<string> {
  if (!CLOUD_NAME || !preset) {
    throw new Error("Photo upload is not configured.");
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Use a JPG, PNG, WEBP, GIF, or AVIF image.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("Photo must be 8 MB or smaller.");
  }

  const body = new FormData();
  body.append("file", file);
  body.append("upload_preset", preset);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: "POST", body },
  );
  const data = (await res.json()) as {
    secure_url?: string;
    error?: { message?: string };
  };

  if (!res.ok || !data.secure_url) {
    throw new Error(
      data.error?.message || "Could not upload photo. Please try again.",
    );
  }

  return data.secure_url;
}

export async function uploadRecipePhoto(file: File): Promise<string> {
  return uploadToCloudinary(file, RECIPE_PRESET);
}

export async function uploadAvatarPhoto(file: File): Promise<string> {
  return uploadToCloudinary(file, AVATAR_PRESET);
}
