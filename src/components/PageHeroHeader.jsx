import { useState } from 'react';

export default function PageHeroHeader({
  category = 'ENTERPRISE OPERATIONS',
  title,
  subtitle,
  rightSlot = null,
}) {
  const [bgSrc, setBgSrc] = useState('/cover_phot.jpeg');

  return (
    <section className="relative w-full overflow-hidden pt-28 pb-12 sm:pt-32 sm:pb-14 border-b border-[#E3E7E1] dark:border-white/10">
      {/* Atmospheric Crop of Farm Cover */}
      <img
        src={bgSrc}
        onError={() => {
          if (bgSrc !== '/cover_photo.jpeg') setBgSrc('/cover_photo.jpeg');
        }}
        loading="eager"
        decoding="async"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-15 dark:opacity-20 select-none pointer-events-none"
      />

      {/* Directional Readability Scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#F2F4F0]/92 via-[#F8F8F5]/92 to-[#F8F8F5] dark:from-[#0E1812]/90 dark:via-[#0B120E]/90 dark:to-[#0B120E] pointer-events-none"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-3xl space-y-3.5">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/80 border border-[#E3E7E1] text-[#1B3B2B] dark:bg-white/[0.06] dark:border-white/12 dark:text-white/85 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]">
            <span className="w-2 h-2 rounded-full bg-[#16A34A] dark:bg-[#22C55E]" />
            MATALE, WILGAMUWA &bull; {category}
          </div>

          <h1 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight text-[#12231B] dark:text-white leading-[1.08]">
            {title}
          </h1>

          {subtitle && (
            <p className="text-sm sm:text-base text-[#525856] dark:text-white/75 max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    </section>
  );
}
