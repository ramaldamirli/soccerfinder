export function SoccerFinderLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <img
        src="/images/app-icon.jpg"
        alt="SoccerFinder"
        className="w-9 h-9 rounded-[11px] object-cover shadow-[0_6px_20px_rgba(22,163,74,0.35)] ring-1 ring-white/20"
      />
      {!compact && (
        <span className="text-xl tracking-tight text-white">
          <span className="font-normal text-white/95">Soccer</span>
          <span className="font-extrabold">Finder</span>
        </span>
      )}
    </div>
  );
}
