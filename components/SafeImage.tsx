import type { ImgHTMLAttributes } from "react";

type Props = ImgHTMLAttributes<HTMLImageElement> & {
  fallback?: string;
};

/**
 * <img> that swaps in a local fallback when the remote source fails
 * (Medium's CDN answers 403 to hotlinked requests).
 */
export default function SafeImage({
  src,
  alt = "",
  fallback = "/placeholder.svg",
  ...rest
}: Props) {
  return (
    <img
      {...rest}
      src={src || fallback}
      alt={alt}
      onError={(event) => {
        const image = event.currentTarget;
        if (image.dataset.fallbackApplied === "true") return;
        image.dataset.fallbackApplied = "true";
        image.src = fallback;
      }}
    />
  );
}
