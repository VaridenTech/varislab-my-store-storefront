import { describe, expect, test } from 'vitest'

import {
  formatReviewDate,
  getReviewSummaryCounts,
} from './reviews.ts'

describe('review rules', () => {
  test('summary counts reviews by rounded star level', () => {
    const counts = getReviewSummaryCounts([
      { rating: 5, comment: '', date: '', reviewerName: '', reviewerEmail: '' },
      { rating: 4, comment: '', date: '', reviewerName: '', reviewerEmail: '' },
      { rating: 3, comment: '', date: '', reviewerName: '', reviewerEmail: '' },
    ])

    expect(counts).toEqual({ 5: 1, 4: 1, 3: 1, 2: 0, 1: 0 })
  })

  test('review dates use UTC formatting', () => {
    expect(formatReviewDate('2025-04-30T12:30:00.000Z')).toBe('30 April 2025')
  })
})