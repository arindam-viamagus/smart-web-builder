import Image from "next/image";
import type { ImageRef } from "@/lib/blocks/schemas";

// Responsive, lazily loaded, automatically resized image. The parent sets the
// shape (aspect ratio or height); the image covers or fits inside it.
export function Picture({
  image,
  sizes,
  fit = "cover",
  priority = false,
  className = "",
}: {
  image: ImageRef;
  sizes: string;
  fit?: "cover" | "contain";
  priority?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={image.src}
      alt={image.alt}
      fill
      sizes={sizes}
      priority={priority}
      className={`${fit === "cover" ? "object-cover" : "object-contain"} ${className}`}
    />
  );
}
