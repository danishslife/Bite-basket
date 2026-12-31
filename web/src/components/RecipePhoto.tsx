"use client";

import { useState } from "react";
import Image from "next/image";
import { recipeImageUrl, type RecipeImageVariant } from "@/utils/recipeImage";

type RecipePhotoProps = {
  src?: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  variant?: RecipeImageVariant;
};

export const RecipePhoto = ({
  src,
  alt,
  className = "object-cover",
  sizes,
  priority = false,
  variant = "card",
}: RecipePhotoProps) => {
  const initial = recipeImageUrl(src, variant);
  const [current, setCurrent] = useState(initial);

  return (
    <Image
      src={current}
      alt={alt}
      fill
      className={className}
      sizes={sizes}
      priority={priority}
      unoptimized={current.startsWith("http")}
      onError={() => {
        const fallback = recipeImageUrl("");
        if (current !== fallback) setCurrent(fallback);
      }}
    />
  );
};