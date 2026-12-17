import { describe, expect, it } from 'vitest'
import { formatDuration } from './shotList.ts'

describe('formatDuration', () => {
  // happy path
  it('formats seconds as m:ss', () => {
    expect(formatDuration(125)).toBe('2:05')
  })

  // edge cases
  it('handles zero', () => {
    expect(formatDuration(0)).toBe('0:00')
  })
  it('handles exactly one minute', () => {
    expect(formatDuration(60)).toBe('1:00')
  })
  it('rounds decimals down to whole seconds', () => {
    expect(formatDuration(1.5)).toBe('0:01')
  })

  // error cases
  it('rejects negative numbers', () => {
    expect(() => formatDuration(-1)).toThrow('negative')
  })
  it('rejects NaN', () => {
    expect(() => formatDuration(Number.NaN)).toThrow('must be a number')
  })
})