export default function Loading() {
  return (
    <div className="space-y-8 animate-pulse">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-4">
          <div className="h-10 w-48 bg-slate-200 rounded-2xl" />
          <div className="h-4 w-72 bg-slate-100 rounded-xl" />
        </div>
        <div className="h-12 w-32 bg-slate-200 rounded-2xl md:ml-auto" />
      </header>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 bg-white rounded-[2rem] border border-slate-100 shadow-sm" />
        ))}
      </div>

      <div className="rounded-[2.5rem] bg-white p-8 md:p-12 shadow-sm border border-slate-200/60 space-y-10">
        <div className="flex flex-col md:flex-row justify-between items-start gap-8 border-b border-slate-50 pb-10">
           <div className="space-y-4">
              <div className="h-8 w-40 bg-slate-200 rounded-xl" />
              <div className="h-4 w-60 bg-slate-100 rounded-lg" />
           </div>
           <div className="h-12 w-48 bg-slate-100 rounded-2xl" />
        </div>

        <div className="space-y-4">
           {[1, 2, 3, 4, 5].map((i) => (
             <div key={i} className="flex gap-4">
                <div className="h-12 flex-1 bg-slate-50 rounded-2xl border border-slate-50" />
             </div>
           ))}
        </div>
      </div>
    </div>
  )
}
