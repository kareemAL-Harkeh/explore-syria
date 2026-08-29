// src/components/OrnamentalMotif.tsx
// The site's signature motif: an 8-pointed "khatam" star, built the way
// Damascene mosaic and mashrabiya lattices are — two overlapping squares
// rotated 45° from each other. Reused at three scales across the page:
// as a slow-rotating hero backdrop, as small corner ornaments on cards,
// and tiled thin as a divider between sections.

import { motion } from "framer-motion";

interface OrnamentalMotifProps {
  size?: number;
  className?: string;
  spin?: boolean; // slow ambient rotation, respects reduced motion
  color?: string; // stroke/fill color, defaults to currentColor
}

export function OrnamentalMotif({
  size = 120,
  className = "",
  spin = false,
  color = "currentColor",
}: OrnamentalMotifProps) {
  const outerSquare = (rotate: number) => {
    const s = size * 0.62;
    const cx = size / 2;
    const cy = size / 2;
    return (
      <rect
        x={cx - s / 2}
        y={cy - s / 2}
        width={s}
        height={s}
        transform={`rotate(${rotate} ${cx} ${cy})`}
        fill="none"
        stroke={color}
        strokeWidth={size * 0.014}
      />
    );
  };

  const content = (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      {outerSquare(0)}
      {outerSquare(45)}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={size * 0.09}
        fill={color}
        opacity={0.9}
      />
    </svg>
  );

  if (!spin) return content;

  return (
    <motion.div
      className="motion-reduce:animate-none"
      animate={{ rotate: 360 }}
      transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
    >
      {content}
    </motion.div>
  );
}

// Thin repeating strip of the same star, used as a section divider or
// footer border. Renders `count` motifs in a row.
export function MotifDivider({
  count = 12,
  size = 22,
  className = "",
  color = "currentColor",
}: {
  count?: number;
  size?: number;
  className?: string;
  color?: string;
}) {
  return (
    <div
      className={`flex items-center justify-center gap-3 ${className}`}
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, i) => (
        <OrnamentalMotif key={i} size={size} color={color} />
      ))}
    </div>
  );
}
