import { GraduationCap } from "lucide-react";

export function Logo({ size = 40, className = "", alt = "Horizon Institute Portal" }) {
  const dimension = typeof size === "number" ? `${size}px` : size;
  const iconSize = typeof size === "number" ? Math.max(16, Math.round(size * 0.52)) : 20;

  return (
    <div
      className={`shrink-0 rounded-lg bg-[#123163] text-white flex items-center justify-center font-display font-bold shadow-xs ${className}`}
      style={{ width: dimension, height: dimension }}
      aria-label={alt}
    >
      <GraduationCap size={iconSize} className="text-amber-400" strokeWidth={2} />
    </div>
  );
}

export default Logo;
