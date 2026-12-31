import { recipeImageUrl } from "@/utils/recipeImage";

type CookAvatarProps = {
  name: string;
  avatar?: string;
  size?: "sm" | "md" | "lg";
};

const sizes = {
  sm: "h-10 w-10 text-sm",
  md: "h-24 w-24 text-3xl",
  lg: "h-28 w-28 text-4xl",
};

const pixels = {
  sm: 40,
  md: 96,
  lg: 112,
};

export function CookAvatar({ name, avatar, size = "md" }: CookAvatarProps) {
  const box = `shrink-0 rounded-full object-cover ${sizes[size]}`;

  if (avatar?.trim()) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={recipeImageUrl(avatar, "avatar")}
        alt=""
        width={pixels[size]}
        height={pixels[size]}
        className={box}
      />
    );
  }

  return (
    <div
      className={`flex ${box} items-center justify-center bg-secondary font-bold text-primary`}
      aria-hidden="true"
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );
}
