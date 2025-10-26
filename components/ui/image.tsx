import Image from "next/image";
import * as React from "react";

import { cn } from "@/lib/utils";

interface CustomImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
}

const CustomImage = React.forwardRef<HTMLDivElement, CustomImageProps>(
  ({ className, src, alt, width, height, priority = false, ...props }, ref) => {
    if (width && height) {
      return (
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          className={cn("rounded-md object-cover", className)}
          priority={priority}
          {...props}
        />
      );
    }

    return (
      <div
        className={cn("relative overflow-hidden rounded-md", className)}
        ref={ref}
      >
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover"
          priority={priority}
          {...props}
        />
      </div>
    );
  },
);
CustomImage.displayName = "Image";

export { CustomImage as Image };
