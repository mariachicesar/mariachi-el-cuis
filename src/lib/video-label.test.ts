import { describe, expect, it } from 'vitest'
import { playLabel } from './video-label'

describe('playLabel', () => {
  it('reads "Reproducir" on Spanish pages', () => {
    expect(playLabel('Amor Eterno', 'es')).toBe('Reproducir: Amor Eterno')
  })
  it('reads "Play" on English pages', () => {
    expect(playLabel('Amor Eterno', 'en')).toBe('Play: Amor Eterno')
  })
})
