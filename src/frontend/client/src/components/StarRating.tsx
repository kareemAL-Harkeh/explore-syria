import { Star } from "lucide-react";

interface StarRatingProps {
  /** Average rating from 0 to 5 (fractions are drawn proportionally). */
  value: number;
  size?: number;
  className?: string;
}

/** Read-only stars. */
export function StarRating({ value, size = 16, className = "" }: StarRatingProps) {
  const clamped = Math.min(5, Math.max(0, value));

  return (
    <span className={`inline-flex items-center ${className}`} role="img" aria-label={`${clamped.toFixed(1)} / 5`} dir="ltr">
      {Array.from({ length: 5 }, (_, index) => {
        const fill = Math.min(1, Math.max(0, clamped - index));
        return (
          <span key={index} className="relative inline-block" style={{ width: size, height: size }}>
            <Star width={size} height={size} className="absolute inset-0 text-[#C79A3E]/35" />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star width={size} height={size} className="fill-[#C79A3E] text-[#C79A3E]" />
            </span>
          </span>
        );
      })}
    </span>
  );
}

interface StarInputProps {
  value: number;
  onChange: (value: number) => void;
  label: string;
  disabled?: boolean;
}

/** Keyboard-accessible star picker (radio group semantics). */
export function StarInput({ value, onChange, label, disabled = false }: StarInputProps) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex items-center gap-1" dir="ltr">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} / 5`}
          disabled={disabled}
          onClick={() => onChange(star)}
          className="rounded p-0.5 transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A6432E] disabled:opacity-50"
        >
          <Star className={`h-7 w-7 ${star <= value ? "fill-[#C79A3E] text-[#C79A3E]" : "text-[#2B1D14]/30"}`} />
        </button>
      ))}
    </div>
  );
}
