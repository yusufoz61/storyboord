export function formatDuration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds)) throw new Error('Duration must be a number')
  if (totalSeconds < 0) throw new Error('Duration cannot be negative')
  const whole = Math.floor(totalSeconds)
  const minutes = Math.floor(whole / 60)
  const seconds = whole % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}