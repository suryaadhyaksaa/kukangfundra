export default function PublicLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-8 animate-pulse">
      <div className="space-y-3">
        <div className="h-5 w-40 rounded-full bg-card-bg" />
        <div className="h-10 w-3/4 max-w-xl rounded-lg bg-card-bg" />
        <div className="h-4 w-2/3 max-w-lg rounded bg-card-bg/70" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div
            key={item}
            className="h-64 rounded-2xl border border-border-subtle bg-card-bg/80"
          />
        ))}
      </div>
    </div>
  );
}