"use client";

import { Star } from "lucide-react";

interface StarRatingPickerProps {
  value: number;
  onChange: (next: number) => void;
  disabled?: boolean;
}

export function StarRatingPicker({
  value,
  onChange,
  disabled = false,
}: StarRatingPickerProps) {
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= value;
        return (
          <button
            key={star}
            type="button"
            disabled={disabled}
            onClick={() => onChange(star)}
            className="rounded p-1 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B2333] disabled:opacity-50"
            aria-label={`${star} star`}
            aria-checked={star === value}
            role="radio"
          >
            <Star
              size={22}
              className={
                filled
                  ? "fill-[#B68D40] text-[#B68D40]"
                  : "fill-transparent text-[#D6CCB9]"
              }
            />
          </button>
        );
      })}
    </div>
  );
}
