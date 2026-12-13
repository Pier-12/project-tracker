export default function Loading() {
  return (
    <div
      aria-busy="true"
      aria-label="Chargement en cours"
      className="animate-pulse"
    >
      <div className="h-7 w-48 rounded-[4px] bg-line" />
      <div className="mt-3 h-4 w-72 rounded-[4px] bg-line/70" />
      <div className="mt-8 divide-y divide-line rounded-[6px] border border-line bg-paper">
        {[0, 1, 2].map((i) => (
          <div key={i} className="space-y-2 px-4 py-4">
            <div className="h-4 w-56 rounded-[4px] bg-line" />
            <div className="h-3 w-80 max-w-full rounded-[4px] bg-line/70" />
          </div>
        ))}
      </div>
    </div>
  );
}
