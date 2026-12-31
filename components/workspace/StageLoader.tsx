import "./stage-loader.css";

const petals = [0, 90, 180, 270];

/** Six ways of making something smaller. The hook picks a new one for every run. */
const LOADERS = [
  <div key="press" className="ld-press"><i /><b /><i /></div>,
  <div key="pixels" className="ld-pixels">
    {Array.from({ length: 16 }, (_, i) => (
      <i key={i} style={{ animationDelay: `${((i % 4) + Math.floor(i / 4)) * 80}ms` }} />
    ))}
  </div>,
  <div key="stack" className="ld-stack"><i /><i /><i /><i /></div>,
  <div key="fold" className="ld-fold"><i /></div>,
  <svg key="star" viewBox="-50 -50 100 100" className="ld-star">
    {petals.map((angle) => (
      <g key={angle} transform={`rotate(${angle})`}>
        <path d="M0-4 11-15Q10-24 0-46-10-24-11-15Z" />
      </g>
    ))}
  </svg>,
  <div key="frames" className="ld-frames"><i /><i /><i /></div>,
];

export const LOADER_COUNT = LOADERS.length;

export function StageLoader({ variant, progress }: { variant: number; progress: number }) {
  const uploading = progress > 0 && progress < 100;
  return (
    <div data-loader={variant} className="flex flex-col items-center gap-6">
      <div className="grid size-20 place-items-center" aria-hidden="true">
        {LOADERS[variant]}
      </div>
      <p role="status" className="text-sm font-medium tabular-nums">
        {uploading ? `Uploading, ${progress}%` : "Making it smaller"}
      </p>
    </div>
  );
}
