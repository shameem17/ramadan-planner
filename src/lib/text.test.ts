import { describe, expect, it } from 'vitest'
import { surahs } from '../services/surahs'
import { searchForm, toLatinDigits } from './text'

describe('search text', () => {
  it('matches both ways of typing য়', () => {
    expect(searchForm('\u09DF')).toBe(searchForm('\u09AF\u09BC'))
    const q = searchForm('\u09DF')
    expect(surahs.some((s) => searchForm(s.bn).includes(q))).toBe(true)
  })
  it('reads Bengali digits', () => {
    expect(toLatinDigits('২৩.৮১')).toBe('23.81')
    expect(searchForm(' ১১২ ')).toBe('112')
  })
})
