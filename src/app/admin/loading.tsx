export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-20 rounded-lg border border-border-subtle bg-card-bg" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-28 rounded-lg border border-border-subtle bg-card-bg"
          />
        ))}
      </div>
      <div className="h-72 rounded-lg border border-border-subtle bg-card-bg" />
    </div>
  );
}