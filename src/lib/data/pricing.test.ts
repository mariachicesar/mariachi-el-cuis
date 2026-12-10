import { describe, expect, it } from 'vitest'
import { hourlyBookingTotal, isHalfHourDuration } from './pricing'

describe('isHalfHourDuration', () => {
  it('is true only for durations ending in a half hour', () => {
    expect(isHalfHourDuration(1.5)).toBe(true)
    expect(isHalfHourDuration(2.5)).toBe(true)
    expect(isHalfHourDuration(1)).toBe(false)
    expect(isHalfHourDuration(3)).toBe(false)
    expect(isHalfHourDuration(1.25)).toBe(false)
  })
})

describe('hourlyBookingTotal', () => {
  it('is rate × hours for whole hours', () => {
    expect(hourlyBookingTotal(550, 1)).toBe(550)
    expect(hourlyBookingTotal(550, 3)).toBe(1650)
  })

  it('adds 10% for half hours', () => {
    // $550 × 1.5 = $825, + 10% = $907.50
    expect(hourlyBookingTotal(550, 1.5)).toBe(907.5)
    // $500 × 2.5 = $1,250, + 10% = $1,375
    expect(hourlyBookingTotal(500, 2.5)).toBe(1375)
  })

  it('rounds to cents', () => {
    // $333.33 × 1.5 × 1.1 = $549.99445
    expect(hourlyBookingTotal(333.33, 1.5)).toBe(549.99)
  })
})
