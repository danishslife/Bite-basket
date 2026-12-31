"use client";

import { useState } from "react";
import Image from "next/image";
import { recipeImageUrl } from "@/utils/recipeImage";

type RecipePhotoProps = {
  src?: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

export const RecipePhoto = ({
  src,
  alt,
  className = "object-cover",
  sizes,
  priority = false,
}: RecipePhotoProps) => {
  const initial = recipeImageUrl(src);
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