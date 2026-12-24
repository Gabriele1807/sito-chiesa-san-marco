export default function MainLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-live="polite" aria-busy="true">
      <div className="flex items-end justify-between border-b border-border pb-3">
        <div className="h-9 w-1/2 bg-surface-2" />
        <div className="h-4 w-28 bg-surface-2" />
      </div>
      <div className="h-4 w-full max-w-2xl bg-surface-2" />
      <div className="h-4 w-5/6 max-w-xl bg-surface-2" />

      <div className="divide-y divide-border border-y border-border pt-2">
        <div className="h-20" />
        <div className="h-20" />
        <div className="h-20" />
      </div>
    </div>
  );
}
