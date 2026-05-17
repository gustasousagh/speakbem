"use client";

interface Props {
  alternatives: string[];
  improvements: string[];
  userSaid: string;
}

export function FeedbackPanel({ alternatives, improvements, userSaid }: Props) {
  return (
    <div className="h-full flex flex-col gap-4 p-4">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">What you said</p>
        <div className="bg-zinc-800 rounded-lg p-3 border border-zinc-700">
          <p className="text-zinc-200 text-sm italic">&quot;{userSaid}&quot;</p>
        </div>
      </div>
      {improvements.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-amber-400/80 uppercase tracking-wider">💬 What to improve</p>
          <div className="space-y-2">
            {improvements.map((item, i) => (
              <div key={i} className="bg-zinc-800/60 border border-zinc-700/50 rounded-lg p-3">
                <p className="text-zinc-300 text-sm">{item}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      {alternatives.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-emerald-400/80 uppercase tracking-wider">✨ Other ways to say it</p>
          <div className="space-y-2">
            {alternatives.map((alt, i) => (
              <div key={i} className="bg-zinc-800/60 border border-zinc-700/50 rounded-lg p-3">
                <p className="text-zinc-300 text-sm italic">&quot;{alt}&quot;</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
