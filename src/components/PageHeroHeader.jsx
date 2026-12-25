import { handleMediaError, pageMedia } from '../config/pageMedia';

export default function PageHeroHeader({
  category = 'ENTERPRISE OPERATIONS',
  title,
  subtitle,
  media = pageMedia.homeHero,
  rightSlot = null,
}) {
  return (
    <section className="relative w-full overflow-hidden pt-28 pb-12 sm:pt-32 sm:pb-14 border-b border-[#DCE6E0] dark:border-[#1E3529]">
      {/* Subtle Daylight Crop of Dedicated Page Image */}
      <img
        src={media.src}
        onError={handleMediaError(media)}
        loading="eager"
        decoding="async"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-20 dark:opacity-18 select-none pointer-events-none"
      />

      {/* Clean Matale Daylight / Obsidian Readability Scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#EEF5F1]/88 via-[#F7FAF8]/90 to-[#F7FAF8] dark:from-[#0E1812]/90 dark:via-[#080E0B]/90 dark:to-[#080E0B] pointer-events-none"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-3xl space-y-3.5">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/92 border border-[#DCE6E0] text-[#0F764A] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] dark:text-[#10B981] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]">
            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
            MATALE, WILGAMUWA &bull; {category}
          </div>

          <h1 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight text-[#0D2117] dark:text-white leading-[1.08]">
            {title}
          </h1>

          {subtitle && (
            <p className="text-sm sm:text-base text-[#4B5E54] dark:text-white/75 max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    </section>
  );
}
