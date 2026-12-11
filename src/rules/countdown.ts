export function getCountdownParts(now: Date, target: Date) {
  const diff = Math.max(0, target.getTime() - now.getTime())
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
  const minutes = Math.floor((diff / (1000 * 60)) % 60)
  const seconds = Math.floor((diff / 1000) % 60)
  return { days, hours, minutes, seconds }
}

export function getNextMidnight(from: Date): Date {
  const next = new Date(from)
  next.setHours(24, 0, 0, 0)
  return next
}

export function formatCountdown(parts: ReturnType<typeof getCountdownParts>): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${parts.days} : ${pad(parts.hours)} : ${pad(parts.minutes)} : ${pad(parts.seconds)}`
}
