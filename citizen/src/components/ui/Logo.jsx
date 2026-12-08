import { useEffect, useState } from "react";
import { GraduationCap } from "lucide-react";
import { fetchCollegeConfig, getCachedCollegeConfig } from "../../lib/collegeApi";

export function Logo({ size = 40, src, className = "", alt = "College Logo" }) {
  const [configLogo, setConfigLogo] = useState(() => getCachedCollegeConfig()?.logoUrl || "");
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (src !== undefined) return undefined;
    let mounted = true;
    fetchCollegeConfig()
      .then((cfg) => {
        if (mounted) {
          setConfigLogo(cfg?.logoUrl || "");
          setImgError(false);
        }
      })
      .catch(() => {});

    const onUpdate = (e) => {
      if (!mounted) return;
      setConfigLogo(e.detail?.logoUrl || "");
      setImgError(false);
    };
    window.addEventListener("college-config-updated", onUpdate);
    return () => {
      mounted = false;
      window.removeEventListener("college-config-updated", onUpdate);
    };
  }, [src]);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const resolvedSrc = src !== undefined ? src : configLogo;
  const dimension = typeof size === "number" ? `${size}px` : size;
  const iconSize = typeof size === "number" ? Math.max(16, Math.round(size * 0.52)) : 20;

  if (resolvedSrc && !imgError) {
    return (
      <div
        className={`shrink-0 overflow-hidden rounded-md border border-slate-200 bg-white flex items-center justify-center shadow-xs ${className}`}
        style={{ width: dimension, height: dimension }}
      >
        <img
          src={resolvedSrc}
          alt={alt}
          onError={() => setImgError(true)}
          className="h-full w-full object-contain p-0.5"
        />
      </div>
    );
  }

  return (
    <div
      className={`shrink-0 rounded-md bg-[#123163] text-white flex items-center justify-center font-display font-bold shadow-xs ${className}`}
      style={{ width: dimension, height: dimension }}
      aria-label={alt}
    >
      <GraduationCap size={iconSize} className="text-amber-400" strokeWidth={2} />
    </div>
  );
}

export default Logo;
