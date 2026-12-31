"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  recipePhotoUploadEnabled,
  uploadRecipePhoto,
} from "@/lib/cloudinaryUpload";
import { recipeImageUrl } from "@/utils/recipeImage";

type RecipePhotoFieldProps = {
  value: string;
  onChange: (url: string) => void;
  focused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  inputClass: (focused: boolean) => string;
};

export function RecipePhotoField({
  value,
  onChange,
  focused,
  onFocus,
  onBlur,
  inputClass,
}: RecipePhotoFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [showUrl, setShowUrl] = useState(Boolean(value) && !value.includes("res.cloudinary.com"));

  const previewSrc = recipeImageUrl(value, "preview");

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setUploadError("");
    setUploading(true);
    try {
      const url = await uploadRecipePhoto(file);
      onChange(url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      {recipePhotoUploadEnabled && (
        <>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            className="sr-only"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold text-primary hover:brightness-110 disabled:opacity-60"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? "Uploading..." : value ? "Replace photo" : "Upload a photo"}
            </button>
            {value && (
              <button
                type="button"
                className="rounded-full border-2 border-primary px-5 py-2.5 text-sm font-semibold text-primary"
                onClick={() => {
                  onChange("");
                  setUploadError("");
                }}
                disabled={uploading}
              >
                Remove photo
              </button>
            )}
          </div>
          <p className="mt-2 text-xs text-neutral-500">
            JPG, PNG, WEBP, GIF, or AVIF · up to 8 MB
          </p>
          {uploadError && <p className="mt-2 text-sm text-red-600">{uploadError}</p>}
        </>
      )}

      <div className="relative mt-4 aspect-video w-full max-w-md overflow-hidden rounded-xl bg-neutral-100">
        <Image
          src={previewSrc}
          alt={value ? "Recipe preview" : "Placeholder dish photo"}
          fill
          className="object-cover"
          unoptimized
        />
      </div>

      <button
        type="button"
        className="mt-3 text-sm font-semibold text-secondary hover:underline"
        onClick={() => setShowUrl((open) => !open)}
      >
        {showUrl ? "Hide image URL" : "Or paste an image URL"}
      </button>

      {showUrl && (
        <div className="mt-3">
          <input
            type="url"
            placeholder="https://example.com/image.jpg"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={onFocus}
            onBlur={onBlur}
            className={inputClass(focused)}
          />
        </div>
      )}
    </div>
  );
}
