export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex justify-center py-8" role="status" aria-label={label}>
      <span
        className="size-10 animate-spinner rounded-full border-4 border-border border-t-primary"
        aria-hidden="true"
      />
    </div>
  )
}