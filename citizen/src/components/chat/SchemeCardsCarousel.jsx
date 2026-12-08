import React from 'react';
import { Building2, CheckCircle2, FileText, Check } from 'lucide-react';

export function SchemeCardsCarousel({ schemes = [], title, onSelectScheme }) {
  if (!schemes || schemes.length === 0) return null;

  const headerTitle = title || 'Explore Government Schemes';

  return (
    <div className="w-full my-2">
      <div className="flex items-center justify-between mb-2 px-1">
        <span className="text-xs font-semibold text-[#0C357A] uppercase tracking-wider flex items-center gap-1.5">
           {headerTitle}
        </span>
        <span className="text-[11px] text-ink-3">Scroll sideways ➔</span>
      </div>

      {/* Horizontal Scroll Container */}
      <div className="flex gap-3 overflow-x-auto pb-3 pt-1 px-1 scrollbar-thin scrollbar-thumb-gray-200 snap-x">
        {schemes.map((scheme, idx) => {
          const mainImage = Array.isArray(scheme.images) && scheme.images.length > 0 ? scheme.images[0] : null;

          return (
            <div
              key={scheme.id || idx}
              className="snap-start shrink-0 w-64 sm:w-72 bg-white rounded-2xl border border-line shadow-sm hover:shadow-md hover:border-[#9BB3DB] transition-all duration-200 flex flex-col justify-between overflow-hidden group"
            >
              {/* Header Image or Banner */}
              <div
                onClick={() => onSelectScheme && onSelectScheme(`Give me an overview and documents needed for ${scheme.name}`)}
                className="relative h-28 w-full bg-[#123163] overflow-hidden shrink-0 cursor-pointer"
              >
                {mainImage ? (
                  <img
                    src={mainImage}
                    alt={scheme.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-white/20">
                    <Building2 size={64} />
                  </div>
                )}
                {scheme.sector && (
                  <span className="absolute top-2.5 left-2.5 bg-black/60 backdrop-blur-md text-white text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full">
                    {scheme.sector}
                  </span>
                )}
              </div>

              {/* Card Body */}
              <div className="p-3.5 flex-1 flex flex-col justify-between">
                <div
                  onClick={() => onSelectScheme && onSelectScheme(`Give me an overview and documents needed for ${scheme.name}`)}
                  className="cursor-pointer"
                >
                  <h4 className="font-semibold text-ink text-sm leading-snug group-hover:text-[#0C357A] transition-colors line-clamp-2">
                    {scheme.name}
                  </h4>
                  <p className="text-xs text-ink-3 mt-1.5 line-clamp-2 leading-relaxed">
                    {scheme.description}
                  </p>

                  {scheme.benefits && (
                    <div className="mt-2.5 p-2 bg-[#EBF1FA] rounded-lg border border-[#C3D2EA] flex items-start gap-1.5 text-[11px] text-[#0C357A]">
                      <CheckCircle2 size={13} className="text-[#0C357A] shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{scheme.benefits}</span>
                    </div>
                  )}
                </div>

                {/* Explicit Action Buttons */}
                <div className="mt-3 pt-2.5 border-t border-line flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectScheme && onSelectScheme(`Give me an overview and documents needed for ${scheme.name}`);
                    }}
                    className="flex-1 py-1.5 px-2 bg-paper-2 hover:bg-paper-3 text-ink-2 rounded-lg text-[11.5px] font-medium transition-colors flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <FileText size={12} /> Overview & Docs
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectScheme && onSelectScheme(`Check my eligibility for ${scheme.name}`);
                    }}
                    className="flex-1 py-1.5 px-2 bg-[#0C357A] hover:bg-[#164BAE] text-white rounded-lg text-[11.5px] font-semibold transition-colors flex items-center justify-center gap-1 cursor-pointer shadow-xs"
                  >
                    <Check size={12} /> Check Eligibility
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default SchemeCardsCarousel;
