import { describe, it, expect } from 'vitest'
import { parseNumber, norm } from '../numberParser'

describe('numberParser', () => {
  // Plain digits
  it('parses plain digits 340', () => {
    expect(parseNumber('340')).toBe(340)
  })
  it('parses plain digits 2500', () => {
    expect(parseNumber('2500')).toBe(2500)
  })

  // Hindi words
  it('parses teen sau chalis → 340', () => {
    expect(parseNumber('teen sau chalis')).toBe(340)
  })
  it('parses do hazaar paanch sau → 2500', () => {
    expect(parseNumber('do hazaar paanch sau')).toBe(2500)
  })
  it('parses sawa sau → 125', () => {
    expect(parseNumber('sawa sau')).toBe(125)
  })
  it('parses dedh sau → 150', () => {
    expect(parseNumber('dedh sau')).toBe(150)
  })
  it('parses dhai sau → 250', () => {
    expect(parseNumber('dhai sau')).toBe(250)
  })
  it('parses paanch sau → 500', () => {
    expect(parseNumber('paanch sau')).toBe(500)
  })
  it('parses ek hazaar → 1000', () => {
    expect(parseNumber('ek hazaar')).toBe(1000)
  })

  // English words
  it('parses three hundred forty → 340', () => {
    expect(parseNumber('three hundred forty')).toBe(340)
  })
  it('parses twenty five hundred → 2500', () => {
    expect(parseNumber('twenty five hundred')).toBe(2500)
  })

  // Mixed Hindi+digits
  it('parses 2 hazaar → 2000', () => {
    expect(parseNumber('2 hazaar')).toBe(2000)
  })
  it('parses 1.5 hazaar → 1500', () => {
    expect(parseNumber('1.5 hazaar')).toBe(1500)
  })

  // Devanagari digits
  it('parses Devanagari digits ३४० → 340', () => {
    expect(parseNumber('३४०')).toBe(340)
  })

  // Devanagari words
  it('parses तीन सौ चालीस → 340', () => {
    expect(parseNumber('तीन सौ चालीस')).toBe(340)
  })
  it('parses दो हज़ार पांच सौ → 2500', () => {
    expect(parseNumber('दो हज़ार पांच सौ')).toBe(2500)
  })

  // Edge cases
  it('returns null for non-numeric text', () => {
    expect(parseNumber('hello world')).toBeNull()
  })

  // norm function
  it('normalises Devanagari digits to ASCII', () => {
    expect(norm('३४०')).toBe('340')
  })
  it('strips rupee sign and commas', () => {
    expect(norm('₹1,000')).toBe('1000')
  })
})
