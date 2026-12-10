// Shared page chrome: sticky title bar + centered content column.
export function Page({
  title,
  subtitle,
  actions,
  children,
  wide = false
}: {
  title: string
  subtitle?: string
  actions?: React.ReactNode
  children: React.ReactNode
  wide?: boolean
}) {
  return (
    <div className="min-h-full font-body text-text">
      {/* Title sits on the same column as the content, so every edge lines up. */}
      <div className={`${wide ? 'max-w-[980px]' : 'max-w-[720px]'} mx-auto px-8 pt-8`}>
        <div className="flex items-end justify-between gap-4 border-b border-border-soft pb-4">
          <div className="min-w-0">
            <h1 className="truncate font-display text-[20px] font-semibold tracking-[-0.015em]">{title}</h1>
            {subtitle && <p className="mt-1 text-[12.5px] text-text-3">{subtitle}</p>}
          </div>
          {actions}
        </div>
      </div>
      <div className={`${wide ? 'max-w-[980px]' : 'max-w-[720px]'} mx-auto space-y-4 px-8 pb-12 pt-6 animate-fade-up`}>{children}</div>
    </div>
  )
}

export function SoonBadge() {
  return (
    <span className="rounded-full bg-white/[.06] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[.08em] text-text-3">
      Soon
    </span>
  )
}
