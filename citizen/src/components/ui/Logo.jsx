export function Logo({ size = 40, className = "", alt = "Horizon Institute AI Assistant" }) {
  const dimension = typeof size === "number" ? `${size}px` : size;

  return (
    <div
      className={`shrink-0 rounded-full bg-forest text-white flex items-center justify-center font-display font-bold shadow-sm ${className}`}
      style={{ width: dimension, height: dimension, fontSize: typeof size === "number" ? Math.round(size * 0.42) : "1rem" }}
      aria-label={alt}
    >
      H
    </div>
  );
}

export default Logo;
