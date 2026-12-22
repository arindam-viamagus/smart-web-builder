import Image from "next/image";
import type { ImageRef } from "@/lib/blocks/schemas";

// Responsive, lazily loaded, automatically resized image. The parent sets the
// shape (aspect ratio or height); the image covers or fits inside it.
export function Picture({
  image,
  sizes,
  fit = "cover",
  preload = false,
  className = "",
}: {
  image: ImageRef;
  sizes: string;
  fit?: "cover" | "contain";
  // For the main banner at the top of a page (the largest thing on the first screen):
  // preloaded and fetched ahead of other images.
  preload?: boolean;
  className?: string;
}) {
  return (
    <Image
      data-component="Picture"
      src={image.src}
      alt={image.alt}
      fill
      sizes={sizes}
      preload={preload}
      fetchPriority={preload ? "high" : undefined}
      className={`${fit === "cover" ? "object-cover" : "object-contain"} ${className}`}
    />
  );
}
