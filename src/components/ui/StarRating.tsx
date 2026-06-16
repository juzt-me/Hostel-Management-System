"use client";

import { Star } from "lucide-react";
import { cn } from "@/utils/helpers";

interface StarRatingProps {
  rating: number;
  max?: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
  size?: "sm" | "md" | "lg";
}

export default function StarRating({ rating, max = 5, interactive, onChange, size = "md" }: StarRatingProps) {
  const sizes = { sm: "h-3 w-3", md: "h-4 w-4", lg: "h-5 w-5" };

  return (
    <div className="flex gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            sizes[size],
            i < rating ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200",
            interactive && "cursor-pointer hover:fill-yellow-300 hover:text-yellow-300"
          )}
          onClick={() => interactive && onChange?.(i + 1)}
        />
      ))}
    </div>
  );
}
