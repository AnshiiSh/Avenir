export default function AppLoading() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="animate-pulse space-y-4">
        <div className="h-10 w-1/2 rounded bg-slate-200" />
        <div className="h-5 w-2/3 rounded bg-slate-200" />
        <div className="grid gap-4 md:grid-cols-3">
          <div className="h-36 rounded-xl bg-slate-200" />
          <div className="h-36 rounded-xl bg-slate-200" />
          <div className="h-36 rounded-xl bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

