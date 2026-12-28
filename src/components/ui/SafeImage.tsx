"use client";

import Image, { type ImageProps } from "next/image";

/**
 * Wraps next/image so data/blob URLs work (optimization returns 400 for data:).
 */
export default function SafeImage(props: ImageProps) {
  const uns =
    typeof props.src === "string" &&
    (props.src.startsWith("data:") || props.src.startsWith("blob:"));

  /* `alt` is required on ImageProps; eslint cannot see it through the spread */
  /* eslint-disable-next-line jsx-a11y/alt-text */
  return <Image {...props} unoptimized={props.unoptimized ?? uns} />;
}
